import { SHAPE_COLORS as COLORS, SHAPE_SIZES as SIZES } from '../constants/terrainShapes';
import {
  addDoor,
  addRailing,
  around,
  chanceOf,
  cornersOf,
  eachSide,
  type BuildingPlan,
} from './buildingParts';
import type { ShapeFrame } from './shapeFrame';

/** Rings of eight sides on top of each other: a round tower that gets thinner. */
function addRound(
  frame: ShapeFrame,
  rings: readonly { radius: number; y: number; color: string }[],
) {
  const sides = 10;
  const at = (side: number, radius: number, y: number) => {
    const angle = (side / sides) * 2 * Math.PI;
    return frame.at(Math.cos(angle) * radius, Math.sin(angle) * radius, y);
  };
  rings.forEach((ring, index) => {
    const next = rings[index + 1];
    for (let side = 0; side < sides; side++) {
      if (next) {
        frame.mesh.quad(
          at(side, ring.radius, ring.y),
          at(side, next.radius, next.y),
          at(side + 1, next.radius, next.y),
          at(side + 1, ring.radius, ring.y),
          ring.color,
        );
      } else {
        frame.mesh.triangle(
          at(side, ring.radius, ring.y),
          frame.at(0, 0, ring.y),
          at(side + 1, ring.radius, ring.y),
          ring.color,
        );
      }
    }
  });
}

/** White with a red band, a walk around its lamp, and a pointed roof. */
export function addLighthouse(frame: ShapeFrame, plan: BuildingPlan) {
  const { low, high, length, width, door } = plan;
  const { lamp } = SIZES.lighthouse;
  const height = plan.height ? plan.height - lamp - 2.1 : SIZES.lighthouse.height;
  const radius = Math.max(Math.min(length, width) / 2, 2.2);
  const top = high + height;
  const thin = radius * 0.62;
  addRound(frame, [
    { radius: radius + 0.2, y: low - 0.4, color: COLORS.stoneDark },
    { radius: radius + 0.2, y: high + 0.8, color: COLORS.siding },
    { radius: radius * 0.86, y: high + height * 0.4, color: COLORS.mast },
    { radius: radius * 0.74, y: high + height * 0.65, color: COLORS.siding },
    { radius: thin, y: top, color: COLORS.stoneDark },
    { radius: thin + 0.9, y: top + 0.1, color: COLORS.stoneDark },
    { radius: thin + 0.9, y: top + 0.35, color: COLORS.snow },
  ]);
  addRound(frame, [
    { radius: thin * 0.7, y: top + 0.35, color: COLORS.glass },
    { radius: thin * 0.7, y: top + 0.35 + lamp, color: COLORS.mast },
    { radius: thin * 0.9, y: top + 0.4 + lamp, color: COLORS.mast },
    { radius: 0.05, y: top + lamp + 1.8, color: COLORS.mast },
  ]);
  frame.box([-0.35, 0.35], [-0.35, 0.35], [top + 0.4, top + lamp], COLORS.lamp);
  eachSide([(thin + 0.8) * 1.5, (thin + 0.8) * 1.5], (from, to) =>
    addRailing(frame, from, to, top + 0.35, COLORS.metal),
  );
  addDoor(frame, [radius * 1.5, radius * 2 + 0.2], door, high + 0.1);
}

/** What stands of one that broke off: a round wall with a ragged top. */
export function addFallenLighthouse(frame: ShapeFrame, plan: BuildingPlan) {
  const { length, width, low, high, door } = plan;
  const radius = Math.min(length, width) / 2;
  const height = plan.height ?? SIZES.lighthouse.height;
  const sides = 14;
  const at = (side: number, reach: number, y: number) => {
    const angle = (side / sides) * 2 * Math.PI;
    return frame.at(Math.cos(angle) * reach, Math.sin(angle) * reach, y);
  };
  for (let side = 0; side < sides; side++) {
    // It broke off along a slope: one side is much higher than the other.
    const part = 0.5 + 0.5 * Math.cos((side / sides) * 2 * Math.PI);
    const top = high + height * (0.55 + 0.35 * part + 0.1 * chanceOf(plan, side));
    const [outer, inner] = [radius * 0.92, radius * 0.92 - 0.45];
    const foot = [at(side, radius, low - 0.3), at(side + 1, radius, low - 0.3)] as const;
    const edge = [at(side, outer, top), at(side + 1, outer, top)] as const;
    const back = [at(side, inner, top), at(side + 1, inner, top)] as const;
    const floor = [at(side, inner, high), at(side + 1, inner, high)] as const;
    frame.mesh.quad(foot[0], edge[0], edge[1], foot[1], COLORS.siding);
    frame.mesh.quad(edge[0], back[0], back[1], edge[1], COLORS.snow);
    frame.mesh.quad(floor[1], back[1], back[0], floor[0], COLORS.stoneDark);
    for (const end of [0, 1] as const) {
      const [a, b] = end === 0 ? [back[end], edge[end]] : [edge[end], back[end]];
      frame.mesh.quad({ ...a, y: high }, a, b, { ...b, y: high }, COLORS.stone);
    }
  }
  // Its floors fell on top of each other.
  frame.prism(
    Array.from({ length: sides }, (_, side) => {
      const angle = (side / sides) * 2 * Math.PI;
      return [Math.cos(angle) * radius * 0.86, Math.sin(angle) * radius * 0.86] as const;
    }),
    [high, high + height * 0.55],
    COLORS.stoneDark,
    COLORS.snowEdge,
  );
  addDoor(frame, [radius * 1.4, radius * 2 - 0.1], door, high + 0.1);
}

