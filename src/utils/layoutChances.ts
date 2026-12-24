import { SURVIVAL_MODES } from '../constants/modes';
import type { MarkerLayout } from '../data/schema';
import type { SurvivalMode } from '../enums/SurvivalMode';
import { chanceCounts, type RandomCount } from './randomCounts';

interface LayoutChance {
  layout: MarkerLayout;
  percents: RandomCount[];
  /** The modes that can have it. Empty when all of them can, or when the player chose one. */
  onlyIn: SurvivalMode[];
}

/** The insides that a building can have in the player's mode, or in any mode, and how likely each is. */
export function layoutChances(
  layouts: readonly MarkerLayout[],
  mode: SurvivalMode | undefined,
): LayoutChance[] {
  const wanted = mode ? [mode] : SURVIVAL_MODES;
  return layouts.flatMap((layout) => {
    const modes = wanted.filter((one) => layout.chance[one] !== undefined);
    if (modes.length === 0) return [];
    return {
      layout,
      percents: chanceCounts(layout.chance, modes),
      onlyIn: modes.length < wanted.length ? modes : [],
    };
  });
}
