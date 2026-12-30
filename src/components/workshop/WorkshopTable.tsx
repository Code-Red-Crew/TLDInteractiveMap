import { useMemo, useState, type KeyboardEvent } from 'react';
import * as z from 'zod';
import { DRAWING_COLOR_VALUES } from '../../constants/drawings';
import { MIN_ROUTE_POINTS, ROUTE_DEFAULT_COLOR, ROUTE_WEIGHT } from '../../constants/routes';
import {
  COPY_DISTANCE,
  FIRST_STEPS,
  HIDDEN_TYPES_KEY,
  NUDGE,
  TRAIL_GLOW,
  TURN_NUDGE,
} from '../../constants/workshop';
import { TRAIL_STYLES } from '../../constants/trails';
import type { Placement } from '../../data/editsSchema';
import type { Route } from '../../data/progress';
import type { TrailPictures } from '../../data/trailPictures';
import { EditKind } from '../../enums/EditKind';
import { EditLayer } from '../../enums/EditLayer';
import { MarkerType } from '../../enums/MarkerType';
import { TrailLook } from '../../enums/TrailLook';
import { WorkshopMode } from '../../enums/WorkshopMode';
import { WorkshopSurface } from '../../enums/WorkshopSurface';
import { useSessionState } from '../../hooks/useSessionState';
import { useTrailPreview } from '../../hooks/useTrailPreview';
import { useToggleSet } from '../../hooks/useToggleSet';
import { workshopText as text } from '../../text_resources/workshop';
import type { PlacedItem } from '../../types/editItem';
import type { Point } from '../../types/geometry';
import type { OrbitView, Position3 } from '../../types/space';
import type { Workplace } from '../../types/workshop';
import { createId } from '../../utils/createId';
import {
  freeKey,
  tidyPlacement,
  withCopy,
  withMarkerData,
  withoutEdit,
  withPlacement,
  withTrailCut,
  withoutTrail,
  withRemoved,
  withTrail,
} from '../../utils/editList';
import { onLand } from '../../utils/land';
import type { PaletteShape } from '../../utils/shapeData';
import type { SnapSteps } from '../../utils/snap';
import { lineOnLand } from '../../utils/landLines';
import { turned } from '../../utils/moveShapes';
import { itemId, placedItems, staleEdits } from '../../utils/placedItems';
import {
  cutLine,
  wholePoint,
  withoutPoint,
  withPointAdded,
  withPointMoved,
} from '../../utils/linePoints';
import {
  editedTrails,
  fewerPoints,
  smoothLine,
  staleTrailEdits,
  trailNear,
  type Trail,
} from '../../utils/trails';
import {
  draggedPoints,
  itemName,
  lineSpotId,
  lineSpots,
  objectOf,
  type EditableLine,
} from '../../utils/workshopObjects';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';
import { SegmentedField } from '../ui/SegmentedField';
import { ChangeList } from './ChangeList';
import { ItemFinder } from './ItemFinder';
import { LayerList } from './LayerList';
import { MarkerFields } from './MarkerFields';
import { MarkerTypeList } from './MarkerTypeList';
import { NewMarkerForm, type MarkerStart } from './NewMarkerForm';
import { PlacementFields } from './PlacementFields';
import { RoutePanel } from './RoutePanel';
import { SnapFields } from './SnapFields';
import { ShapePalette } from './ShapePalette';
import { TrailPanel } from './TrailPanel';
import type { WorkshopState } from './WorkshopEditor';
import { WorkshopScene, type ViewStart, type WorkshopHandlers } from './WorkshopScene';
import { WorkshopViewport } from './WorkshopViewport';

/** What the next press on the map puts there. */
type Placing = { kind: 'shape'; shape: PaletteShape } | { kind: 'marker'; start: MarkerStart };

