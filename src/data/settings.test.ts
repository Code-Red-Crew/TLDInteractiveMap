import { expect, test } from 'vitest';
import { SidebarSection } from '../enums/SidebarSection';
import { settingsSchema } from './settings';

test('opens every section to a player who never chose, or whose choice cannot be read', () => {
  expect(settingsSchema.parse({}).foldedSections).toEqual([]);
  expect(settingsSchema.parse({ foldedSections: 'all' }).foldedSections).toEqual([]);
});

test('keeps the folded sections that it knows', () => {
  const saved = { foldedSections: ['gone', SidebarSection.GameSave] };
  expect(settingsSchema.parse(saved).foldedSections).toEqual([SidebarSection.GameSave]);
  const opened = { openedSections: ['gone', SidebarSection.GameSave] };
  expect(settingsSchema.parse(opened).openedSections).toEqual([SidebarSection.GameSave]);
});
