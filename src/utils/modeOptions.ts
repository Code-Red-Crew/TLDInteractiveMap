import { ALL_MODES, SURVIVAL_MODES } from '../constants/modes';
import { text } from '../text_resources';
import type { ModeFilter } from '../types/filters';

/** Choices for the difficulty filter: every mode, then each mode on its own. */
export function modeOptions(): { id: ModeFilter; name: string }[] {
  return [
    { id: ALL_MODES, name: text.sidebar.allModes },
    ...SURVIVAL_MODES.map((mode) => ({ id: mode, name: text.modes[mode] })),
  ];
}
