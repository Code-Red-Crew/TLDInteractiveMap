import {
  CAMERA_LIMITS,
  EDGE_STEPS,
  FIELD_OF_VIEW,
  GLIDE_REST,
  GLIDE_TIME,
  START_DISTANCE_STEP,
  START_MARGIN,
} from '../constants/terrain';
import type { Point, Size } from '../types/geometry';
import type { Land, Matrix, OrbitView, Position3 } from '../types/space';
import { groundAt, hitLand } from './land';
import { cross, lookFrom, perspective, product } from './matrix';

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const clamp = (value: number, least: number, most: number) =>
  Math.min(Math.max(value, least), most);

const farthest = (land: Land) => Math.max(land.width, land.depth) * CAMERA_LIMITS.maxDistancePart;

/** The directions of the view: where it looks, and what is right and up on the screen. */
export function axesOf({ bearing, tilt }: Pick<OrbitView, 'bearing' | 'tilt'>) {
  const [turn, down] = [radians(bearing), radians(tilt)];
  const forward = {
    x: Math.sin(turn) * Math.cos(down),
    y: -Math.sin(down),
    z: -Math.cos(turn) * Math.cos(down),
  };
  const right = { x: Math.cos(turn), y: 0, z: Math.sin(turn) };
  return { forward, right, up: cross(right, forward) };
}

export function eyeOf(view: OrbitView): Position3 {
  const { forward } = axesOf(view);
  const { target, distance } = view;
  return {
    x: target.x - forward.x * distance,
    y: target.y - forward.y * distance,
    z: target.z - forward.z * distance,
  };
}

/** Screen pixels for a metre that is one metre away. */
export const focalLength = ({ height }: Size) => height / 2 / Math.tan(radians(FIELD_OF_VIEW / 2));

/** Whether the edge of the map does not hide the target from an eye beside the map. */
function seesOverEdge(view: OrbitView, land: Land): boolean {
  const eye = eyeOf(view);
  const { target } = view;
  for (let step = 0; step < EDGE_STEPS; step++) {
    const part = step / EDGE_STEPS;
    const x = eye.x + (target.x - eye.x) * part;
    const z = eye.z + (target.z - eye.z) * part;
    if (x < 0 || z < 0 || x > land.width || z > land.depth) continue;
    // The first spot over the map. An eye that is over it all the way has no edge before it.
    return step === 0 || eye.y + (target.y - eye.y) * part > groundAt(land, x, z);
  }
  return true;
}

/** The same view within its limits: over the map, not too near or far, and not under the land. */
export function withinLimits(view: OrbitView, land: Land): OrbitView {
  const limited: OrbitView = {
    target: {
      x: clamp(view.target.x, 0, land.width),
      y: view.target.y,
      z: clamp(view.target.z, 0, land.depth),
    },
    distance: clamp(view.distance, land.scale.minDistance, farthest(land)),
    bearing: view.bearing,
    tilt: clamp(view.tilt, CAMERA_LIMITS.minTilt, CAMERA_LIMITS.maxTilt),
  };
  while (limited.tilt < CAMERA_LIMITS.maxTilt && !seesOverEdge(limited, land)) limited.tilt += 1;
  const eye = eyeOf(limited);
  const missing = groundAt(land, eye.x, eye.z) + land.scale.clearance - eye.y;
  if (missing <= 0) return limited;
  return { ...limited, target: { ...limited.target, y: limited.target.y + missing } };
}

/** Turns positions into places on the screen, for one view. */
export function projection(view: OrbitView, screen: Size) {
  const axes = axesOf(view);
  const eye = eyeOf(view);
  const focal = focalLength(screen);
  return {
    eye,
    /** The place on the screen in pixels, and how far in front of the eye it is. Undefined for what is behind it. */
    place(position: Position3): (Point & { away: number }) | undefined {
      const x = position.x - eye.x;
      const y = position.y - eye.y;
      const z = position.z - eye.z;
      const { forward, right, up } = axes;
      const away = x * forward.x + y * forward.y + z * forward.z;
      if (away <= 0.05) return undefined;
      return {
        x: screen.width / 2 + ((x * right.x + z * right.z) * focal) / away,
        y: screen.height / 2 - ((x * up.x + y * up.y + z * up.z) * focal) / away,
        away,
      };
    },
    /** The direction from the eye through a point of the screen. */
    direction({ x, y }: Point): Position3 {
      const across = (x - screen.width / 2) / focal;
      const down = (y - screen.height / 2) / focal;
      const { forward, right, up } = axes;
      const along = {
        x: forward.x + right.x * across - up.x * down,
        y: forward.y + right.y * across - up.y * down,
        z: forward.z + right.z * across - up.z * down,
      };
      const length = Math.hypot(along.x, along.y, along.z);
      return { x: along.x / length, y: along.y / length, z: along.z / length };
    },
  };
}

