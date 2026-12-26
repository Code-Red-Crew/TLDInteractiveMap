import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AREA_STYLE } from '../../constants/areas';
import { DRAWING_COLOR_VALUES } from '../../constants/drawings';
import { PHONE_QUERY } from '../../constants/layout';
import { ROUTE_DASHES, ROUTE_WEIGHT } from '../../constants/routes';
import { SHOWN_PART, SMALL_SURFACE_PIXELS } from '../../constants/terrain';
import { TOOL_ICONS } from '../../constants/toolIcons';
import type { Area, Route } from '../../data/progress';
import type { Marker, Place, Region } from '../../data/schema';
import type { IconSize } from '../../enums/IconSize';
import { LoadState } from '../../enums/LoadState';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useTerrain } from '../../hooks/useTerrain';
import { text } from '../../text_resources';
import { drawnMarkers } from '../../utils/drawnMarkers';
import { circlePoints, lineOnLand } from '../../utils/landLines';
import { smallerPicture } from '../../utils/smallerPicture';
import { ContourSpinner } from '../ui/ContourSpinner';
import { CloseButton } from '../ui/CloseButton';
import { IconButton } from '../ui/IconButton';
import type { LandLine } from './TerrainOverlay';
import { TerrainScene } from './TerrainScene';

interface TerrainViewProps {
  image: Region['image'];
  files: NonNullable<Region['image']['terrain']>;
  /** The markers to show. */
  markers: readonly Marker[];
  selected: Marker | undefined;
  /** The other markers are faded. Undefined: none is. */
  highlightedIds: ReadonlySet<string> | undefined;
  foundIds: ReadonlySet<string>;
  /** Containers to mark as empty. */
  emptyIds?: ReadonlySet<string>;
  iconSize: IconSize;
  groupMarkers: boolean;
  places: readonly Place[];
  /** The place that was searched for. */
  shownPlace: Place | undefined;
  routes: readonly Route[];
  areas: readonly Area[];
  showHint: boolean;
  onHideHint: () => void;
  onSelect: (marker: Marker) => void;
  onCloseMarker: () => void;
  /** Back to the flat map. */
  onLeave: () => void;
  /** Something lies over the whole map: it cannot be used or focused. */
  isCovered: boolean;
  /** The card of the open marker. */
  card: ReactNode;
  /** Controls and panels over the map. */
  children: ReactNode;
}

const dashes = (list: string) => list.split(' ').map(Number);

