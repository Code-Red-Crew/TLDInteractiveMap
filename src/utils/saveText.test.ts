import { expect, test } from 'vitest';
import { SpotState } from '../enums/SpotState';
import { text } from '../text_resources';
import { saveText } from './saveText';

test('says nothing about a thing that is simply there', () => {
  expect(saveText({ state: SpotState.Here })).toBeUndefined();
  expect(saveText({ state: SpotState.Gone })).toBe(text.save.states[SpotState.Gone]);
});

test('says what lies there or is inside', () => {
  const contents = { items: ['Rope', 'Rope'], isSearched: false };
  expect(saveText({ state: SpotState.Here, items: ['Cloth'] })).toBe(text.save.lies(['Cloth']));
  expect(saveText({ state: SpotState.Here, contents })).toBe(
    text.save.unsearched([text.save.itemCount('Rope', 2)]),
  );
});
