import type { Connection } from '../data/schema';

/** An exit of a region, with every region that it leads to. */
export interface RegionExit {
  /** Id of its marker. */
  id: string;
  name: string;
  leadsTo: readonly Connection[];
}

/** The names of the regions that exits lead to. Each name once. */
export const namesBehind = (exits: readonly { leadsTo?: readonly Connection[] | undefined }[]) => [
  ...new Set(exits.flatMap(({ leadsTo = [] }) => leadsTo.map(({ name }) => name))),
];

/**
 * The exit of the other region that the player comes out of: one that leads back to where they came from, by the
 * same way if there are several. Undefined when none does.
 */
export function arrivalExit(
  fromRegionId: string,
  { through }: Pick<Connection, 'through'>,
  exits: readonly RegionExit[],
): RegionExit | undefined {
  const wayBack = through.toReversed().join('/');
  const back = exits.flatMap((exit) =>
    exit.leadsTo
      .filter(({ region }) => region === fromRegionId)
      .map((connection) => ({ exit, isSameWay: connection.through.join('/') === wayBack })),
  );
  return (back.find(({ isSameWay }) => isSameWay) ?? back[0])?.exit;
}
