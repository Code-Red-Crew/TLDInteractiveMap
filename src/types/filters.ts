import type { ALL_MODES } from '../constants/modes';
import type { SurvivalMode } from '../enums/SurvivalMode';

export type ModeFilter = SurvivalMode | typeof ALL_MODES;