/** The map of a region in 3D, over the flat one. */
export function TerrainView({
  image,
  files,
  markers,
  selected,
  highlightedIds,
  foundIds,
  emptyIds,
  iconSize,
  groupMarkers,
  places,
  shownPlace,
  routes,
  areas,
  showHint,
  onHideHint,
  onSelect,
  onCloseMarker,
  onLeave,
  isCovered,
  card,
  children,
}: TerrainViewProps) {
  const isPhone = useMediaQuery(PHONE_QUERY);
  const host = useRef<HTMLDivElement>(null);
  const { loaded, state } = useTerrain(files);
  const scene = useMemo(() => loaded && new TerrainScene(loaded.terrain, image), [loaded, image]);
  // This browser or its graphics card could not draw it.
  const [refused, setRefused] = useState<TerrainScene>();
  const isRefused = scene !== undefined && refused === scene;

  useEffect(() => {
    if (!scene || !loaded || !host.current) return;
    scene.attach(host.current, () => setRefused(scene));
    scene.setSurface(
      isPhone ? smallerPicture(loaded.surface, SMALL_SURFACE_PIXELS) : loaded.surface,
    );
    return () => scene.detach();
  }, [scene, loaded, isPhone]);

  const drawn = useMemo(
    () =>
      drawnMarkers(markers, {
        iconSize,
        foundIds,
        emptyIds,
        selectedId: selected?.id,
        highlightedIds,
      }),
    [markers, iconSize, foundIds, emptyIds, selected?.id, highlightedIds],
  );
  const lines = useMemo((): readonly LandLine[] => {
    if (!scene) return [];
    return [
      ...areas.map((area) => ({
        points: lineOnLand(circlePoints(area), scene.land),
        color: DRAWING_COLOR_VALUES[area.color],
        width: AREA_STYLE.weight,
        dash: dashes(AREA_STYLE.dashArray),
      })),
      ...routes.map((route) => ({
        points: lineOnLand(route.points, scene.land),
        color: DRAWING_COLOR_VALUES[route.color],
        width: ROUTE_WEIGHT,
        dash: dashes(ROUTE_DASHES),
      })),
    ];
  }, [scene, areas, routes]);

  // These come after the scene is on the page, also when it is put there again.
  useEffect(() => scene?.setMarkers(drawn, groupMarkers), [scene, isPhone, drawn, groupMarkers]);
  useEffect(() => scene?.setPlaces(places, shownPlace), [scene, isPhone, places, shownPlace]);
  useEffect(() => scene?.setLines(lines), [scene, isPhone, lines]);
  useEffect(
    () => scene?.setHandlers({ onSelect, onClickLand: onCloseMarker }),
    [scene, onSelect, onCloseMarker],
  );
  const lowest = isPhone ? SHOWN_PART.overCard : SHOWN_PART.most;
  useEffect(() => {
    if (selected) scene?.show(selected, lowest);
    // Only when another marker opens: its other changes, such as being found, do not move the map.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, selected?.id, lowest]);
  useEffect(() => {
    if (shownPlace) scene?.show(shownPlace, SHOWN_PART.most);
  }, [scene, shownPlace]);

  // The keyboard goes on from here, not from the map behind.
  useEffect(() => host.current?.focus(), []);

  const message = {
    [LoadState.Loading]: text.terrain.loading,
    [LoadState.Failed]: text.terrain.failed,
    [LoadState.Ready]: undefined,
  }[isRefused ? LoadState.Failed : state];
  const controls = () => scene?.controls();

  return (
    <section
      className="terrain"
      aria-label={text.terrain.open}
      inert={isCovered}
      onKeyDown={({ key }) => {
        if (key === 'Escape' && selected) onCloseMarker();
      }}
    >
      <div
        ref={host}
        className="terrain-host"
        tabIndex={0}
        role="application"
        aria-label={text.terrain.label}
      />
      {children}
      <div className="map-tools">
        <IconButton
          label={text.terrain.close}
          path={TOOL_ICONS.flatMap}
          isPrimary
          onClick={onLeave}
        />
        <IconButton
          label={text.terrain.topView}
          path={TOOL_ICONS.topView}
          onClick={() => controls()?.toggleTop()}
        />
        <IconButton
          label={text.terrain.fit}
          path={TOOL_ICONS.fit}
          onClick={() => controls()?.fit()}
        />
      </div>
      <div className="terrain-turn">
        <div className="map-rotation">
          <IconButton
            label={text.map.northUp}
            path={TOOL_ICONS.north}
            onClick={() => controls()?.turnNorth()}
          />
          <IconButton
            label={text.map.turnLeft}
            path={TOOL_ICONS.turnLeft}
            onClick={() => controls()?.turn(1)}
          />
          <IconButton
            label={text.map.turnRight}
            path={TOOL_ICONS.turnRight}
            onClick={() => controls()?.turn(-1)}
          />
        </div>
        <div className="map-rotation">
          <IconButton
            label={text.terrain.zoomIn}
            path={TOOL_ICONS.zoomIn}
            onClick={() => controls()?.zoom(1)}
          />
          <IconButton
            label={text.terrain.zoomOut}
            path={TOOL_ICONS.zoomOut}
            onClick={() => controls()?.zoom(-1)}
          />
        </div>
      </div>
      <div role="status" className="map-loading">
        {message && (
          <p className="page-loading">
            {state === LoadState.Loading && <ContourSpinner />}
            {message}
          </p>
        )}
      </div>
      {showHint && !message && !card && (
        <p className="terrain-hint">
          {text.terrain.hint}
          <CloseButton label={text.terrain.hideHint} onClick={onHideHint} />
        </p>
      )}
      {card && <div className="terrain-card">{card}</div>}
    </section>
  );
}
