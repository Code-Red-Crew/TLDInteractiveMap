import { SURVIVAL_MODES } from '../constants/modes';
import type { MarkerChance, MarkerRandom } from '../data/schema';
import type { SurvivalMode } from '../enums/SurvivalMode';

export interface RandomCount {
  count: number;
  /** Empty when the count is the same in every mode the marker is in. */
  modes: SurvivalMode[];
}

export interface RandomCounts {
  counts: RandomCount[];
  /** Modes the marker is in whose count the game data does not give. */
  unknown: SurvivalMode[];
}

/**
 * Groups the modes of a random marker by how many of its group the game turns on,
 * in mode order. `modes` is the marker's own list; none means every mode.
 */
export function randomCounts(
  random: MarkerRandom,
  modes: readonly SurvivalMode[] = SURVIVAL_MODES,
): RandomCounts {
  return groupedByMode(random.counts, modes);
}

/** The chance of a marker in percent, with the modes that share it. */
export function chanceCounts(
  chance: MarkerChance,
  modes: readonly SurvivalMode[] = SURVIVAL_MODES,
): RandomCount[] {
  if (typeof chance === 'number') return [{ count: chance, modes: [] }];
  return groupedByMode(chance, modes).counts;
}

function groupedByMode(
  numbers: Partial<Record<SurvivalMode, number>>,
  modes: readonly SurvivalMode[],
): RandomCounts {
  const counts: RandomCount[] = [];
  const unknown: SurvivalMode[] = [];
  for (const mode of modes) {
    const count = numbers[mode];
    if (count === undefined) {
      unknown.push(mode);
      continue;
    }
    const same = counts.find((entry) => entry.count === count);
    if (same) same.modes.push(mode);
    else counts.push({ count, modes: [mode] });
  }
  const [only] = counts;
  return {
    counts: counts.length === 1 && only ? [{ count: only.count, modes: [] }] : counts,
    unknown,
  };
}
