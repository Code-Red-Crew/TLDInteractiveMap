import { MAX_PIXEL_RATIO } from '../../constants/terrain';
import { WallView } from '../../enums/WallView';
import { HANDLES, PRESS_SLACK } from '../../constants/workshop';
import type { Placement } from '../../data/editsSchema';
import { Axis } from '../../enums/Axis';
import { EditLayer } from '../../enums/EditLayer';
import { IconSize } from '../../enums/IconSize';
import type { Point, Size } from '../../types/geometry';
import type { Land, OrbitView, Position3 } from '../../types/space';
import type { Workplace, WorkshopObject } from '../../types/workshop';
import { metresAlong } from '../../utils/axes';
import { joined } from '../../utils/applyEdits';
import { drawnMarkers } from '../../utils/drawnMarkers';
import { forestOf } from '../../utils/forest';
import { carriedTo, onLand } from '../../utils/land';
import { focalLength, landUnder, levelUnder, projection } from '../../utils/orbitView';
import { addParts } from '../../utils/partShapes';
import { boxOf, distanceToBox, firstHit, shapeList, type ShapeList } from '../../utils/shapeList';
import { snapTo, type SnapSteps } from '../../utils/snap';
import { ShapeMesh } from '../../utils/shapeMesh';
import { OrbitControls } from '../terrain/OrbitControls';
import { TerrainOverlay, type LandLine } from '../terrain/TerrainOverlay';
import {
  handleAt,
  handlesOf,
  paintDot,
  paintHandles,
  type Grip,
  type Held,
} from './WorkshopHandles';
import { WorkshopRenderer } from './WorkshopRenderer';

/** Where the map was pressed. */
export interface Near {
  /** In map pixels. */
  spot: Point;
  /** So many map pixels away is still near on the screen. */
  reach: number;
}

/** Where to look at first. Undefined: at all of it. */
export type ViewStart = (land: Land, screen: Size) => OrbitView | undefined;

export interface WorkshopHandlers {
  /** Undefined: a press beside everything. */
  onSelect: (id: string | undefined, near: Near | undefined) => void;
  /** Something was moved, turned or lifted, and let go. */
  onPlace: (id: string, placement: Placement) => void;
  /** The same while it is still held. Undefined when that is over. */
  onDrag: (dragged: { id: string; placement: Placement } | undefined) => void;
  /** A press while a spot is wanted. */
  onSpot: (spot: Position3) => void;
}

export interface WorkshopContent {
  objects: readonly WorkshopObject[];
  selectedId: string | undefined;
  hiddenLayers: ReadonlySet<EditLayer>;
  /** The next press names a spot instead of choosing something. */
  wantsSpot: boolean;
  areWallsLow: boolean;
  steps: SnapSteps;
  /** Things snap to the steps. While Shift is held it is the other way round. */
  isSnapping: boolean;
  /** What lies on the ground. */
  surface: TexImageSource;
  lines: readonly LandLine[];
}

interface Drag {
  grip: Grip;
  object: WorkshopObject;
  pointerId: number;
  start: Point;
  /** The point that the object was taken at, from the spot that it stands on. */
  held: Position3;
  /** Where its arrows began. */
  middle: Position3;
  /** Of the pointer around the object, at the start. */
  angle: number;
  hasMoved: boolean;
  placement: Placement;
}

interface Stage {
  host: HTMLElement;
  picture: HTMLCanvasElement;
  overlayCanvas: HTMLCanvasElement;
  handleCanvas: HTMLCanvasElement;
  renderer: WorkshopRenderer;
  overlay: TerrainOverlay;
  controls: OrbitControls;
  resizes: ResizeObserver;
}

/** Layers of which the unchanged shapes are drawn from one list each. Trees have a faster way of their own. */
const listedLayers = [
  EditLayer.Markers,
  EditLayer.Buildings,
  EditLayer.Burnable,
  EditLayer.CaveMouths,
  EditLayer.Rails,
  EditLayer.Things,
  EditLayer.Walls,
];
/** Names of the other two lists. */
const listNames = { changed: 'changed', held: 'held' };
const noShapes: ShapeList = { numbers: new Float32Array(), ranges: new Map() };

/**
 * The 3D view of the workshop. What was exported and is not touched stays on the graphics card; what is changed is drawn
 * from a short list of its own, and the open object from another one, which can follow the pointer.
 */
