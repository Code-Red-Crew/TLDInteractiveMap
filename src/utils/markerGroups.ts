import { GROUP_ICONS } from '../constants/groupIcons';
import {
  FAR_GROUP_REACH,
  FAR_ZOOM,
  GROUP_REACH,
  NEIGHBOURS,
  UNGROUPED_ZOOM,
} from '../constants/markerGroups';
import { TYPE_GROUPS } from '../constants/markers';
import type { DrawnMarker } from '../types/drawnMarker';
import type { Point, Size } from '../types/geometry';
import { text } from '../text_resources';

/** Climbs belong to their ropes, and players look for the open marker and their own by themselves. */
const standsAlone = ({ marker, look }: DrawnMarker) =>
  marker.climb !== undefined || look.isOwn || look.isSelected;

/** What is one group: markers of one type, or far away of one group of the legend, that are drawn equally clear. */
const kindOf = ({ marker, look, isFound, isFaded }: DrawnMarker, isFar: boolean) =>
  [isFar ? TYPE_GROUPS[marker.type] : marker.type, isFound, isFaded, look.isEmpty].join('|');

function groupOf(members: readonly [DrawnMarker, ...DrawnMarker[]]): DrawnMarker {
  const [first] = members;
  if (members.length === 1) return first;
  const { type } = first.marker;
  const isOneType = members.every(({ marker }) => marker.type === type);
  const group = TYPE_GROUPS[type];
  const middle = (axis: keyof Point) =>
    members.reduce((sum, { spot }) => sum + spot[axis], 0) / members.length;
  return {
    ...first,
    name: text.map.markerGroup(isOneType ? text.types[type] : text.groups[group], members.length),
    spot: { x: middle('x'), y: middle('y') },
    look: {
      ...first.look,
      icon: isOneType ? first.look.icon : GROUP_ICONS[group],
      mayBeMissing: members.every(({ look }) => look.mayBeMissing),
      hasRandomLoot: members.every(({ look }) => look.hasRandomLoot),
      count: members.length,
    },
    members,
  };
}

/**
 * The badges with those of one kind that would lie over each other as one, at a zoom level. The order stays: a
 * group is where the last of its markers was.
 */
export function groupedMarkers(
  drawn: readonly DrawnMarker[],
  zoom: number,
): readonly DrawnMarker[] {
  if (zoom >= UNGROUPED_ZOOM) return drawn;
  const scale = 2 ** zoom;
  const isFar = zoom < FAR_ZOOM;
  const groups = new Set<[DrawnMarker, ...DrawnMarker[]]>();
  // Groups by the square they start in, so that each marker is only compared with those near it.
  const squares = new Map<string, [DrawnMarker, ...DrawnMarker[]][]>();

  for (const marker of drawn) {
    if (standsAlone(marker)) {
      groups.add([marker]);
      continue;
    }
    const reach = (marker.look.size * (isFar ? FAR_GROUP_REACH : GROUP_REACH)) / scale;
    const { x, y } = marker.spot;
    const [column, row] = [Math.floor(x / reach), Math.floor(y / reach)];
    const kind = kindOf(marker, isFar);
    const keyAt = (across: number, down: number) => `${kind}|${column + across}|${row + down}`;
    let near: [DrawnMarker, ...DrawnMarker[]] | undefined;
    for (const [across, down] of NEIGHBOURS) {
      near = squares
        .get(keyAt(across, down))
        ?.find(([{ spot }]) => Math.hypot(spot.x - x, spot.y - y) <= reach);
      if (near) break;
    }
    if (near) {
      near.push(marker);
      groups.delete(near);
      groups.add(near);
      continue;
    }
    const group: [DrawnMarker, ...DrawnMarker[]] = [marker];
    groups.add(group);
    squares.set(keyAt(0, 0), [...(squares.get(keyAt(0, 0)) ?? []), group]);
  }
  return [...groups].map(groupOf);
}

/** The zoom level at which the markers of a group fill a good part of the frame, or no longer are a group. */
export function zoomToSplit(
  members: readonly DrawnMarker[],
  { width, height }: Size,
  zoom: number,
): number {
  const extent = (axis: keyof Point) => {
    const values = members.map(({ spot }) => spot[axis]);
    return Math.max(...values) - Math.min(...values);
  };
  const spread = Math.max(extent('x'), extent('y'), Number.EPSILON);
  const filling = Math.log2(Math.min(width, height) / 2 / spread);
  return Math.min(Math.max(filling, zoom + 1), UNGROUPED_ZOOM);
}
