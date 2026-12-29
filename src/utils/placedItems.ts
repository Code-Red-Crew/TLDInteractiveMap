import type { Edit, MarkerChange } from '../data/editsSchema';
import { EditKind } from '../enums/EditKind';
import type { EditLayer } from '../enums/EditLayer';
import type { EditItem, ItemMakers, MapParts, PlacedItem } from '../types/editItem';
import { withMarkerChange } from './markerChanges';
import { isTrailEdit } from './trails';

export const itemId = (layer: EditLayer, key: string) => `${layer}/${key}`;

/** The items where the edits put them. Those that were removed are left out; copies and new markers come last. */
export function placedItems(
  items: readonly EditItem[],
  edits: readonly Edit[],
  make: ItemMakers,
): PlacedItem[] {
  /** The item with the data that an edit gives it, if it is a marker. */
  const changed = (item: EditItem, change: MarkerChange | undefined) =>
    item.marker && change ? make.marker(withMarkerChange(item.marker, change)) : item;
  const byId = new Map(items.map((item) => [itemId(item.layer, item.key), item]));
  const editOf = new Map(edits.map((edit) => [itemId(edit.layer, edit.item), edit]));

  const exported = items.flatMap((item): PlacedItem[] => {
    const id = itemId(item.layer, item.key);
    const edit = editOf.get(id);
    if (edit?.kind === EditKind.Removed) return [];
    if (edit?.kind !== EditKind.Changed) {
      return [{ id, item, key: item.key, placement: item.placement, isEdited: false }];
    }
    return [
      { id, item: changed(item, edit.change), key: item.key, placement: edit.to, isEdited: true },
    ];
  });
  const added = edits.flatMap((edit): PlacedItem[] => {
    const id = itemId(edit.layer, edit.item);
    if (edit.kind === EditKind.NewMarker) {
      const item = make.marker(edit.marker);
      return [{ id, item, key: edit.item, placement: edit.to, isEdited: true }];
    }
    if (edit.kind === EditKind.NewShape) {
      const item = make.shape(edit.item, edit.shape, edit.name);
      return [{ id, item, key: edit.item, placement: edit.to, isEdited: true }];
    }
    if (edit.kind !== EditKind.Copied) return [];
    const item = byId.get(itemId(edit.layer, edit.copyOf));
    if (!item) return [];
    const copy = changed(item, edit.change);
    return [{ id, item: copy, key: edit.item, placement: edit.to, isEdited: true }];
  });
  return [...exported, ...added];
}

/** Edits of something that the files do not have any more, or that has the key of something new. */
export function staleEdits(items: readonly EditItem[], all: readonly Edit[]): Edit[] {
  const edits = all.filter((edit) => !isTrailEdit(edit));
  const ids = new Set(items.map(({ layer, key }) => itemId(layer, key)));
  return edits.filter((edit) => {
    const isKnown = ids.has(itemId(edit.layer, edit.item));
    switch (edit.kind) {
      case EditKind.Changed:
      case EditKind.Removed:
        return !isKnown;
      case EditKind.Copied:
        return isKnown || !ids.has(itemId(edit.layer, edit.copyOf));
      case EditKind.NewMarker:
      case EditKind.NewShape:
        return isKnown;
      // See `staleTrailEdits`.
      case EditKind.Line:
        return false;
    }
  });
}

/** What is in the files when the items stand where they are. */
export function partsOf(placed: readonly PlacedItem[]): MapParts {
  const all: MapParts = {
    markers: [],
    markerHeights: [],
    names: [],
    stairs: [],
    houses: [],
    burnable: [],
    caves: [],
    mouths: [],
    rails: [],
    vehicles: [],
    things: [],
    walls: [],
    trees: [],
    loot: [],
    ropes: [],
  };
  for (const { item, placement, key } of placed) {
    const parts = item.at(placement, key);
    all.markers.push(...(parts.markers ?? []));
    all.markerHeights.push(...(parts.markerHeights ?? []));
    all.names.push(...(parts.names ?? []));
    all.stairs.push(...(parts.stairs ?? []));
    all.houses.push(...(parts.houses ?? []));
    all.burnable.push(...(parts.burnable ?? []));
    all.caves.push(...(parts.caves ?? []));
    all.mouths.push(...(parts.mouths ?? []));
    all.rails.push(...(parts.rails ?? []));
    all.vehicles.push(...(parts.vehicles ?? []));
    all.things.push(...(parts.things ?? []));
    all.walls.push(...(parts.walls ?? []));
    all.trees.push(...(parts.trees ?? []));
    all.loot.push(...(parts.loot ?? []));
    all.ropes.push(...(parts.ropes ?? []));
  }
  return all;
}