export class WorkshopScene {
  private readonly place: Workplace;
  private handlers: WorkshopHandlers = {
    onSelect: () => undefined,
    onPlace: () => undefined,
    onDrag: () => undefined,
    onSpot: () => undefined,
  };
  private stage: Stage | undefined;
  private frame = 0;
  private content: WorkshopContent | undefined;
  private readonly exported = new Map<EditLayer, ShapeList>();
  /** Those of the exported shapes that are not drawn from their list. */
  private readonly hidden = new Set<string>();
  private hiddenTrees = '';
  private changed = noShapes;
  private held = noShapes;
  private drag: Drag | undefined;
  /** Of the open object, under the pointer. */
  private hoveredGrip: Grip | undefined;

  constructor(place: Workplace) {
    this.place = place;
  }

  setHandlers(handlers: WorkshopHandlers) {
    this.handlers = handlers;
  }

  /**
   * Puts it into an element. `exported` is everything before any edit. Starts with all of it in view, or with what
   * `startAt` gives. Throws when this browser cannot draw it.
   */
  attach(
    host: HTMLElement,
    exported: readonly WorkshopObject[],
    surface: TexImageSource,
    startAt: ViewStart,
  ) {
    const { land, background, hasHaze } = this.place;
    const [picture, overlayCanvas, handleCanvas] = [
      document.createElement('canvas'),
      document.createElement('canvas'),
      document.createElement('canvas'),
    ] as const;
    picture.className = 'terrain-picture';
    const renderer = new WorkshopRenderer(picture, {
      land,
      surface,
      shapes: background,
      trees: this.treeKinds(exported),
      hasHaze,
    });
    host.append(picture, overlayCanvas, handleCanvas);
    // Before the controls, which listen to the same element: what is taken here does not turn the map.
    host.addEventListener('pointerdown', this.handleDown, { capture: true });
    host.addEventListener('pointermove', this.handleMove, { capture: true });
    host.addEventListener('pointerup', this.handleUp, { capture: true });
    host.addEventListener('pointercancel', this.handleCancel, { capture: true });
    const screen = { width: Math.max(host.clientWidth, 1), height: Math.max(host.clientHeight, 1) };
    const controls = new OrbitControls(
      host,
      land,
      {
        onView: () => this.redraw(),
        onClick: this.handleClick,
        onHover: this.handleHover,
      },
      startAt(land, screen),
    );
    const resizes = new ResizeObserver(() => this.redraw());
    resizes.observe(host);
    this.stage = {
      host,
      picture,
      overlayCanvas,
      handleCanvas,
      renderer,
      overlay: new TerrainOverlay(overlayCanvas, land),
      controls,
      resizes,
    };
    for (const layer of listedLayers) {
      // Kept when the scene leaves the page: large maps take seconds.
      const list =
        this.exported.get(layer) ??
        this.shapesOf(exported.filter((object) => object.layer === layer));
      this.exported.set(layer, list);
      renderer.setShapes(layer, list.numbers);
    }
    void document.fonts.ready.then(() => this.redraw());
    this.redraw();
  }

  detach() {
    const { stage } = this;
    this.stage = undefined;
    this.content = undefined;
    this.drag = undefined;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.hidden.clear();
    this.hiddenTrees = '';
    if (!stage) return;
    const { host } = stage;
    host.removeEventListener('pointerdown', this.handleDown, { capture: true });
    host.removeEventListener('pointermove', this.handleMove, { capture: true });
    host.removeEventListener('pointerup', this.handleUp, { capture: true });
    host.removeEventListener('pointercancel', this.handleCancel, { capture: true });
    stage.controls.dispose();
    stage.resizes.disconnect();
    stage.renderer.dispose();
    stage.picture.remove();
    stage.overlayCanvas.remove();
    stage.handleCanvas.remove();
  }

  controls(): OrbitControls | undefined {
    return this.stage?.controls;
  }

  /** Gives the object back to where it was, while it is held. Returns whether one was. */
  letGo(): boolean {
    const wasHeld = this.drag !== undefined;
    this.endDrag();
    return wasHeld;
  }

