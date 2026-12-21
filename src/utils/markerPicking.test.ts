import { expect, test } from 'vitest';
import { badgeAt, badgeTowards, nearestBadge } from './markerPicking';

const badge = (name: string, x: number, y: number, size = 20) => ({ name, center: { x, y }, size });

test('picks the badge drawn last where two overlap', () => {
  const badges = [badge('below', 0, 0), badge('above', 5, 0)];
  expect(badgeAt(badges, { x: 2, y: 0 }, 0)?.name).toBe('above');
  expect(badgeAt(badges, { x: -8, y: 0 }, 0)?.name).toBe('below');
  expect(badgeAt(badges, { x: 0, y: 11 }, 0)).toBeUndefined();
});

test('badges stay upright on a turned map', () => {
  // On a map turned by 45 degrees, the corner of an upright badge lies straight along the map's own axis.
  const badges = [badge('one', 0, 0)];
  expect(badgeAt(badges, { x: 13, y: 0 }, 0)).toBeUndefined();
  expect(badgeAt(badges, { x: 13, y: 0 }, 45)?.name).toBe('one');
});

test('finds the nearest badge, also in one direction', () => {
  const badges = [badge('left', -30, 0), badge('right', 50, 10), badge('down', 5, 90)];
  expect(nearestBadge(badges, { x: 0, y: 0 })?.name).toBe('left');
  expect(badgeTowards(badges, { x: 0, y: 0 }, { x: 1, y: 0 })?.name).toBe('right');
  expect(badgeTowards(badges, { x: 0, y: 0 }, { x: 0, y: 1 })?.name).toBe('down');
  expect(badgeTowards(badges, { x: 0, y: 0 }, { x: 0, y: -1 })).toBeUndefined();
});
