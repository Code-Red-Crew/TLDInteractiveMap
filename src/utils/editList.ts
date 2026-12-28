import { WHOLE_PIXEL_LAYERS } from '../constants/workshop';
import type { Edit, Placement } from '../data/editsSchema';
import type { Marker } from '../data/schema';
import { EditKind } from '../enums/EditKind';
import { EditLayer } from '../enums/EditLayer';
import type { PlacedItem } from '../types/editItem';
import type { Point, Size } from '../types/geometry';
import { wholePoint } from './linePoints';
import { changeBetween } from './markerChanges';

const rounded = (value: number, decimals: number) => {
  const steps = 10 ** decimals;
  return Math.round(value * steps) / steps;
};

/** A placement as it is written down: on the map, and without digits that say nothing. */
export function tidyPlacement(
  { x, y, height, turn, scale }: Placement,
  layer: EditLayer,
  { width, height: depth }: Size,
): Placement {
  const decimals = WHOLE_PIXEL_LAYERS.has(layer) ? 0 : 2;
  const within = (value: number, most: number) =>
    rounded(Math.min(Math.max(value, 0), most), decimals);
  return {
    x: within(x, width),
    y: within(y, depth),
    ...(height !== undefined && { height: rounded(height, 2) }),
    ...(turn !== undefined && { turn: rounded(((turn % 360) + 360) % 360, 1) % 360 }),
    ...(scale !== undefined && { scale: Math.max(rounded(scale, 2), 0.01) }),
  };
}

type LineEdit = Extract<Edit, { kind: EditKind.Line }>;

/** Which edit is about a thing of a floor, or of a region. */
type Target = Pick<Edit, 'layer' | 'item' | 'floor'>;

const isAbout =
  ({ layer, item, floor }: Target) =>
  (edit: Edit) =>
    edit.layer === layer && edit.item === item && edit.floor === floor;

const targetOf = ({ item, key }: PlacedItem, floor: string | undefined): Target => ({
  layer: item.layer,
  item: key,
  ...(floor !== undefined && { floor }),
});

/** Without this one: what was exported is as it was again, and what was new is gone. */
export const withoutEdit = (edits: readonly Edit[], target: Target): Edit[] =>
  edits.filter((edit) => !isAbout(target)(edit));

const withEdit = (edits: readonly Edit[], edit: Edit): Edit[] =>
  edits.some(isAbout(edit))
    ? edits.map((one) => (isAbout(edit)(one) ? edit : one))
    : [...edits, edit];

export function withPlacement(
  edits: readonly Edit[],
  placed: PlacedItem,
  to: Placement,
  floor?: string,
): Edit[] {
  const target = targetOf(placed, floor);
  const before = edits.find(isAbout(target));
  // It stays a copy or a new marker, and keeps its other data.
  const hasPlace = before !== undefined && 'to' in before;
  return withEdit(edits, hasPlace ? { ...before, to } : { kind: EditKind.Changed, ...target, to });
}

/** Gives a marker other data. `exported` is the one that it is, or is a copy of. Undefined for a new one. */
export function withMarkerData(
  edits: readonly Edit[],
  placed: PlacedItem,
  marker: Marker,
  exported: Marker | undefined,
  floor?: string,
): Edit[] {
  const target = targetOf(placed, floor);
  const before = edits.find(isAbout(target));
  if (before?.kind === EditKind.NewMarker) return withEdit(edits, { ...before, marker });
  if (!exported) return [...edits];
  const change = changeBetween(exported, marker);
  const place =
    before?.kind === EditKind.Copied || before?.kind === EditKind.Changed
      ? before
      : ({ kind: EditKind.Changed, ...target, to: placed.placement } as const);
  return withEdit(edits, { ...place, change });
}

export function withRemoved(edits: readonly Edit[], placed: PlacedItem, floor?: string): Edit[] {
  const target = targetOf(placed, floor);
  // A copy was never exported, so nothing has to say that it is gone.
  const isExported = placed.key === placed.item.key && !isNew(edits, target);
  const without = withoutEdit(edits, target);
  return isExported ? [...without, { kind: EditKind.Removed, ...target }] : without;
}

/** Whether it is there only by its edit. */
function isNew(edits: readonly Edit[], target: Target): boolean {
  const kind = edits.find(isAbout(target))?.kind;
  return kind === EditKind.NewMarker || kind === EditKind.NewShape;
}

/** Gives a trail another course or look, or adds one with a new key. */
export function withTrail(
  edits: readonly Edit[],
  {
    item,
    look,
    points,
    isNew,
  }: Pick<LineEdit, 'item' | 'look' | 'isNew'> & { points: readonly Point[] },
): Edit[] {
  const target = { layer: EditLayer.Trails, item } as const;
  return withEdit(edits, {
    kind: EditKind.Line,
    ...target,
    look,
    points: points.map(wholePoint),
    ...(isNew && { isNew }),
  });
}

/** Leaves these parts of a trail. The first one stays the trail that it was, the second one becomes a new one. */
export function withTrailCut(
  edits: readonly Edit[],
  trail: Pick<LineEdit, 'item' | 'look' | 'isNew'>,
  [first, second]: readonly (readonly Point[])[],
  newItem: string,
): Edit[] {
  if (!first) return withoutTrail(edits, trail.item, trail.isNew ?? false);
  const shorter = withTrail(edits, { ...trail, points: first });
  if (!second) return shorter;
  return withTrail(shorter, { look: trail.look, item: newItem, points: second, isNew: true });
}

/** Takes a trail off the map. One that was never exported is only forgotten. */
export function withoutTrail(edits: readonly Edit[], item: string, isNew: boolean): Edit[] {
  const target = { layer: EditLayer.Trails, item } as const;
  const without = withoutEdit(edits, target);
  return isNew ? without : [...without, { kind: EditKind.Removed, ...target }];
}

/** The first of `<name>-2`, `<name>-3` and so on that is free. `first` is the number that it begins with. */
export function freeKey(name: string, used: ReadonlySet<string>, first = 2): string {
  let number = first;
  while (used.has(`${name}-${number}`)) number++;
  return `${name}-${number}`;
}

/** Adds another one like it, with the key `item`. */
export function withCopy(
  edits: readonly Edit[],
  { item: source, key }: PlacedItem,
  item: string,
  to: Placement,
  floor?: string,
): Edit[] {
  const target: Target = { layer: source.layer, item, ...(floor !== undefined && { floor }) };
  const original = edits.find(isAbout({ ...target, item: key }));
  // What a new one is stands in its edit only.
  if (original?.kind === EditKind.NewMarker) {
    return [...edits, { ...original, item, marker: { ...original.marker, id: item }, to }];
  }
  if (original?.kind === EditKind.NewShape) return [...edits, { ...original, item, to }];
  const change = original && 'change' in original ? original.change : undefined;
  return [
    ...edits,
    { kind: EditKind.Copied, ...target, copyOf: source.key, to, ...(change && { change }) },
  ];
}
