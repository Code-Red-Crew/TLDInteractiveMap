import { describe, expect, it } from 'vitest';
import { ALL_MODES, SURVIVAL_MODES } from '../constants/modes';
import { modeOptions } from './modeOptions';

describe('modeOptions', () => {
  it('starts with all modes, then lists each mode once', () => {
    const ids = modeOptions().map(({ id }) => id);
    expect(ids).toEqual([ALL_MODES, ...SURVIVAL_MODES]);
  });
});
