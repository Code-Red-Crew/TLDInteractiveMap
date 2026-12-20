import type { Progress, Route } from '../data/progress';
import { itemsOfRegion, withItem, withoutItem } from './itemsByRegion';
import { activeRun, withRunChanged } from './runs';

/** The routes of the active run and those of all runs. */
export function routesOfRegion(progress: Progress, regionId: string): Route[] {
  return itemsOfRegion(progress.sharedRoutes, activeRun(progress).routes, regionId);
}

export function isSharedRoute(progress: Progress, regionId: string, routeId: string): boolean {
  return (progress.sharedRoutes[regionId] ?? []).some(({ id }) => id === routeId);
}

/** Adds the route or replaces the one with its id, in the active run or in all runs. */
export function withRoute(
  progress: Progress,
  regionId: string,
  route: Route,
  shared: boolean,
): Progress {
  const without = withoutRoute(progress, regionId, route.id);
  return shared
    ? { ...without, sharedRoutes: withItem(without.sharedRoutes, regionId, route) }
    : withRunChanged(without, without.activeRunId, ({ routes }) => ({
        routes: withItem(routes, regionId, route),
      }));
}

export function withoutRoute(progress: Progress, regionId: string, routeId: string): Progress {
  return withRunChanged(
    { ...progress, sharedRoutes: withoutItem(progress.sharedRoutes, regionId, routeId) },
    progress.activeRunId,
    ({ routes }) => ({ routes: withoutItem(routes, regionId, routeId) }),
  );
}
