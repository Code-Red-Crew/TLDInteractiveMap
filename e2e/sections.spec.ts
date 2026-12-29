import type { Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { en as text } from '../src/text_resources/en';
import { expect, test } from './fixtures';
import { expectMarkers } from './markers';
import { openSidebar, unfoldSave } from './sidebar';

const titles = [text.save.title, text.sidebar.markers, text.sidebar.about];
const arrow = (page: Page, title: string) =>
  page.getByRole('button', { name: text.sidebar.toggleSection(title), exact: true });

test('the save section starts folded on phones and tablets, until it is opened', async ({
  page,
  isMobile,
}) => {
  const save = page.getByRole('group', { name: text.save.title });
  await openSidebar(page);
  await expect(arrow(page, text.save.title)).toHaveAttribute('aria-expanded', String(!isMobile));
  await expect(save).toBeVisible({ visible: !isMobile });
  if (!isMobile) return;
  await arrow(page, text.save.title).click();
  await expect(save).toBeVisible();
  await page.reload();
  await openSidebar(page);
  await expect(save).toBeVisible();
});

test('the arrow of a section folds it, and it stays so after a reload', async ({ page }) => {
  await unfoldSave(page);
  const save = page.getByRole('group', { name: text.save.title });
  const fold = arrow(page, text.save.title);
  await openSidebar(page);
  await expect(save).toBeVisible();
  await expect(fold).toHaveAttribute('aria-expanded', 'true');
  // The heading is part of the button.
  await page.getByRole('heading', { name: text.save.title }).click({ force: true });
  await expect(save).toBeHidden();

  await page.reload();
  await openSidebar(page);
  await expect(fold).toHaveAttribute('aria-expanded', 'false');
  await expect(save).toBeHidden();
  await expect(page.getByRole('group', { name: text.sidebar.markers })).toBeVisible();
  await fold.click();
  await expect(save).toBeVisible();
});

test('folding every section keeps their headings and the markers', async ({ page }) => {
  await unfoldSave(page);
  await openSidebar(page);
  for (const title of titles) await arrow(page, title).click();
  for (const title of titles)
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await expect(page.getByRole('button', { name: text.sidebar.showAll })).toHaveCount(0);
  await expect(page.getByText(text.app.disclaimer)).toBeVisible();
  await expectMarkers(page, region.markers.length);
});

test('a folded save section opens while a file is dragged over the page', async ({ page }) => {
  await unfoldSave(page);
  await openSidebar(page);
  await arrow(page, text.save.title).click();
  const dataTransfer = await page.evaluateHandle(() => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([], 'sandbox1'));
    return transfer;
  });
  await page.dispatchEvent('body', 'dragenter', { dataTransfer });
  await page.dispatchEvent('body', 'dragover', { dataTransfer });
  await expect(page.getByText(text.save.dropNow)).toBeVisible();
});

test('nothing in the sidebar makes the page itself scroll', async ({ page }) => {
  await openSidebar(page);
  // Text for screen readers that lies outside of the sidebar's own scrolling would do it.
  const room = () =>
    page.evaluate(() =>
      [document.documentElement, document.body, document.querySelector('.app')].map((element) =>
        element ? element.scrollHeight - element.clientHeight : undefined,
      ),
    );
  // On phones the panel first slides in from below.
  await expect.poll(room).toEqual([0, 0, 0]);
});
