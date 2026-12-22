import type { Map as LeafletMap } from 'leaflet';

/**
 * Makes the map large enough for every angle until its turn on the screen ends, or its corners would show on
 * the way. Call it just before the turn starts. Returns a function that stops waiting, for when another follows.
 */
export function coverTurn(map: LeafletMap): () => void {
  const container = map.getContainer();
  container.classList.add('is-turning');
  // The larger size is not a move of the player's, so it must not bring the map back inside its limits.
  map._enforcingBounds = true;

  let isCurrent = true;
  // The turn starts with the next frame.
  const frame = requestAnimationFrame(() => {
    const turns = container.getAnimations().map(({ finished }) => finished);
    void Promise.allSettled(turns).then(() => {
      if (!isCurrent) return;
      map._enforcingBounds = false;
      container.classList.remove('is-turning');
    });
  });
  return () => {
    isCurrent = false;
    cancelAnimationFrame(frame);
  };
}
