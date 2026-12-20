import type { Progress } from '../data/progress';
import type { Share } from '../data/share';
import { createId } from './createId';
import { ownAreas, ownRoutes } from './drawings';
import { createOwnMarkerId, ownMarkers } from './ownMarkers';

/** Adds everything in a share, to the active run or to all runs. Nothing is replaced. */
export function withShare(
  progress: Progress,
  { regionId, markers, routes, areas }: Share,
  inAllRuns: boolean,
): Progress {
  let result = progress;
  for (const marker of markers) {
    const added = { ...marker, id: createOwnMarkerId() };
    result = ownMarkers.save(result, regionId, added, inAllRuns);
  }
  for (const route of routes) {
    result = ownRoutes.save(result, regionId, { ...route, id: createId() }, inAllRuns);
  }
  for (const area of areas) {
    result = ownAreas.save(result, regionId, { ...area, id: createId() }, inAllRuns);
  }
  return result;
}
