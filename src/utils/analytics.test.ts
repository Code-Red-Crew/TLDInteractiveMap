import { expect, test } from 'vitest';
import { SITE_URL } from '../constants/url';
import { analyticsSettings } from './analytics';

test('counts visits to the live site, once for each load of the page', () => {
  const settings = analyticsSettings(`${SITE_URL}?region=lake`, 'abc');
  expect(JSON.parse(settings ?? '')).toEqual({ token: 'abc', spa: false });
});

test('counts nothing elsewhere', () => {
  expect(analyticsSettings('http://localhost:5173/', 'abc')).toBeNull();
  expect(analyticsSettings('https://code-red-crew.github.io/TLDInteractiveMap/', 'abc')).toBeNull();
});

test('counts nothing without a token', () => {
  expect(analyticsSettings(SITE_URL, '')).toBeNull();
});
