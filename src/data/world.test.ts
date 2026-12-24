import { existsSync, statSync } from 'node:fs';
import { expect, test } from 'vitest';
import { MAX_IMAGE_FILE_BYTES } from '../constants/map';
import { allRegions } from './allFiles';
import { world } from './world';

test.each([world.image.src, world.image.smallSrc])(
  '%s exists and is small enough to load on a phone',
  (src) => {
    expect(existsSync(`public/${src}`)).toBe(true);
    expect(statSync(`public/${src}`).size).toBeLessThanOrEqual(MAX_IMAGE_FILE_BYTES);
  },
);

test('every region is on the world map, apart from the prison, which is inside Blackrock', () => {
  const ids = allRegions.map(({ id }) => id).filter((id) => id !== 'blackrock-prison');
  expect(world.regions.map(({ id }) => id).toSorted()).toEqual(ids.toSorted());
});

test('every way joins two exits that lead to each other', () => {
  const exitOf = (end: { region: string; marker: string } | undefined) =>
    allRegions
      .find(({ id }) => id === end?.region)
      ?.markers.find(({ id }) => id === end?.marker)
      ?.leadsTo?.map(({ region }) => region);

  for (const { ends } of world.ways) {
    const [from, to] = ends;
    expect(exitOf(from), from?.marker).toContain(to?.region);
    expect(exitOf(to), to?.marker).toContain(from?.region);
  }
});
