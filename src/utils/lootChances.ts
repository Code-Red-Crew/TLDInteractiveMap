import { SURVIVAL_MODES } from '../constants/modes';
import type { LootChance, LootList } from '../data/lootSchema';
import type { SurvivalMode } from '../enums/SurvivalMode';

/** Percent. The two are the same when the modes do not differ, or when only one was asked for. */
export interface ChanceRange {
  min: number;
  max: number;
}

export interface LootRow extends ChanceRange {
  name: string;
}

function rangeOf(chance: LootChance | undefined, modes: readonly SurvivalMode[]): ChanceRange {
  const values = modes.map((mode) => (typeof chance === 'number' ? chance : (chance?.[mode] ?? 0)));
  return { min: Math.min(...values), max: Math.max(...values) };
}

/** What a container can hold in these modes (none given: every mode), the likeliest first. */
export function lootChances(
  { empty, items }: LootList,
  modes: readonly SurvivalMode[] = SURVIVAL_MODES,
): { empty: ChanceRange; items: LootRow[] } {
  return {
    empty: rangeOf(empty, modes),
    items: items
      .map(({ name, chance }) => ({ name, ...rangeOf(chance, modes) }))
      .filter(({ max }) => max > 0)
      .sort((a, b) => b.max - a.max),
  };
}
