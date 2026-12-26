import {
  DomUtil,
  LatLngBounds,
  Point,
  type LatLng,
  type LatLngExpression,
  type Map as LeafletMap,
} from 'leaflet';
import {
  POINTER_REST_PIXELS,
  ZOOM_END_TIME,
  ZOOM_GLIDE_TIME,
  ZOOM_IDLE_TIME,
  ZOOM_PER_WHEEL_PIXEL,
} from '../../constants/map';
import { centerWithSpotAt, glide, settledZoom, wheelPixels } from '../../utils/smoothZoom';

/** The spot of the map that a zoom goes towards or away from, and its place in the view. */
interface Anchor {
  spot: LatLng;
  place: Point;
}

/**
 * Zooms by gliding towards a target a little each frame, for the wheel, the buttons and the keyboard.
 *
 * Leaflet plays each zoom step as a fixed animation of a quarter of a second. Until it ends, Leaflet drops
 * further zooming, does not notice that the map is grabbed, and lets a map that is being dragged slip away
 * from the pointer. Here the map can be grabbed, dragged and zoomed further at any moment.
 *
 * Returns a function that gives the map Leaflet's own zoom back.
 */
export function glideZoom(map: LeafletMap): () => void {
  const container = map.getContainer();
  let frame = 0;
  let target = 0;
  let isZoomingIn = false;
  let anchor: Anchor | undefined;
  let lastTime = 0;
  let lastInput = 0;
  let lastPanePosition = new Point(0, 0);
  /** The player holds the map. */
  let isHeld = false;
  let endedWhileHeld = false;

  const panePosition = () => DomUtil.getPosition(map.getPane('mapPane') ?? container);
  const limited = (zoom: number) => Math.min(map.getMaxZoom(), Math.max(map.getMinZoom(), zoom));

  const settled = (zoom: number) =>
    settledZoom(zoom, isZoomingIn, {
      step: map.options.zoomSnap ?? 1,
      min: map.getMinZoom(),
      max: map.getMaxZoom(),
    });

  const anchorAt = (place: Point) => {
    lastPanePosition = panePosition();
    anchor = { spot: map.containerPointToLatLng(place), place };
  };

  const show = (zoom: number) => {
    if (!anchor) return;
    // Dragging moves the pane, and the anchor with it.
    const position = panePosition();
    anchor.place = anchor.place.add(position).subtract(lastPanePosition);
    lastPanePosition = position;

    const { x: width, y: height } = map.getSize();
    const middle = centerWithSpotAt(map.project(anchor.spot, zoom), anchor.place, {
      width,
      height,
    });
    const center = map.unproject([middle.x, middle.y], zoom);
    const limits = map.options.maxBounds;
    const bounds = limits instanceof LatLngBounds ? limits : limits && new LatLngBounds(limits);
    // A map that is held may leave its limits for a moment; it returns when it is let go.
    const isFree = isHeld || !bounds;
    map._move(isFree ? center : map._limitCenter(center, zoom, bounds), zoom);
  };

  const finish = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!anchor) return;
    anchor = undefined;
    container.classList.remove('is-gliding');
    map.fire('zoomend');
    // Until the player lets go, the move goes on and only the layers have to know about the new zoom.
    endedWhileHeld = isHeld;
    map.fire(isHeld ? 'viewreset' : 'moveend');
  };

  const step = (time: number) => {
    const elapsed = Math.max(time - lastTime, 0);
    lastTime = time;
    // Stop at a whole step, where the map image is sharpest, once the player has stopped.
    if (time - lastInput > ZOOM_IDLE_TIME) {
      target = settled(target);
    }
    const zoom = glide(map.getZoom(), target, elapsed, ZOOM_GLIDE_TIME);
    const isThere = Math.abs(zoom - target) < 0.002;
    show(isThere ? target : zoom);
    if (isThere && time - lastInput > ZOOM_END_TIME) finish();
    else frame = requestAnimationFrame(step);
  };

  const zoomBy = (change: number, place: Point) => {
    const from = anchor ? target : map.getZoom();
    const next = limited(from + change);
    if (!anchor) {
      if (next === map.getZoom()) return;
      map.fire('zoomstart').fire('movestart');
      container.classList.add('is-gliding');
      lastTime = performance.now();
      frame = requestAnimationFrame(step);
    }
    target = next;
    isZoomingIn = change > 0;
    lastInput = performance.now();
    // With the pointer still, the zoom goes on towards the same spot. The limits of the map may hold that spot
    // away from the pointer for a moment, and what lies there instead is not what the player points at.
    if (!anchor || anchor.place.distanceTo(place) > POINTER_REST_PIXELS) anchorAt(place);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      target = settled(target);
      show(target);
    }
  };

  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    const change = -wheelPixels(event) * ZOOM_PER_WHEEL_PIXEL;
    zoomBy(change, map.mouseEventToContainerPoint(event));
  };
  // The spot that the player grabs while the map still glides stays under the pointer.
  const onPress = (event: MouseEvent) => {
    isHeld = true;
    // Leaflet moves the map back inside its limits after every move, also out of the player's hand.
    map._enforcingBounds = true;
    if (anchor) anchorAt(map.mouseEventToContainerPoint(event));
  };
  const onRelease = () => {
    if (!isHeld) return;
    isHeld = false;
    map._enforcingBounds = false;
    // After a drag Leaflet ends the move itself.
    if (endedWhileHeld && !map.dragging.moving()) map.fire('moveend');
    endedWhileHeld = false;
  };
  // A pinch moves the map by itself.
  const onTouch = (event: TouchEvent) => {
    if (event.touches.length > 1) finish();
  };
  // A zoom of Leaflet's own, such as to a group of markers. It also sends this for ours, before there is an anchor.
  map.on('zoomstart', finish);
  container.addEventListener('wheel', onWheel, { passive: false });
  container.addEventListener('pointerdown', onPress, true);
  // Also outside the map, and before Leaflet hears of it.
  window.addEventListener('pointerup', onRelease, true);
  window.addEventListener('pointercancel', onRelease, true);
  container.addEventListener('touchstart', onTouch, { capture: true, passive: true });

  // Leaflet's buttons, keys and double click zoom with these.
  map.setZoom = (zoom: number) => {
    zoomBy(zoom - map.getZoom(), map.getSize().divideBy(2));
    return map;
  };
  map.setZoomAround = (position: Point | LatLngExpression, zoom: number) => {
    const place = position instanceof Point ? position : map.latLngToContainerPoint(position);
    zoomBy(zoom - map.getZoom(), place);
    return map;
  };

  return () => {
    onRelease();
    finish();
    map.off('zoomstart', finish);
    window.removeEventListener('pointerup', onRelease, true);
    window.removeEventListener('pointercancel', onRelease, true);
    container.removeEventListener('wheel', onWheel);
    container.removeEventListener('pointerdown', onPress, true);
    container.removeEventListener('touchstart', onTouch, { capture: true });
    // Uncovers Leaflet's own methods.
    Reflect.deleteProperty(map, 'setZoom');
    Reflect.deleteProperty(map, 'setZoomAround');
  };
}