  setContent(content: WorkshopContent) {
    const before = this.content;
    const { stage } = this;
    this.content = content;
    if (!stage) return;
    const { renderer, overlay } = stage;
    const { objects, selectedId, hiddenLayers, surface, areWallsLow, lines } = content;

    if (before && before.surface !== surface) renderer.setSurface(surface);
    renderer.showWalls(areWallsLow ? WallView.Low : WallView.Full);
    renderer.showTrees(!hiddenLayers.has(EditLayer.Trees));
    for (const layer of listedLayers) renderer.showShapes(layer, !hiddenLayers.has(layer));

    const objectsChanged = before?.objects !== objects;
    if (
      objectsChanged ||
      before.selectedId !== selectedId ||
      before.hiddenLayers !== hiddenLayers
    ) {
      this.hideExported(objects, selectedId);
      this.changed = this.shapesOf(
        objects.filter(
          ({ id, layer, isEdited }) =>
            isEdited && id !== selectedId && !(layer && hiddenLayers.has(layer)),
        ),
      );
      renderer.setShapes(listNames.changed, this.changed.numbers);
      this.drawHeld();
      this.drawMarkers();
    }
    overlay.setLines(lines);
    this.redraw();
  }

  /** Goes to an object, as near as is useful to work on it. */
  show({ placement }: Pick<WorkshopObject, 'placement'>) {
    const { controls } = this.stage ?? {};
    if (!controls) return;
    const view = controls.current();
    const { showDistance, minDistance } = this.place.land.scale;
    controls.goToSpot({
      ...view,
      target: this.spotOf(placement),
      // A room is small already: nearer, and there would be nothing around to see.
      distance: Math.min(view.distance, Math.max(showDistance / 4, 3 * minDistance)),
    });
  }

  /** The room of what an object looks like at a placement. */
  boxAt(object: WorkshopObject, placement: Placement) {
    const list = this.shapesOf([{ ...object, placement }]);
    return list.ranges.get(object.id)?.box;
  }

  private shapesOf(objects: readonly WorkshopObject[]): ShapeList {
    const { land, models, decks } = this.place;
    return shapeList(objects, (mesh, { parts, placement }) => {
      if (parts) addParts(mesh, parts(placement), { land, models, decks });
    });
  }

  private treeKinds(objects: readonly WorkshopObject[]) {
    const { land, models, plainTrees } = this.place;
    const trees = objects
      .filter(({ layer }) => layer === EditLayer.Trees)
      .flatMap(({ parts, placement }) => parts?.(placement).trees ?? []);
    const forest = joined(trees, ({ near, far }) => `${near} ${far}`);
    return forestOf({ trees: [...plainTrees], forest, models }, land);
  }

  /** Takes shapes out of the lists of the exported ones when they are drawn elsewhere or gone, and puts them back. */
  private hideExported(objects: readonly WorkshopObject[], selectedId: string | undefined) {
    const { renderer } = this.stage ?? {};
    if (!renderer) return;
    const still = objects.filter(({ id, isEdited }) => !isEdited && id !== selectedId);
    const stillIds = new Set(still.map(({ id }) => id));
    for (const [layer, { numbers, ranges }] of this.exported) {
      for (const { id, start, end } of ranges.values()) {
        const isHidden = !stillIds.has(id);
        if (isHidden === this.hidden.has(id)) continue;
        if (isHidden) this.hidden.add(id);
        else this.hidden.delete(id);
        renderer.patchShapes(
          layer,
          start,
          // Triangles without a size are not drawn.
          isHidden ? new Float32Array(end - start) : numbers.subarray(start, end),
        );
      }
    }
    const goneTrees = this.place.items
      .filter(({ layer, key }) => layer === EditLayer.Trees && !stillIds.has(`${layer}/${key}`))
      .map(({ key }) => key)
      .join(' ');
    if (goneTrees === this.hiddenTrees) return;
    this.hiddenTrees = goneTrees;
    renderer.setTreeKinds(this.treeKinds(still));
  }

  private isShown({ layer }: WorkshopObject): boolean {
    return !(layer && this.content?.hiddenLayers.has(layer));
  }

  private selected(): WorkshopObject | undefined {
    const { content } = this;
    return content?.objects.find(({ id }) => id === content.selectedId);
  }

  /** Where an object is now: while it is held, where the pointer has it. */
  private placementOf({ id, placement }: WorkshopObject): Placement {
    return this.drag?.object.id === id && this.drag.hasMoved ? this.drag.placement : placement;
  }

  private spotOf(placement: Placement): Position3 {
    const ground = onLand(this.place.land, placement);
    return { ...ground, y: placement.height ?? ground.y };
  }

