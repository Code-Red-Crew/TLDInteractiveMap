import { expect, type Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import type { MarkerGroup } from '../src/enums/MarkerGroup';
import { en as text } from '../src/text_resources/en';
import type { Point } from '../src/types/geometry';
import { typesInGroup } from '../src/utils/markers';
import { mapImageBox } from './mapActions';

/** The markers are drawn on one canvas, above the routes and areas. It says how many it shows. */
export const expectMarkers = (page: Page, count: number) =>
  expect(page.locator('.leaflet-marker-pane > .marker-canvas')).toHaveAttribute(
    'aria-label',
    text.map.markerCount(count),
  );

/** The map image's box, once the map has stopped moving and the markers are drawn for its zoom. */
async function settledImageBox(page: Page) {
  let box = await mapImageBox(page);
  await expect(async () => {
    const before = box;
    await page.waitForTimeout(60);
    box = await mapImageBox(page);
    expect(box).toEqual(before);
    await expect(page.locator('.map')).not.toHaveClass(/is-gliding/);
  }).toPass();
  return box;
}

/** How many markers of the sample map belong to a group of the legend. */
export function countInGroup(group: MarkerGroup) {
  const types: readonly string[] = typesInGroup(group);
  return region.markers.filter(({ type }) => types.includes(type)).length;
}

export function sampleMarker(id: string) {
  const marker = region.markers.find((candidate) => candidate.id === id);
  if (!marker) throw new Error(`The sample region has no marker "${id}"`);
  return marker;
}

/** Where a spot of the sample map, in image pixels, is on the screen. The map must have north up. */
export async function onScreen(page: Page, { x, y }: Point): Promise<Point> {
  const box = await settledImageBox(page);
  return {
    x: box.x + (x / region.image.width) * box.width,
    y: box.y + (y / region.image.height) * box.height,
  };
}

export async function clickMarkerAt(page: Page, spot: Point) {
  const { x, y } = await onScreen(page, spot);
  await page.mouse.click(x, y);
}

export const clickMarker = (page: Page, id: string) => clickMarkerAt(page, sampleMarker(id));

/** Checks which marker's name shows when the pointer rests on a spot of the screen. */
export async function expectNameAt(page: Page, { x, y }: Point, name: string | undefined) {
  await page.mouse.move(x, y);
  const map = page.locator('.map');
  if (name === undefined) await expect(map).not.toHaveAttribute('title');
  else await expect(map).toHaveAttribute('title', name);
}

/** How opaque the marker canvas is at a spot of the screen, from 0 to 1, on a map turned by `rotation` degrees. */
export function opacityAt(page: Page, point: Point, rotation = 0): Promise<number> {
  return page.locator('.marker-canvas').evaluate(
    (node, { x, y, rotation }) => {
      if (!(node instanceof HTMLCanvasElement)) throw new Error('Not a canvas');
      const box = node.getBoundingClientRect();
      const turn = new DOMMatrix().rotate(-rotation);
      const { x: across, y: down } = turn.transformPoint({
        x: x - (box.x + box.width / 2),
        y: y - (box.y + box.height / 2),
      });
      const ratio = node.width / node.offsetWidth;
      const data = node
        .getContext('2d')
        ?.getImageData(node.width / 2 + across * ratio, node.height / 2 + down * ratio, 1, 1).data;
      return (data?.[3] ?? 0) / 255;
    },
    { ...point, rotation },
  );
}
