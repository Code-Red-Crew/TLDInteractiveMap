import { Point, type Map as LeafletMap } from 'leaflet';
import { pointInTurnedBox, rotatePoint } from '../../utils/rotation';

/**
 * Leaflet measures the pointer and its own moves as if the map were not turned. This turns them by
 * `rotation` degrees, so clicks land on the right spot and drags and arrow keys move the map the way the
 * player points. Returns a function that undoes the drag and arrow-key changes; the pointer stays measured
 * this way, which is the same as Leaflet's own measure with north up.
 */
export function turnMapInput(map: LeafletMap, rotation: number): () => void {
  const container = map.getContainer();
  map.mouseEventToContainerPoint = ({ clientX, clientY }) => {
    const box = container.getBoundingClientRect();
    const { x, y } = pointInTurnedBox(
      { x: clientX, y: clientY },
      { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      { width: container.clientWidth, height: container.clientHeight },
      rotation,
    );
    return new Point(x, y);
  };

  const keys = map.keyboard._panKeys;
  const northKeys = { ...keys };
  if (keys) {
    for (const [key, [x, y]] of Object.entries(northKeys)) {
      const turned = rotatePoint({ x, y }, -rotation);
      keys[key] = [turned.x, turned.y];
    }
  }

  const draggable = map.dragging._draggable;
  // Leaflet has divided the move by the container's on-screen scale; undo that, then turn it.
  const turnDrag = () => {
    if (!draggable) return;
    const { _startPos: start, _newPos: next, _parentScale: scale } = draggable;
    const moved = { x: (next.x - start.x) * scale.x, y: (next.y - start.y) * scale.y };
    const turned = rotatePoint(moved, -rotation);
    draggable._newPos = start.add([turned.x, turned.y]);
  };
  draggable?.on('predrag', turnDrag);

  return () => {
    draggable?.off('predrag', turnDrag);
    if (keys) Object.assign(keys, northKeys);
  };
}