  private drawHeld() {
    const selected = this.selected();
    this.held =
      selected && this.isShown(selected)
        ? this.shapesOf([{ ...selected, placement: this.placementOf(selected) }])
        : noShapes;
    this.stage?.renderer.setShapes(listNames.held, this.held.numbers);
  }

  private drawMarkers() {
    const { stage, content } = this;
    if (!stage || !content) return;
    const heights = new Map<string, number>();
    let selectedMarker: string | undefined;
    const markers = content.objects.flatMap((object) => {
      if (object.layer !== EditLayer.Markers || !this.isShown(object)) return [];
      const placement = this.placementOf(object);
      return (object.parts?.(placement).markers ?? []).map((marker) => {
        // By the id of the object, which a press gives back. The foot of a climb goes with its top.
        const shown = { ...marker, id: object.id, climb: undefined };
        heights.set(object.id, this.spotOf(placement).y);
        if (object.id === content.selectedId) selectedMarker = object.id;
        return shown;
      });
    });
    stage.overlay.setHeights(heights);
    stage.overlay.setMarkers(
      drawnMarkers(markers, {
        iconSize: IconSize.Small,
        foundIds: new Set(),
        selectedId: selectedMarker,
      }),
      false,
    );
  }

  private screen({ host }: Stage): Size {
    return { width: Math.max(host.clientWidth, 1), height: Math.max(host.clientHeight, 1) };
  }

  private heldNow(): Held | undefined {
    const selected = this.selected();
    if (!selected || selected.isFixed || !this.isShown(selected)) return undefined;
    const placement = this.placementOf(selected);
    const spot = this.spotOf(placement);
    const box = this.held.ranges.get(selected.id)?.box;
    return {
      spot,
      middle: box
        ? {
            x: (box.low.x + box.high.x) / 2,
            y: (box.low.y + box.high.y) / 2,
            z: (box.low.z + box.high.z) / 2,
          }
        : spot,
      turn: placement.turn ?? 0,
      box,
      canTurn: selected.abilities.turn,
      // The points of lines are dots close together, which arrows would cover.
      axes: selected.layer ? [Axis.X, Axis.Y, ...(selected.abilities.lift ? [Axis.Z] : [])] : [],
    };
  }

