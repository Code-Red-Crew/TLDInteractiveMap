import { expect, test } from 'vitest';
import { ANALYTICS_SCRIPT_URL } from '../constants/analytics';
import { legalText } from '../text_resources/legal';
import { legalPage } from './legalPage';

test('has every section and link of the notice', () => {
  const page = legalPage();
  for (const { title, paragraphs, points = [], more = [], links = [] } of legalText.sections) {
    expect(page).toContain(`<h2>${title}</h2>`);
    for (const content of [...paragraphs, ...points, ...more]) expect(page).toContain(content);
    for (const { label, href } of links) expect(page).toContain(`<a href="${href}">${label}</a>`);
  }
  expect(page).toContain(legalText.disclaimer);
  expect(page).toContain(legalText.trademark);
  expect(page).toContain(legalText.ownership);
});

test('names the address that the counting script comes from', () => {
  expect(legalPage()).toContain(new URL(ANALYTICS_SCRIPT_URL).host);
});
