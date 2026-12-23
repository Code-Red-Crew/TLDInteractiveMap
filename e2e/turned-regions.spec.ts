import type { Page } from '@playwright/test';
import mysteryLake from '../src/data/regions/mystery-lake.json' with { type: 'json' };
import { en as text } from '../src/text_resources/en';
import { choose } from './choose';
import { expect, test } from './fixtures';
import { inSidebar } from './sidebar';

// With the turning animation, unlike the tests in rotation.spec.ts: this is about what must not be animated.

interface Frame {
  src: string | null | undefined;
  rotate: string;
  x: number;
  y: number;
}

/** Notes how the map is turned and where its image is, in every frame from now on. */
const watchMap = (page: Page) =>
  page.evaluate(() => {
    const frames: Frame[] = [];
    Object.assign(window, { frames });
    const note = () => {
      const map = document.querySelector('.map');
      const image = document.querySelector('img.leaflet-image-layer');
      if (map && image) {
        const { x, y, width, height } = image.getBoundingClientRect();
        frames.push({
          src: image.getAttribute('src'),
          rotate: getComputedStyle(map).rotate,
          x: Math.round(x + width / 2),
          y: Math.round(y + height / 2),
        });
      }
      requestAnimationFrame(note);
    };
    note();
  });

test('another region opens turned as before, without swinging round or jumping', async ({
  page,
}) => {
  const turnRight = page.getByRole('button', { name: text.map.turnRight });
  await turnRight.click();
  await turnRight.click();
  await expect(page.locator('.map')).toHaveCSS('rotate', '90deg');

  await inSidebar(page, async () => {
    await watchMap(page);
    await choose(
      page.getByRole('combobox', { name: text.sidebar.region, exact: true }),
      mysteryLake.name,
    );
    await page.waitForTimeout(700);
  });

  const frames = await page.evaluate(() => (window as unknown as { frames: Frame[] }).frames);
  const opened = frames.filter(({ src }) => src?.includes(mysteryLake.id));
  expect(opened.length).toBeGreaterThan(5);
  expect(new Set(opened.map(({ rotate }) => rotate))).toEqual(new Set(['90deg']));
  expect(new Set(opened.map(({ x, y }) => `${x}, ${y}`)).size).toBe(1);

  const frame = await page.locator('.map-frame').boundingBox();
  if (!frame) throw new Error('The map is not visible');
  expect(Math.abs((opened[0]?.x ?? 0) - (frame.x + frame.width / 2))).toBeLessThan(3);
  expect(Math.abs((opened[0]?.y ?? 0) - (frame.y + frame.height / 2))).toBeLessThan(3);
});
