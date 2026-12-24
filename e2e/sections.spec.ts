import type { Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { SidebarSection } from '../src/enums/SidebarSection';
import { en as text } from '../src/text_resources/en';
import { expect, test } from './fixtures';
import { expectMarkers } from './markers';
import { openSidebar } from './sidebar';

const { sectionNames } = text.sidebar;
const choices = (page: Page) => page.getByRole('group', { name: text.sidebar.sections });
const choose = async (page: Page) => {
  await openSidebar(page);
  await choices(page).getByRole('button', { name: text.sidebar.chooseSections }).click();
};
const box = (page: Page, section: SidebarSection) =>
  choices(page).getByRole('checkbox', { name: sectionNames[section], exact: true });

test('a hidden section stays hidden after a reload, and can be brought back', async ({ page }) => {
  const save = page.getByRole('group', { name: text.save.title });
  await choose(page);
  await expect(save).toBeVisible();
  await box(page, SidebarSection.GameSave).uncheck();
  await expect(save).toHaveCount(0);

  await page.reload();
  await choose(page);
  await expect(box(page, SidebarSection.GameSave)).not.toBeChecked();
  await expect(save).toHaveCount(0);
  await box(page, SidebarSection.GameSave).check();
  await expect(save).toBeVisible();
});

test('nothing in the sidebar makes the page itself scroll', async ({ page }) => {
  await choose(page);
  // Text for screen readers that lies outside of the sidebar's own scrolling would do it.
  const room = await page.evaluate(() =>
    [document.documentElement, document.body, document.querySelector('.app')].map((element) =>
      element ? element.scrollHeight - element.clientHeight : undefined,
    ),
  );
  expect(room).toEqual([0, 0, 0]);
});

test('hiding every section keeps the markers, the search and the way back', async ({ page }) => {
  await choose(page);
  for (const section of Object.values(SidebarSection)) await box(page, section).uncheck();
  await expect(page.getByRole('button', { name: text.found.reset })).toHaveCount(0);
  await expect(page.getByRole('group', { name: text.settings.iconSize })).toHaveCount(0);
  await expect(choices(page)).toBeVisible();
  await expect(page.getByText(text.app.disclaimer)).toBeVisible();
  await expectMarkers(page, region.markers.length);
});
