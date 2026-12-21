// Makes the PNG icons from public/favicon.svg, for phones and installed apps.
// Usage: npm run icons
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

/** Dark ink behind the icon, the same as the site's background. */
const BACKGROUND = '#161d22';

/**
 * `scale` is how much of the image the icon fills. Maskable icons are cut to a circle or
 * another shape by the phone, so their icon sits inside the safe middle part. Apple fills
 * see-through corners with black, so its icon gets a background.
 */
const TARGETS = [
  { file: 'public/apple-touch-icon.png', size: 180, scale: 1, background: true },
  { file: 'public/icon-192.png', size: 192, scale: 1, background: false },
  { file: 'public/icon-512.png', size: 512, scale: 1, background: false },
  { file: 'public/icon-maskable-512.png', size: 512, scale: 0.72, background: true },
];

const svg = await readFile('public/favicon.svg', 'utf8');
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const target of TARGETS) {
    const dataUrl = await page.evaluate(
      async ({ svg, size, scale, background, color }) => {
        const image = new Image();
        image.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('No 2D canvas in this browser.');
        if (background) {
          context.fillStyle = color;
          context.fillRect(0, 0, size, size);
        }
        const drawn = size * scale;
        const offset = (size - drawn) / 2;
        context.drawImage(image, offset, offset, drawn, drawn);
        return canvas.toDataURL('image/png');
      },
      { svg, ...target, color: BACKGROUND },
    );
    await writeFile(target.file, Buffer.from(dataUrl.split(',')[1], 'base64'));
    console.log(`Wrote ${target.file}`);
  }
} finally {
  await browser.close();
}
