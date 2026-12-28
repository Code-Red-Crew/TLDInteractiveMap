import { expect, test } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { skipWelcome } from './welcome';

// Not the shared `test`: it fails on the error that this is about.
test('without WebGL it says so, and the flat map still works', async ({ page, context }) => {
  await skipWelcome(context);
  await context.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, kind: string, options?: unknown) {
        return kind === 'webgl2' ? null : Reflect.apply(getContext, this, [kind, options]);
      },
    });
  });
  await page.goto(selectionSearch(region.id));
  await page.getByRole('button', { name: text.terrain.open, exact: true }).click();
  await expect(page.getByText(text.terrain.failed)).toBeVisible();
  await page.getByRole('button', { name: text.terrain.close, exact: true }).click();
  await expect(page.getByRole('button', { name: text.editor.add, exact: true })).toBeVisible();
});