interface WorkshopTableProps {
  place: Workplace;
  /** Left out for a region. */
  floorId: string | undefined;
  floorIds: readonly string[];
  /** Ids that exported markers have. */
  markerIds: ReadonlySet<string>;
  /** As they are drawn into the exported map. */
  trails: readonly Trail[];
  /** Left out where there can be no trails. */
  pictures: TrailPictures | undefined;
  state: WorkshopState;
  hasRoutes: boolean;
  startAt: ViewStart;
  onLeave: (view: OrbitView, isPageLeaving: boolean) => void;
  onChange: (change: (state: WorkshopState) => WorkshopState) => void;
}

const modes = Object.values(WorkshopMode).map((id) => ({ id, name: text.modes[id] }));
const surfaces = Object.values(WorkshopSurface).map((id) => ({ id, name: text.surfaces[id] }));

/** One map or floor in the workshop, with the panel beside it. */
export function WorkshopTable({
  place,
  floorId,
  floorIds,
  markerIds,
  trails,
  pictures,
  state,
  hasRoutes,
  startAt,
  onLeave,
  onChange,
}: WorkshopTableProps) {
  const { edits, routes } = state;
  const [mode, setMode] = useState(WorkshopMode.Objects);
  const [surface, setSurface] = useState(WorkshopSurface.Ground);
  const [areWallsLow, setWallsLow] = useState(true);
  const { selected: hidden, toggle: toggleHidden } = useToggleSet<EditLayer>([]);
  const [hiddenTypes, setHiddenTypes] = useSessionState<readonly MarkerType[]>(
    HIDDEN_TYPES_KEY,
    z.array(z.enum(MarkerType)),
    [],
  );
  const hiddenTypeSet = useMemo(() => new Set(hiddenTypes), [hiddenTypes]);
  /** Single things, by their ids. */
  const {
    selected: hiddenIds,
    toggle: toggleHiddenIds,
    replace: replaceHiddenIds,
  } = useToggleSet<string>([]);
  const [isSnapping, setSnapping] = useState(true);
  const [steps, setSteps] = useState<SnapSteps>(
    floorId === undefined ? FIRST_STEPS.region : FIRST_STEPS.floor,
  );
  const [selectedId, setSelectedId] = useState<string>();
  const [placing, setPlacing] = useState<Placing>();
  const [openLineId, setOpenLineId] = useState<string>();
  /** The first points of a new trail. With two it is one, and goes to the edits. */
  const [trailStart, setTrailStart] = useState<readonly Point[]>();
  const [isAdding, setAdding] = useState(false);
  const [dragged, setDragged] = useState<{ id: string; placement: Placement }>();
  const scene = useMemo(() => new WorkshopScene(place), [place]);
  const inTrails = mode === WorkshopMode.Trails;
  const inLines = inTrails || mode === WorkshopMode.Routes;

  const ownEdits = useMemo(() => edits.filter((edit) => edit.floor === floorId), [edits, floorId]);
  const placed = useMemo(() => placedItems(place.items, ownEdits, place.make), [place, ownEdits]);
  const exported = useMemo(() => placedItems(place.items, [], place.make).map(objectOf), [place]);
  const stale = useMemo(
    () => [
      ...staleEdits(place.items, ownEdits),
      ...staleTrailEdits(trails, ownEdits),
      // Of floors that the building does not have any more.
      ...edits.filter(({ floor }) => floor !== undefined && !floorIds.includes(floor)),
    ],
    [place, trails, ownEdits, edits, floorIds],
  );
  const counts = useMemo(() => {
    const all = new Map<EditLayer, number>();
    for (const { item } of placed) all.set(item.layer, (all.get(item.layer) ?? 0) + 1);
    return all;
  }, [placed]);

  const shownTrails = useMemo(() => editedTrails(trails, ownEdits), [trails, ownEdits]);
  const trailNames = useMemo(
    () => new Map(shownTrails.map(({ key }, index) => [key, text.trailName(index + 1)])),
    [shownTrails],
  );
  const trailLines = useMemo(() => {
    const drawn = new Map(
      ownEdits.flatMap((edit) => (edit.kind === EditKind.Line ? [[edit.item, edit.points]] : [])),
    );
    return shownTrails.map(({ key, look, points }): EditableLine => ({
      id: key,
      name: trailNames.get(key) ?? key,
      points: drawn.get(key) ?? fewerPoints(points),
      color: TRAIL_STYLES[look].color,
    }));
  }, [shownTrails, trailNames, ownEdits]);
  const editable = useMemo((): readonly EditableLine[] => {
    if (inTrails) return trailLines;
    if (!inLines) return [];
    return routes.map(({ id, name, points, color }) => ({
      id,
      name,
      points,
      color: DRAWING_COLOR_VALUES[color],
    }));
  }, [inTrails, inLines, trailLines, routes]);
  // A map has dozens of trails: only the open one shows its points.
  const spots = useMemo(
    () => lineSpots(inTrails ? editable.filter(({ id }) => id === openLineId) : editable),
    [inTrails, editable, openLineId],
  );
  const markerCounts = useMemo(() => {
    const all = new Map<MarkerType, number>();
    for (const { item } of placed) {
      if (item.marker) all.set(item.marker.type, (all.get(item.marker.type) ?? 0) + 1);
    }
    return all;
  }, [placed]);
  // What is hidden is not there for the view, so it cannot be chosen by accident. The chosen one is always shown.
  const mapObjects = useMemo(
    () =>
      placed
        .filter(
          ({ id, item: { marker } }) =>
            id === selectedId || !(hiddenIds.has(id) || (marker && hiddenTypeSet.has(marker.type))),
        )
        .map(objectOf),
    [placed, selectedId, hiddenIds, hiddenTypeSet],
  );
  const objects = useMemo(
    () =>
      inLines
        ? [
            ...mapObjects.map((object) => ({ ...object, isFixed: true })),
            ...spots.map(({ object }) => object),
          ]
        : mapObjects,
    [inLines, mapObjects, spots],
  );

  const chosen = inLines ? undefined : placed.find(({ id }) => id === selectedId);
  const chosenSpot = spots.find(({ object }) => object.id === selectedId);
  const openLine = editable.find(({ id }) => id === openLineId);
  const isEnd =
    chosenSpot !== undefined &&
    !chosenSpot.isBetween &&
    (chosenSpot.index === 0 || chosenSpot.index === (openLine?.points.length ?? 0) - 1);
  /** What is left of the open trail after a cut at the chosen spot. At its ends there is nothing to cut. */
  const cutParts =
    inTrails && openLine && chosenSpot && !isEnd ? cutLine(openLine.points, chosenSpot) : undefined;
  const isDrawing = isAdding && (openLine !== undefined || trailStart !== undefined);
  const wantsSpot = inLines ? isDrawing : placing !== undefined;

  const draggedSpot = dragged && spots.find(({ object }) => object.id === dragged.id);
  const { bare, hasFailed, load, settled } = useTrailPreview({
    pictures,
    trails: shownTrails,
    surface,
    isMoving: inTrails && draggedSpot !== undefined,
  });
  const settledGround = settled(place.surfaces);
  const lines = useMemo(() => {
    const drag = (line: EditableLine) =>
      draggedSpot?.lineId === line.id && dragged
        ? draggedPoints(line, draggedSpot, dragged.placement)
        : undefined;
    if (!inTrails) {
      return editable.map((line) => ({
        points: lineOnLand(drag(line) ?? line.points, place.land),
        color: line.color,
        width: ROUTE_WEIGHT,
        dash: [],
      }));
    }
    // The ground shows them all by itself, in their true colours.
    if (settledGround) return [];
    return shownTrails.flatMap(({ key, look, points }) => {
      const line = editable.find(({ id }) => id === key);
      const moved = line && drag(line);
      const { color, width, dashes } = TRAIL_STYLES[look];
      // Exactly on the ground, where the map has it too.
      const course = lineOnLand(moved ? smoothLine(moved) : points, place.land, 0);
      const glow = {
        points: course,
        color: TRAIL_GLOW.color,
        width: width + TRAIL_GLOW.width,
        dash: [],
      };
      const sketch = { points: course, color, width, dash: dashes.split(' ').map(Number) };
      return key === openLineId ? [glow, sketch] : [sketch];
    });
  }, [inTrails, editable, shownTrails, openLineId, draggedSpot, dragged, place, settledGround]);
  const content = useMemo(
    () => ({
      objects,
      selectedId,
      hiddenLayers: hidden,
      wantsSpot,
      areWallsLow,
      steps,
      isSnapping,
      surface: settledGround ?? (bare ?? place.surfaces)[surface],
      lines,
    }),
    [
      objects,
      selectedId,
      hidden,
      wantsSpot,
      areWallsLow,
      steps,
      isSnapping,
      settledGround,
      bare,
      place,
      surface,
      lines,
    ],
  );

  const setEdits = (change: (edits: WorkshopState['edits']) => WorkshopState['edits']) =>
    onChange((before) => ({ ...before, edits: change(before.edits) }));
  const setRoutes = (change: (routes: readonly Route[]) => readonly Route[]) =>
    onChange((before) => ({ ...before, routes: change(before.routes) }));
  const lookOfTrail = (key: string) =>
    shownTrails.find((trail) => trail.key === key)?.look ?? TrailLook.Faint;
  const isNewTrail = (key: string) => !trails.some((trail) => trail.key === key);
  const setTrail = (key: string, points: readonly Point[], look = lookOfTrail(key)) =>
    setEdits((before) =>
      withTrail(before, { item: key, look, points, ...(isNewTrail(key) && { isNew: true }) }),
    );
  const setPoints = (lineId: string, points: Point[]) => {
    if (!inTrails) {
      setRoutes((before) =>
        before.map((route) => (route.id === lineId ? { ...route, points } : route)),
      );
    } else if (points.length >= MIN_ROUTE_POINTS) setTrail(lineId, points);
  };
  const tidy = (placement: Placement, layer: EditLayer) =>
    tidyPlacement(placement, layer, place.size);
  const move = (one: PlacedItem, to: Placement) =>
    setEdits((before) => withPlacement(before, one, tidy(to, one.item.layer), floorId));

  const unusedKey = (layer: EditLayer, name: string) => {
    // Of all floors: the id of a marker is used once in a building.
    const used = new Set([...edits.map(({ item }) => item), ...markerIds]);
    if (layer !== EditLayer.Markers) return freeKey('copy', used, 1);
    return used.has(name) ? freeKey(name, used) : name;
  };
  const addCopy = (one: PlacedItem, to: Placement) => {
    const { layer } = one.item;
    const key = unusedKey(layer, one.key);
    setEdits((before) => withCopy(before, one, key, tidy(to, layer), floorId));
    setSelectedId(itemId(layer, key));
  };

  const groundAt = (spot: Point) => onLand(place.land, spot).y;
  const addMarker = ({ name, id, type }: MarkerStart, at: Placement) => {
    const key = unusedKey(EditLayer.Markers, id);
    const to = tidy({ ...at, height: at.height ?? groundAt(at) }, EditLayer.Markers);
    const marker = { id: key, type, name, x: to.x, y: to.y };
    setPlacing(undefined);
    setEdits((before) => [
      ...before,
      {
        kind: EditKind.NewMarker,
        layer: EditLayer.Markers,
        item: key,
        ...(floorId !== undefined && { floor: floorId }),
        marker,
        to,
      },
    ]);
    setSelectedId(itemId(EditLayer.Markers, key));
    scene.show({ placement: to });
  };

  /** Puts what is being placed on a spot: with its foot on it, whatever is there. */
  const placeAt = (spot: Position3) => {
    if (!placing) return;
    const { metresPerPixel } = place.land;
    const at = { x: spot.x / metresPerPixel, y: spot.z / metresPerPixel };
    setPlacing(undefined);
    if (placing.kind === 'marker') {
      addMarker(placing.start, { ...at, height: spot.y });
      return;
    }
    const { item: source, data, name } = placing.shape;
    const key = unusedKey(EditLayer.Things, '');
    const shape = source ? undefined : data();
    const item = source ?? (shape && place.make.shape(key, shape, name));
    if (!item) return;
    const { placement, layer } = item;
    const one: PlacedItem = {
      id: itemId(layer, item.key),
      item,
      key: item.key,
      placement,
      isEdited: false,
    };
    // With its lowest point on the spot, wherever its middle is.
    const there = { ...placement, ...at };
    const foot = scene.boxAt(objectOf(one), there)?.low.y;
    const lift = foot === undefined ? 0 : spot.y - foot;
    const to = { ...there, height: (placement.height ?? 0) + lift };
    if (!shape) {
      addCopy(one, to);
      return;
    }
    setEdits((before) => [
      ...before,
      {
        kind: EditKind.NewShape,
        layer: EditLayer.Things,
        item: key,
        ...(floorId !== undefined && { floor: floorId }),
        ...(name !== undefined && { name }),
        shape,
        to: tidy(to, EditLayer.Things),
      },
    ]);
    setSelectedId(itemId(EditLayer.Things, key));
  };

  const copyChosen = () => {
    if (!chosen || !objectOf(chosen).abilities.copy) return;
    const aside = COPY_DISTANCE / place.land.metresPerPixel;
    const { placement } = chosen;
    addCopy(chosen, scene.onGround(placement, { x: placement.x + aside, y: placement.y }));
  };
  const removeChosen = () => {
    if (chosen) {
      setEdits((before) => withRemoved(before, chosen, floorId));
    } else if (chosenSpot && !chosenSpot.isBetween) {
      const line = editable.find(({ id }) => id === chosenSpot.lineId);
      if (line) setPoints(line.id, withoutPoint(line.points, chosenSpot.index));
      setOpenLineId(chosenSpot.lineId);
    }
    setSelectedId(undefined);
  };

  const unusedTrailKey = () => freeKey('new', new Set(edits.map(({ item }) => item)), 1);
  /** Cuts the open trail at the chosen point, or without the piece that the chosen dot is on. */
  const cutChosen = () => {
    if (!cutParts || !openLine) return;
    const { id } = openLine;
    const trail = {
      item: id,
      look: lookOfTrail(id),
      ...(isNewTrail(id) && { isNew: true as const }),
    };
    setEdits((before) => withTrailCut(before, trail, cutParts, unusedTrailKey()));
    // The end of the first part, to pull it away from the other one.
    setSelectedId(cutParts[0] && lineSpotId(id, cutParts[0].length - 1));
  };

  const handlers: WorkshopHandlers = {
    onSelect: (id, near) => {
      const spot = spots.find(({ object }) => object.id === id);
      if (spot) setOpenLineId(spot.lineId);
      else if (inTrails) {
        setOpenLineId(near && trailNear(shownTrails, near.spot, near.reach)?.key);
      }
      setSelectedId(id);
    },
    onDrag: setDragged,
    onPlace: (id, to) => {
      const one = placed.find((item) => item.id === id);
      const spot = spots.find(({ object }) => object.id === id);
      const line = editable.find((other) => other.id === spot?.lineId);
      if (spot && line) {
        setPoints(line.id, draggedPoints(line, spot, to));
        setOpenLineId(line.id);
        setSelectedId(lineSpotId(line.id, spot.index));
      } else if (one && !inLines) move(one, to);
    },
    onSpot: (spot) => {
      if (!inLines) {
        placeAt(spot);
        return;
      }
      const { metresPerPixel } = place.land;
      const point = wholePoint({ x: spot.x / metresPerPixel, y: spot.z / metresPerPixel });
      if (trailStart) {
        const points = [...trailStart, point];
        if (points.length < MIN_ROUTE_POINTS) {
          setTrailStart(points);
          return;
        }
        const key = unusedTrailKey();
        setTrailStart(undefined);
        setTrail(key, points, TrailLook.Faint);
        setOpenLineId(key);
        setSelectedId(lineSpotId(key, points.length - 1));
      } else if (openLine) {
        const end = openLine.points.length;
        setPoints(openLine.id, withPointAdded(openLine.points, end, point));
        setSelectedId(lineSpotId(openLine.id, end));
      }
    },
  };

  /** Arrow keys go the way that they show on the screen, along the nearest side of the map. */
  const nudge = (right: number, down: number, isLarge: boolean) => {
    const bearing = scene.controls()?.current().bearing ?? 0;
    const way = isLarge ? NUDGE.large : NUDGE.small;
    const [x, y] = turned(right, down, Math.round(bearing / 90) * 90);
    const pixels = way / place.land.metresPerPixel;
    if (chosen) {
      const { placement, item } = chosen;
      // Markers are on whole pixels: less would not move them.
      const isWhole = tidyPlacement({ x: 0.4, y: 0 }, item.layer, place.size).x === 0;
      const step = isWhole ? Math.max(1, Math.round(pixels)) : pixels;
      move(
        chosen,
        scene.onGround(placement, { x: placement.x + x * step, y: placement.y + y * step }),
      );
    } else if (chosenSpot && !chosenSpot.isBetween) {
      const { lineId, index, object } = chosenSpot;
      const line = editable.find(({ id }) => id === lineId);
      const step = Math.max(1, Math.round(pixels));
      const to = wholePoint({ x: object.placement.x + x * step, y: object.placement.y + y * step });
      if (line) setPoints(lineId, withPointMoved(line.points, index, to));
    }
  };
  const turnBy = (degrees: number) => {
    if (!chosen || !objectOf(chosen).abilities.turn) return;
    move(chosen, { ...chosen.placement, turn: (chosen.placement.turn ?? 0) + degrees });
  };
  const liftBy = (metres: number) => {
    const { height } = chosen?.placement ?? {};
    if (chosen && height !== undefined && objectOf(chosen).abilities.lift) {
      move(chosen, { ...chosen.placement, height: height + metres });
    }
  };

  const stopPlacing = () => {
    setPlacing(undefined);
    setAdding(false);
    setTrailStart(undefined);
  };
  const changeMode = (next: WorkshopMode) => {
    setMode(next);
    setSelectedId(undefined);
    setOpenLineId(undefined);
    stopPlacing();
    if (next === WorkshopMode.Trails) load();
  };
  const showLine = (lineId: string) => {
    setOpenLineId(lineId);
    setSelectedId(undefined);
    setAdding(false);
    const points = editable.find(({ id }) => id === lineId)?.points ?? [];
    const middle = points[Math.floor(points.length / 2)];
    if (middle) scene.show({ placement: middle });
  };

  const handleKey = (event: KeyboardEvent) => {
    const isInMap = event.target instanceof HTMLElement && event.target.role === 'application';
    const { code, shiftKey } = event;
    if (code === 'Escape') {
      if (scene.letGo()) return;
      if (wantsSpot) {
        stopPlacing();
      } else setSelectedId(undefined);
      return;
    }
    if (!isInMap || !(chosen || chosenSpot) || event.altKey) return;
    const size = shiftKey ? 'large' : 'small';
    const withControl: Partial<Record<string, () => void>> = { KeyD: copyChosen };
    const plain: Partial<Record<string, () => void>> = {
      ArrowLeft: () => nudge(-1, 0, shiftKey),
      ArrowRight: () => nudge(1, 0, shiftKey),
      ArrowUp: () => nudge(0, -1, shiftKey),
      ArrowDown: () => nudge(0, 1, shiftKey),
      BracketLeft: () => turnBy(-TURN_NUDGE[size]),
      BracketRight: () => turnBy(TURN_NUDGE[size]),
      PageUp: () => liftBy(NUDGE[size]),
      PageDown: () => liftBy(-NUDGE[size]),
      KeyX: cutChosen,
      Delete: removeChosen,
      Backspace: removeChosen,
    };
    const action = (event.ctrlKey || event.metaKey ? withControl : plain)[code];
    if (!action) return;
    event.preventDefault();
    // Otherwise the map moves too.
    event.stopPropagation();
    action();
  };

  const showItem = (id: string) => {
    const one = placed.find((item) => item.id === id);
    if (!one) return;
    changeMode(WorkshopMode.Objects);
    setSelectedId(id);
    scene.show(one);
  };

  const chosenObject = chosen && objectOf(chosen);
  const shownPlacement =
    chosen &&
    (dragged?.id === chosen.id ? tidy(dragged.placement, chosen.item.layer) : chosen.placement);
  const itemOf = (key: string | undefined) =>
    place.items.find((item) => item.layer === chosen?.item.layer && item.key === key);
  /** The chosen thing as it was exported, unless it is new. */
  const exportedItem = itemOf(chosen?.key);
  /** What the chosen marker is or was copied from. */
  const sourceMarker = itemOf(chosen?.item.key)?.marker;
  const isPlacing = placing !== undefined && !inLines;
  const openTrail = shownTrails.find(({ key }) => key === openLineId);
  const hasPoint = chosenSpot !== undefined && !chosenSpot.isBetween;
  const toggleAdding = () => setAdding(!isAdding);

  const trailPanel = () => {
    if (!pictures) return <p>{text.noTrailMap}</p>;
    if (!bare) return <p role="status">{hasFailed ? text.failed : text.loadingTrails}</p>;
    return (
      <TrailPanel
        trails={shownTrails}
        nameOf={(key) => trailNames.get(key) ?? key}
        open={
          openTrail &&
          openLine && { trail: openTrail, line: openLine, isNew: isNewTrail(openTrail.key) }
        }
        isAdding={isAdding}
        hasPoint={hasPoint}
        isSettled={settledGround !== undefined}
        cut={cutParts && { isPiece: chosenSpot?.isBetween ?? false, onCut: cutChosen }}
        onOpen={showLine}
        onNew={() => {
          setOpenLineId(undefined);
          setSelectedId(undefined);
          setTrailStart([]);
          setAdding(true);
        }}
        onChangeLook={(look) => {
          if (openLine) setTrail(openLine.id, openLine.points, look);
        }}
        onToggleAdding={toggleAdding}
        onRemovePoint={removeChosen}
        onRemove={() => {
          if (openLineId === undefined) return;
          setEdits((before) => withoutTrail(before, openLineId, isNewTrail(openLineId)));
          setOpenLineId(undefined);
          setSelectedId(undefined);
        }}
        onReset={() => {
          if (openLineId === undefined) return;
          setEdits((before) => withoutEdit(before, { layer: EditLayer.Trails, item: openLineId }));
          setSelectedId(undefined);
        }}
      />
    );
  };

  return (
    <div className="workshop-table" onKeyDownCapture={handleKey}>
      <div className="workshop-panel">
        {hasRoutes ? (
          <SegmentedField label={text.mode} options={modes} value={mode} onChange={changeMode} />
        ) : (
          <p>{text.routesOutside}</p>
        )}
        <SegmentedField
          label={text.surface}
          options={surfaces}
          value={surface}
          onChange={setSurface}
        />
        {floorId !== undefined && surface === WorkshopSurface.Drawing && <p>{text.planHint}</p>}
        <div className="workshop-row">
          <Button onClick={() => scene.controls()?.toggleTop()}>{text.topView}</Button>
          <Button onClick={() => scene.controls()?.fit()}>{text.wholeMap}</Button>
        </div>
        {inTrails && trailPanel()}
        {inLines && !inTrails && (
          <RoutePanel
            routes={routes}
            open={routes.find(({ id }) => id === openLineId)}
            isAdding={isAdding}
            hasPoint={hasPoint}
            onOpen={showLine}
            onNew={() => {
              const route: Route = {
                id: createId(),
                name: text.newRouteName(routes.length + 1),
                color: ROUTE_DEFAULT_COLOR,
                points: [],
              };
              setRoutes((before) => [...before, route]);
              setSelectedId(undefined);
              setOpenLineId(route.id);
              setAdding(true);
            }}
            onRename={(name) =>
              setRoutes((before) =>
                before.map((route) => (route.id === openLineId ? { ...route, name } : route)),
              )
            }
            onToggleAdding={toggleAdding}
            onRemovePoint={removeChosen}
            onRemove={() => {
              setRoutes((before) => before.filter(({ id }) => id !== openLineId));
              setSelectedId(undefined);
              setOpenLineId(undefined);
            }}
          />
        )}
        {!inLines && (
          <>
            <ItemFinder placed={placed} onChoose={showItem} />
            <section aria-label={text.chosen}>
              {chosen && chosenObject && shownPlacement ? (
                <>
                  <h3>{itemName(chosen.item)}</h3>
                  <PlacementFields
                    placement={shownPlacement}
                    abilities={chosenObject.abilities}
                    metresPerPixel={place.land.metresPerPixel}
                    ground={chosen.item.marker && groundAt(shownPlacement)}
                    onChange={(to) => move(chosen, to)}
                  />
                  <div className="workshop-row">
                    <Button onClick={() => scene.show(chosen)}>{text.goTo}</Button>
                    {chosenObject.abilities.copy && (
                      <Button onClick={copyChosen}>{text.copy}</Button>
                    )}
                    <Button
                      onClick={() => {
                        toggleHiddenIds([chosen.id]);
                        setSelectedId(undefined);
                      }}
                    >
                      {text.hide}
                    </Button>
                    <Button onClick={removeChosen}>{text.remove}</Button>
                    {chosen.isEdited && exportedItem && (
                      <Button
                        onClick={() =>
                          setEdits((before) =>
                            withoutEdit(before, {
                              layer: chosen.item.layer,
                              item: chosen.key,
                              floor: floorId,
                            }),
                          )
                        }
                      >
                        {text.reset}
                      </Button>
                    )}
                  </div>
                  {chosen.item.marker && (
                    <details>
                      <summary>{text.editMarker}</summary>
                      <p>{text.markerIdIs(chosen.key)}</p>
                      <MarkerFields
                        // Starts anew after an undo too.
                        key={`${chosen.id} ${JSON.stringify(chosen.item.marker)}`}
                        marker={chosen.item.marker}
                        onSave={(marker) =>
                          setEdits((before) =>
                            withMarkerData(before, chosen, marker, sourceMarker, floorId),
                          )
                        }
                      />
                    </details>
                  )}
                </>
              ) : (
                <p>{text.nothingChosen}</p>
              )}
              {hiddenIds.size > 0 && (
                <>
                  <Button onClick={() => replaceHiddenIds([])}>
                    {text.showHidden(hiddenIds.size)}
                  </Button>
                  <p>{text.hiddenHint}</p>
                </>
              )}
            </section>
            <SnapFields
              isOn={isSnapping}
              steps={steps}
              onToggle={() => setSnapping(!isSnapping)}
              onChange={setSteps}
            />
            <details>
              <summary>{text.addShape}</summary>
              <ShapePalette
                place={place}
                onChoose={(shape) => setPlacing({ kind: 'shape', shape })}
              />
            </details>
            <details>
              <summary>{text.addMarker}</summary>
              <NewMarkerForm
                size={place.size}
                onPick={(start) => setPlacing({ kind: 'marker', start })}
                onPlace={addMarker}
              />
            </details>
            <ChangeList
              edits={ownEdits}
              stale={stale}
              shownIds={new Set(placed.map(({ id }) => id))}
              onShow={showItem}
              onTakeBack={(gone) =>
                setEdits((before) => before.filter((edit) => !gone.includes(edit)))
              }
            />
          </>
        )}
        <LayerList counts={counts} hidden={hidden} onToggle={(layer) => toggleHidden([layer])} />
        {markerCounts.size > 0 && (
          <MarkerTypeList counts={markerCounts} hidden={hiddenTypeSet} onChange={setHiddenTypes} />
        )}
        {counts.has(EditLayer.Walls) && (
          <CheckboxField checked={areWallsLow} onChange={() => setWallsLow(!areWallsLow)}>
            {text.lowWalls}
          </CheckboxField>
        )}
        <p>{text.help}</p>
        <p>{text.keys}</p>
      </div>
      <div className="workshop-view">
        <WorkshopViewport
          scene={scene}
          exported={exported}
          content={content}
          handlers={handlers}
          startAt={startAt}
          onLeave={onLeave}
        />
        {(isPlacing || (inLines && isDrawing)) && (
          <div className="workshop-hint">
            <span role="status">{text.pickSpot}</span>
            <Button onClick={stopPlacing}>{text.cancel}</Button>
          </div>
        )}
      </div>
    </div>
  );
}
