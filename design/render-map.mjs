// Turns a map drawn as SVG into the WebP image that the site loads.
// Usage: node design/render-map.mjs design/sample-region.svg public/maps/sample-region.webp
//
// Maps are served as raster images on purpose. A browser redraws an SVG with filters, such as
// the paper grain and pencil wobble, at every step of a zoom, which makes zooming stutter.
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const QUALITY = 0.85;
const [source, target] = process.argv.slice(2);
if (!source || !target) throw new Error('Give the SVG to read and the WebP file to write.');

const svg = await readFile(source, 'utf8');
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const dataUrl = await page.evaluate(
    async ({ svg, quality }) => {
      const image = new Image();
      image.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No 2D canvas in this browser.');
      context.drawImage(image, 0, 0);
      return canvas.toDataURL('image/webp', quality);
    },
    { svg, quality: QUALITY },
  );
  if (!dataUrl.startsWith('data:image/webp')) throw new Error('The browser did not make a WebP.');
  await writeFile(target, Buffer.from(dataUrl.split(',')[1], 'base64'));
} finally {
  await browser.close();
}
