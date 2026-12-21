import { describe, expect, test } from 'vitest';
import { tallyMarks } from './tallyMarks';

describe('tallyMarks', () => {
  test('draws one mark per item when they fit', () => {
    expect(tallyMarks(4, 14, 40)).toEqual({ count: 14, filled: 4 });
  });

  test('scales large counts down to the maximum', () => {
    expect(tallyMarks(50, 200, 40)).toEqual({ count: 40, filled: 10 });
  });

  test('draws nothing for nothing', () => {
    expect(tallyMarks(0, 0, 40)).toEqual({ count: 0, filled: 0 });
  });
});