/** As near as possible with all of the map in view. */
export function startView(land: Land, screen: Size): OrbitView {
  const middle = { x: land.width / 2, z: land.depth / 2 };
  const view = {
    bearing: 0,
    tilt: land.scale.startTilt,
    target: { ...middle, y: groundAt(land, middle.x, middle.z) },
  };
  const corners = [0, land.width].flatMap((x) =>
    [0, land.depth].map((z) => ({ x, y: groundAt(land, x, z), z })),
  );
  const isWhole = (distance: number) => {
    const { place } = projection({ ...view, distance }, screen);
    return corners.every((corner) => {
      const at = place(corner);
      if (!at) return false;
      const [x, y] = [at.x / screen.width, at.y / screen.height];
      return Math.max(Math.abs(x - 0.5), Math.abs(y - 0.5)) <= 0.5 - START_MARGIN;
    });
  };
  let distance = land.scale.minDistance;
  while (distance < farthest(land) && !isWhole(distance)) distance *= START_DISTANCE_STEP;
  return withinLimits({ ...view, distance }, land);
}

/** The spot of the land under a point of the screen. */
export function landUnder(
  view: OrbitView,
  land: Land,
  screen: Size,
  point: Point,
): Position3 | undefined {
  const { eye, direction } = projection(view, screen);
  return hitLand(land, eye, direction(point), 2 * farthest(land));
}

/**
 * The same picture, but turning around the land in the middle of the screen. After moving over hills the target lies
 * under or over it.
 */
export function anchored(view: OrbitView, land: Land, screen: Size): OrbitView {
  const target = landUnder(view, land, screen, { x: screen.width / 2, y: screen.height / 2 });
  if (!target) return view;
  const eye = eyeOf(view);
  const distance = Math.hypot(target.x - eye.x, target.y - eye.y, target.z - eye.z);
  // Nearer or farther than the view may be, the picture would jump.
  if (distance < land.scale.minDistance || distance > farthest(land)) return view;
  return { ...view, target, distance };
}

/** The spot at a height that is under a point of the screen. Undefined when that looks over it. */
export function levelUnder(
  view: OrbitView,
  screen: Size,
  point: Point,
  height: number,
): Position3 | undefined {
  const { eye, direction } = projection(view, screen);
  const { x, y, z } = direction(point);
  const reach = (height - eye.y) / y;
  if (!(reach > 0) || reach > 3 * view.distance) return undefined;
  return { x: eye.x + x * reach, y: height, z: eye.z + z * reach };
}

/** Moves the view so that the spot of the land that was under `from` is under `to`. */
export function dragged(
  view: OrbitView,
  screen: Size,
  from: Point,
  to: Point,
  height: number,
): OrbitView {
  const { eye, direction } = projection(view, screen);
  const onPlane = (point: Point) => {
    const { x, y, z } = direction(point);
    // Near the horizon a pixel is a long way: no farther than a few times the distance.
    const reach = Math.min((eye.y - height) / Math.max(-y, 1e-6), 3 * view.distance);
    return { x: eye.x + x * reach, z: eye.z + z * reach };
  };
  const [start, end] = [onPlane(from), onPlane(to)];
  return {
    ...view,
    target: {
      x: view.target.x + start.x - end.x,
      y: view.target.y,
      z: view.target.z + start.z - end.z,
    },
  };
}

/** `factor` times nearer. `spot` stays where it is on the screen. */
export function zoomed(view: OrbitView, land: Land, factor: number, spot = view.target): OrbitView {
  const distance = clamp(view.distance / factor, land.scale.minDistance, farthest(land));
  const part = 1 - distance / view.distance;
  const { target } = view;
  return {
    ...view,
    distance,
    target: {
      x: target.x + (spot.x - target.x) * part,
      y: target.y + (spot.y - target.y) * part,
      z: target.z + (spot.z - target.z) * part,
    },
  };
}

/** The view `milliseconds` later on its way to `goal`: fast at first, then slower. */
export function glided(view: OrbitView, goal: OrbitView, milliseconds: number): OrbitView {
  const part = 1 - Math.exp(-milliseconds / GLIDE_TIME);
  const between = (from: number, to: number) => from + (to - from) * part;
  const next = {
    target: {
      x: between(view.target.x, goal.target.x),
      y: between(view.target.y, goal.target.y),
      z: between(view.target.z, goal.target.z),
    },
    distance: between(view.distance, goal.distance),
    bearing: between(view.bearing, goal.bearing),
    tilt: between(view.tilt, goal.tilt),
  };
  const rest =
    Math.hypot(
      goal.target.x - next.target.x,
      goal.target.y - next.target.y,
      goal.target.z - next.target.z,
      goal.distance - next.distance,
    ) /
      goal.distance +
    radians(Math.abs(goal.bearing - next.bearing) + Math.abs(goal.tilt - next.tilt));
  return rest < GLIDE_REST ? goal : next;
}

/** What WebGL needs to draw a view. */
export function viewMatrix(view: OrbitView, screen: Size, land: Land): Matrix {
  const near = view.distance / 100;
  const far = view.distance + 3 * Math.max(land.width, land.depth);
  return product(
    perspective(FIELD_OF_VIEW, screen.width / screen.height, near, far),
    lookFrom(eyeOf(view), axesOf(view)),
  );
}