  private redraw() {
    if (this.frame || !this.stage) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      if (this.stage) this.draw(this.stage);
    });
  }

  private draw(stage: Stage) {
    const { picture, renderer, overlay, host, handleCanvas, controls } = stage;
    const view = controls.current();
    const screen = this.screen(stage);
    const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
    for (const canvas of [picture, handleCanvas]) {
      const [width, height] = [
        Math.round(screen.width * ratio),
        Math.round(screen.height * ratio),
      ] as const;
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
    }
    renderer.draw(view, screen, getComputedStyle(host).getPropertyValue('--haze').trim());
    overlay.draw(view, screen);

    const context = handleCanvas.getContext('2d');
    if (!context) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, screen.width, screen.height);
    const { place } = projection(view, screen);
    for (const { object, at } of this.dots(place)) {
      const isOpen = object.id === this.content?.selectedId;
      paintDot(context, at, object.dot ?? '', isOpen ? HANDLES.dot * 1.5 : HANDLES.dot);
    }
    const held = this.heldNow();
    if (held)
      paintHandles(
        context,
        held,
        handlesOf(held, place, focalLength(screen)),
        place,
        this.drag?.grip ?? this.hoveredGrip,
      );
  }

  private dots(place: ReturnType<typeof projection>['place']) {
    return (this.content?.objects ?? []).flatMap((object) => {
      if (object.dot === undefined || !this.isShown(object)) return [];
      const at = place(this.spotOf(this.placementOf(object)));
      return at ? [{ object, at }] : [];
    });
  }

  private dotAt(stage: Stage, point: Point): WorkshopObject | undefined {
    const { place } = projection(stage.controls.current(), this.screen(stage));
    return this.dots(place)
      .filter(({ object }) => !object.isFixed)
      .map(({ object, at }) => ({ object, far: Math.hypot(at.x - point.x, at.y - point.y) }))
      .filter(({ far }) => far <= HANDLES.reach)
      .sort((a, b) => a.far - b.far)[0]?.object;
  }

  private ray(stage: Stage, point: Point) {
    const { eye, direction } = projection(stage.controls.current(), this.screen(stage));
    return { from: eye, direction: direction(point) };
  }

  /** The nearest shape under a point, of those that can be chosen or of all. */
  private shapeAt(stage: Stage, point: Point, isLeftOut: (id: string) => boolean) {
    const { content } = this;
    if (!content) return undefined;
    const ray = this.ray(stage, point);
    const { areWallsLow } = content;
    const lists = [...this.exported]
      .filter(([layer]) => !content.hiddenLayers.has(layer))
      .map(([, list]) => ({ list, skips: (id: string) => this.hidden.has(id) || isLeftOut(id) }));
    const hits = [
      ...lists,
      { list: this.changed, skips: isLeftOut },
      { list: this.held, skips: isLeftOut },
    ].flatMap(({ list, skips }) => firstHit(list, ray, { isLeftOut: skips, areWallsLow }) ?? []);
    return hits.sort((a, b) => a.distance - b.distance)[0];
  }

  /** Trees are looked up by the room that they take: a crown is mostly air. */
  private treeAt(stage: Stage, point: Point): { id: string; distance: number } | undefined {
    const { content } = this;
    if (!content || content.hiddenLayers.has(EditLayer.Trees)) return undefined;
    const ray = this.ray(stage, point);
    const { land, models } = this.place;
    const sizes = new Map<number, { reach: number; top: number }>();
    let nearest: { id: string; distance: number } | undefined;
    for (const { id, layer, isEdited, isFixed, placement, parts } of content.objects) {
      if (layer !== EditLayer.Trees || isEdited || isFixed || id === content.selectedId) continue;
      const [kind] = parts?.(placement).trees ?? [];
      if (!kind) continue;
      const size = (kind.places[3] ?? 0) / 1000;
      let room = sizes.get(kind.near);
      if (!room) {
        const mesh = new ShapeMesh();
        const tree = { ...kind, places: [0, 0, 0, 1000, 100, 0] };
        addParts(mesh, { trees: [tree] }, { land, models });
        const { low, high } = boxOf(mesh.data());
        room = { reach: (high.x - low.x) / 4, top: high.y };
        sizes.set(kind.near, room);
      }
      const { x, y, z } = this.spotOf(placement);
      const reach = room.reach * size;
      const distance = distanceToBox(ray, {
        low: { x: x - reach, y, z: z - reach },
        high: { x: x + reach, y: y + room.top * size, z: z + reach },
      });
      if (distance !== undefined && distance < (nearest?.distance ?? Infinity)) {
        nearest = { id, distance };
      }
    }
    return nearest;
  }

  private landAt(stage: Stage, point: Point) {
    const spot = landUnder(stage.controls.current(), this.place.land, this.screen(stage), point);
    const { from } = this.ray(stage, point);
    return (
      spot && {
        spot,
        distance: Math.hypot(spot.x - from.x, spot.y - from.y, spot.z - from.z),
      }
    );
  }

  private nearAt(stage: Stage, point: Point): Near | undefined {
    const land = this.landAt(stage, point);
    if (!land) return undefined;
    const { metresPerPixel } = this.place.land;
    return {
      spot: { x: land.spot.x / metresPerPixel, y: land.spot.z / metresPerPixel },
      reach: (HANDLES.reach * land.distance) / focalLength(this.screen(stage)) / metresPerPixel,
    };
  }

  private objectAt(stage: Stage, point: Point): string | undefined {
    const dot = this.dotAt(stage, point);
    if (dot) return dot.id;
    const isFixed = new Set(
      this.content?.objects.filter((object) => object.isFixed).map(({ id }) => id),
    );
    const marker = stage.overlay.markerAt(point)?.marker.id;
    if (marker !== undefined && !isFixed.has(marker)) return marker;
    const hits = [
      this.shapeAt(stage, point, (id) => isFixed.has(id)),
      this.treeAt(stage, point),
    ].filter((hit) => hit !== undefined);
    const [nearest] = hits.sort((a, b) => a.distance - b.distance);
    const land = this.landAt(stage, point);
    // Not what stands behind a hill. A path or a floor lies on the land, or a little in it.
    return nearest && nearest.distance < (land?.distance ?? Infinity) + 0.5
      ? nearest.id
      : undefined;
  }

  private readonly handleClick = (point: Point) => {
    const { stage, content } = this;
    if (!stage || !content) return;
    if (!content.wantsSpot) {
      this.handlers.onSelect(this.objectAt(stage, point), this.nearAt(stage, point));
      return;
    }
    const land = this.landAt(stage, point);
    const shape = this.shapeAt(stage, point, () => false);
    if (shape && shape.distance < (land?.distance ?? Infinity)) {
      const { from, direction } = this.ray(stage, point);
      this.handlers.onSpot({
        x: from.x + direction.x * shape.distance,
        y: from.y + direction.y * shape.distance,
        z: from.z + direction.z * shape.distance,
      });
    } else if (land) this.handlers.onSpot(land.spot);
  };

  private readonly handleHover = (point: Point | undefined) => {
    const { stage } = this;
    if (!stage) return;
    const dot = point && this.dotAt(stage, point);
    if (stage.overlay.setHovered(point)) this.redraw();
    const name = dot?.name ?? stage.overlay.hoveredName();
    const grip = this.gripAt(point)?.grip;
    if (grip !== this.hoveredGrip) {
      this.hoveredGrip = grip;
      this.redraw();
    }
    stage.host.classList.toggle('is-over-marker', name !== undefined || grip !== undefined);
    if (name === undefined) stage.host.removeAttribute('title');
    else stage.host.title = name;
  };

  /** What a press at a point does with the open object, or with a dot, which needs no choosing first. */
  private gripAt(point: Point | undefined): { grip: Grip; object: WorkshopObject } | undefined {
    const { stage, content } = this;
    if (!stage || !point || !content || content.wantsSpot) return undefined;
    const screen = this.screen(stage);
    const { place } = projection(stage.controls.current(), screen);
    const [held, selected] = [this.heldNow(), this.selected()];
    const isMarker =
      selected !== undefined && stage.overlay.markerAt(point)?.marker.id === selected.id;
    // The arrow for the height goes through the badge, by which a marker is moved.
    if (held && selected && isMarker) return { grip: 'move', object: selected };
    const grip = held && handleAt(handlesOf(held, place, focalLength(screen)), point);
    if (grip && selected) return { grip, object: selected };
    const dot = this.dotAt(stage, point);
    if (dot) return { grip: 'move', object: dot };
    if (!held || !selected) return undefined;
    const isShape =
      firstHit(this.held, this.ray(stage, point), {
        isLeftOut: () => false,
        areWallsLow: content.areWallsLow,
      }) !== undefined;
    return isShape ? { grip: 'move', object: selected } : undefined;
  }

  private pointOf({ clientX, clientY }: MouseEvent, { host }: Stage): Point {
    const { left, top } = host.getBoundingClientRect();
    return { x: clientX - left, y: clientY - top };
  }

  /** The spot under a point, on the level that an object is at. */
  private levelAt(stage: Stage, point: Point, height: number) {
    return levelUnder(stage.controls.current(), this.screen(stage), point, height);
  }

  /** The point of the open shape under the pointer. Undefined for a badge or dot. */
  private grabbedAt(stage: Stage, point: Point): Position3 | undefined {
    const { from, direction } = this.ray(stage, point);
    const hit = firstHit(
      this.held,
      { from, direction },
      { isLeftOut: () => false, areWallsLow: this.content?.areWallsLow ?? false },
    );
    return (
      hit && {
        x: from.x + direction.x * hit.distance,
        y: from.y + direction.y * hit.distance,
        z: from.z + direction.z * hit.distance,
      }
    );
  }

  private readonly handleDown = (event: PointerEvent) => {
    const { stage } = this;
    if (!stage || this.drag || event.button !== 0 || event.ctrlKey || event.shiftKey) return;
    const start = this.pointOf(event, stage);
    const taken = this.gripAt(start);
    if (!taken) return;
    event.stopImmediatePropagation();
    stage.host.setPointerCapture(event.pointerId);
    const { placement } = taken.object;
    const spot = this.spotOf(placement);
    const under = this.levelAt(stage, start, spot.y) ?? spot;
    const grabbed = this.grabbedAt(stage, start) ?? under;
    this.drag = {
      ...taken,
      pointerId: event.pointerId,
      start,
      held: { x: grabbed.x - spot.x, y: grabbed.y - spot.y, z: grabbed.z - spot.z },
      middle: this.heldNow()?.middle ?? spot,
      angle: Math.atan2(under.z - spot.z, under.x - spot.x),
      hasMoved: false,
      placement,
    };
  };

  private readonly handleMove = (event: PointerEvent) => {
    const { stage, drag } = this;
    if (!stage || !drag || event.pointerId !== drag.pointerId) return;
    event.stopImmediatePropagation();
    const point = this.pointOf(event, stage);
    if (
      !drag.hasMoved &&
      Math.hypot(point.x - drag.start.x, point.y - drag.start.y) < PRESS_SLACK
    ) {
      return;
    }
    drag.hasMoved = true;
    drag.placement = this.draggedTo(stage, drag, point, event.shiftKey) ?? drag.placement;
    this.drawHeld();
    if (drag.object.layer === EditLayer.Markers) this.drawMarkers();
    this.handlers.onDrag({ id: drag.object.id, placement: drag.placement });
    this.redraw();
  };

  private draggedTo(
    stage: Stage,
    { grip, object: { placement, layer }, start, held, middle, angle }: Drag,
    point: Point,
    isShifted: boolean,
  ): Placement | undefined {
    const { land } = this.place;
    const { content } = this;
    const steps = content && content.isSnapping !== isShifted ? content.steps : undefined;
    const spot = this.spotOf(placement);
    if (grip === Axis.X || grip === Axis.Y || grip === Axis.Z) {
      const [was, now] = [start, point].map((at) => metresAlong(this.ray(stage, at), middle, grip));
      if (was === undefined || now === undefined) return undefined;
      return this.movedAlong(placement, grip, now - was, steps);
    }
    if (grip === 'turn') {
      const under = this.levelAt(stage, point, spot.y);
      if (!under) return undefined;
      const now = Math.atan2(under.z - spot.z, under.x - spot.x);
      const turn = (placement.turn ?? 0) + ((now - angle) * 180) / Math.PI;
      return { ...placement, turn: steps ? snapTo(turn, steps.degrees) : turn };
    }
    const { from, direction } = this.ray(stage, point);
    const to = carriedTo(
      land,
      from,
      direction,
      { held, lift: spot.y - onLand(land, placement).y },
      4 * Math.max(land.width, land.depth),
    );
    // The points of a line go where they are wanted: a grid would make corners.
    if (to && steps && layer) {
      return this.onGround(placement, {
        x: snapTo(to.x, steps.metres) / land.metresPerPixel,
        y: snapTo(to.z, steps.metres) / land.metresPerPixel,
      });
    }
    return (
      to && {
        ...placement,
        x: to.x / land.metresPerPixel,
        y: to.z / land.metresPerPixel,
        ...(placement.height !== undefined && { height: to.y }),
      }
    );
  }

  /** The placement so many metres further along one axis. Its other two coordinates stay as they are. */
  private movedAlong(
    placement: Placement,
    axis: Axis,
    metres: number,
    steps: SnapSteps | undefined,
  ): Placement {
    const { metresPerPixel } = this.place.land;
    // The height snaps from where it was: the ground is not on a grid.
    if (axis === Axis.Z) {
      const by = steps ? snapTo(metres, steps.metres) : metres;
      return { ...placement, height: this.spotOf(placement).y + by };
    }
    const to = placement[axis] * metresPerPixel + metres;
    return { ...placement, [axis]: (steps ? snapTo(to, steps.metres) : to) / metresPerPixel };
  }

  /** The placement at another spot, as high over the ground as before. */
  onGround(placement: Placement, to: Point): Placement {
    const { land } = this.place;
    const { height } = placement;
    if (height === undefined) return { ...placement, ...to };
    const climbed = onLand(land, to).y - onLand(land, placement).y;
    return { ...placement, ...to, height: height + climbed };
  }

  private readonly handleUp = (event: PointerEvent) => {
    const { stage, drag } = this;
    if (!stage || !drag || event.pointerId !== drag.pointerId) return;
    event.stopImmediatePropagation();
    const { hasMoved, object, placement, grip } = drag;
    this.endDrag();
    if (hasMoved) this.handlers.onPlace(object.id, placement);
    // A press on a handle that did not move is not meant for what lies behind it.
    else if (grip === 'move') this.handleClick(this.pointOf(event, stage));
  };

  private readonly handleCancel = (event: PointerEvent) => {
    if (event.pointerId === this.drag?.pointerId) this.endDrag();
  };

  private endDrag() {
    const { drag } = this;
    if (!drag) return;
    this.drag = undefined;
    this.handlers.onDrag(undefined);
    if (!drag.hasMoved) return;
    this.drawHeld();
    this.drawMarkers();
    this.redraw();
  }
}