/** Its size is that of the thinner side of its outline: what lies around it is part of that too. */
const radiusOf = ({ length, width }: BuildingPlan) => Math.min(length, width) / 2;

/** Round, with a pointed roof. */
export function addSilo(frame: ShapeFrame, plan: BuildingPlan) {
  const radius = Math.min(radiusOf(plan), 4);
  const dome = radius * 0.9;
  const top = plan.high + (plan.height ?? SIZES.silo.height) - dome;
  addRound(frame, [
    { radius: radius + 0.15, y: plan.low - 0.3, color: COLORS.stoneDark },
    { radius: radius + 0.15, y: plan.high + 0.6, color: COLORS.sheet },
    { radius, y: top * 0.55 + plan.high * 0.45, color: COLORS.metal },
    { radius, y: top, color: COLORS.snowEdge },
    { radius: radius * 0.8, y: top + dome * 0.6, color: COLORS.snow },
    { radius: radius * 0.45, y: top + dome * 0.92, color: COLORS.snow },
    { radius: 0.1, y: top + dome, color: COLORS.snow },
  ]);
}

/** Round and wide, with a flat roof. */
export function addTank(frame: ShapeFrame, plan: BuildingPlan) {
  const radius = radiusOf(plan);
  const top = plan.high + (plan.height ? plan.height - 0.5 : radius * SIZES.tank.perRadius);
  addRound(frame, [
    { radius, y: plan.low - 0.3, color: COLORS.rustDark },
    { radius, y: plan.high + 0.7, color: COLORS.rust },
    { radius, y: top - 0.4, color: COLORS.rustDark },
    { radius: radius + 0.12, y: top, color: COLORS.snow },
    { radius: radius * 0.3, y: top + 0.5, color: COLORS.snow },
  ]);
}

/** A round tank on four legs. */
export function addWaterTower(frame: ShapeFrame, plan: BuildingPlan) {
  const { least, most } = SIZES.waterTower;
  const radius = Math.min(Math.max(radiusOf(plan), least), most);
  const whole = plan.height ?? SIZES.waterTower.height;
  const tank = Math.min(SIZES.waterTower.tank, whole * 0.36);
  const legs = whole - tank - radius * 0.55;
  const top = plan.high + legs;
  const foot = radius * 0.85;
  for (const [u, v] of cornersOf([2 * foot, 2 * foot])) {
    frame.beam(
      frame.at(u, v, plan.low - 0.2),
      frame.at(u * 0.8, v * 0.8, top),
      0.32,
      COLORS.woodDark,
    );
    frame.beam(
      frame.at(u, v, plan.high + 0.8),
      frame.at(-u * 0.85, v * 0.85, top - 1),
      0.14,
      COLORS.metal,
    );
    frame.beam(
      frame.at(u, v, plan.high + 0.8),
      frame.at(u * 0.85, -v * 0.85, top - 1),
      0.14,
      COLORS.metal,
    );
  }
  frame.box(around(2 * radius), around(2 * radius), [top, top + 0.25], COLORS.woodDark);
  addRound(frame, [
    { radius, y: top + 0.25, color: COLORS.woodRed },
    { radius, y: top + tank * 0.5, color: COLORS.woodDark },
    { radius: radius + 0.05, y: top + tank * 0.56, color: COLORS.woodRed },
    { radius, y: top + tank, color: COLORS.snow },
    { radius: 0.1, y: top + tank + radius * 0.55, color: COLORS.snow },
  ]);
}
