import { PASSAGE_ENTRANCE_TYPES } from '../constants/passages';
import type { Marker } from '../data/schema';

type Entrance = Pick<Marker, 'id' | 'type' | 'interior' | 'x' | 'y'>;

/** Two entrances of the same cave or mine. */
export type Passage<T extends Entrance = Entrance> = readonly [T, T];

/**
 * Lines from an entrance of a cave or mine to its others, so that all of them hang together. Each next one is joined to
 * the nearest that already is, which keeps the lines short.
 */
export function passagesFrom<T extends Entrance>(entrance: T, markers: readonly T[]): Passage<T>[] {
  if (!isEntrance(entrance)) return [];
  const others = markers.filter(
    (marker) =>
      isEntrance(marker) && marker.interior === entrance.interior && marker.id !== entrance.id,
  );
  return shortestLinks([entrance, ...others]);
}

const isEntrance = ({ type, interior }: Entrance) =>
  interior !== undefined && PASSAGE_ENTRANCE_TYPES.has(type);

function shortestLinks<T extends Entrance>(entrances: readonly T[]): Passage<T>[] {
  const links: Passage<T>[] = [];
  let joined = entrances.slice(0, 1);
  let waiting = entrances.slice(1);
  while (waiting.length > 0) {
    const [nearest] = joined
      .flatMap((from) => waiting.map((to): Passage<T> => [from, to]))
      .sort((a, b) => lengthOf(a) - lengthOf(b));
    if (!nearest) break;
    links.push(nearest);
    joined = [...joined, nearest[1]];
    waiting = waiting.filter((entrance) => entrance !== nearest[1]);
  }
  return links;
}

function lengthOf([from, to]: Passage): number {
  return Math.hypot(from.x - to.x, from.y - to.y);
}
