import type { Size } from '../types/geometry';
import type { PageView } from '../types/pageView';
import type { Land, OrbitView } from '../types/space';
import { groundAt } from './land';
import { focalLength } from './orbitView';

type Look = () => PageView | undefined;

let looks: readonly Look[] = [];

/** Lets others ask where a map looks, until the returned function is called. */
export function sharePageView(look: Look): () => void {
  looks = [...looks, look];
  return () => {
    looks = looks.filter((one) => one !== look);
  };
}

/** Where the open map looks: the last one that came. */
export const pageView = (): PageView | undefined => looks.at(-1)?.();

/** The same spot, size and direction over a land of the same place. Undefined when it looks at a spot beside it. */
export function viewOver(page: PageView, land: Land, screen: Size): OrbitView | undefined {
  if ('orbit' in page) {
    const { x, z } = page.orbit.target;
    const isOver = x >= 0 && z >= 0 && x <= land.width && z <= land.depth;
    return isOver ? page.orbit : undefined;
  }
  const { middle, zoom, rotation } = page;
  const [x, z] = [middle.x * land.metresPerPixel, middle.y * land.metresPerPixel];
  return {
    target: { x, y: groundAt(land, x, z), z },
    distance: (focalLength(screen) * land.metresPerPixel) / 2 ** zoom,
    bearing: -rotation,
    // From the side: straight from above, nothing could be lifted by its arrow.
    tilt: land.scale.startTilt,
  };
}
