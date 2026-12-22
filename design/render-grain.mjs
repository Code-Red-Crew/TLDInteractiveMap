// Draws the paper grain that the site repeats over its maps: public/paper-grain.webp.
// Usage: node design/render-grain.mjs
//
// A texture on purpose, not an SVG filter on the map: a browser runs a filter again at every step of a zoom.
import { writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const TARGET = 'public/paper-grain.webp';
const SIZE = 256;
const INK = [58, 46, 30];
/** How dark the darkest grain is, from 0 to 255. */
const STRENGTH = 30;
const QUALITY = 0.8;

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const dataUrl = await page.evaluate(
    async ({ size, ink, strength, quality }) => {
      const noise = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
        <filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="3" seed="7" stitchTiles="stitch"/>
          <feColorMatrix values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1"/>
        </filter>
        <rect width="${size}" height="${size}" filter="url(#grain)"/></svg>`;
      const image = new Image();
      image.src = `data:image/svg+xml,${encodeURIComponent(noise)}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No 2D canvas in this browser.');
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, size, size);
      const values = pixels.data.filter((_, index) => index % 4 === 0);
      const middle = values.reduce((sum, value) => sum + value, 0) / values.length;
      values.forEach((value, index) => {
        // Only what is darker than the paper shows, so the map does not get darker as a whole.
        const dark = Math.min(1, Math.max(0, (middle - value) / 60));
        pixels.data.set([...ink, Math.round(dark * strength)], index * 4);
      });
      context.putImageData(pixels, 0, 0);
      return canvas.toDataURL('image/webp', quality);
    },
    { size: SIZE, ink: INK, strength: STRENGTH, quality: QUALITY },
  );
  if (!dataUrl.startsWith('data:image/webp')) throw new Error('The browser did not make a WebP.');
  await writeFile(TARGET, Buffer.from(dataUrl.split(',')[1], 'base64'));
} finally {
  await browser.close();
}
