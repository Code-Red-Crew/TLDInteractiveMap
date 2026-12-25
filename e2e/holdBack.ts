import type { Page } from '@playwright/test';

/** Holds back the files at an address. Returns a function that lets them through. */
export async function holdBack(page: Page, address: string) {
  let letThrough = () => {};
  const wait = new Promise<void>((resolve) => (letThrough = resolve));
  await page.route(address, async (route) => {
    await wait;
    await route.continue();
  });
  return letThrough;
}
