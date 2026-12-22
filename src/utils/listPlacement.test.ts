import { describe, expect, it } from 'vitest';
import { LIST_GAP, LIST_MAX_HEIGHT, LIST_SCREEN_MARGIN } from '../constants/lists';
import { listPlacement } from './listPlacement';

const screen = { width: 400, height: 800 };
const fieldAt = (top: number) => ({ left: 20, right: 300, top, bottom: top + 40 });

describe('listPlacement', () => {
  it('opens below the field', () => {
    expect(listPlacement(fieldAt(100), screen)).toEqual({
      isAbove: false,
      offset: 140 + LIST_GAP,
      maxHeight: LIST_MAX_HEIGHT,
      maxWidth: 380 - LIST_SCREEN_MARGIN,
    });
  });

  it('opens above a field near the bottom', () => {
    expect(listPlacement(fieldAt(700), screen)).toMatchObject({
      isAbove: true,
      offset: 100 + LIST_GAP,
      maxHeight: LIST_MAX_HEIGHT,
    });
  });

  it('takes the larger side and stays on a low screen', () => {
    const { isAbove, maxHeight } = listPlacement(fieldAt(100), { width: 400, height: 300 });
    expect(isAbove).toBe(false);
    expect(maxHeight).toBe(160 - LIST_GAP - LIST_SCREEN_MARGIN);
  });
});
