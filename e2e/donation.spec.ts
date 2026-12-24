import { DONATION_ADDRESS } from '../src/constants/donations';
import { en as text } from '../src/text_resources/en';
import { expect, test } from './fixtures';
import { openSidebar } from './sidebar';

const { donation } = text;

test('the sidebar leads to the donation address, which can be copied', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openSidebar(page);
  await page.getByRole('button', { name: donation.open }).click();
  const dialog = page.getByRole('dialog', { name: donation.title });
  await expect(dialog.getByText(DONATION_ADDRESS, { exact: true })).toBeVisible();

  const qrCode = dialog.getByRole('img', { name: donation.qrCode });
  await expect
    .poll(() => qrCode.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);

  await dialog.getByRole('button', { name: donation.copy }).click();
  await expect(dialog.getByText(donation.copied)).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(DONATION_ADDRESS);

  await dialog.getByRole('button', { name: text.editor.close }).click();
  await expect(dialog).toBeHidden();
});
