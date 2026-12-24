import { expect, test } from 'vitest';
import { SidebarSection } from '../enums/SidebarSection';
import { settingsSchema } from './settings';

test('shows every section to a player who never chose, or whose choice cannot be read', () => {
  expect(settingsSchema.parse({}).hiddenSections).toEqual([]);
  expect(settingsSchema.parse({ hiddenSections: 'all' }).hiddenSections).toEqual([]);
});

test('keeps the hidden sections that it knows', () => {
  const saved = { hiddenSections: ['gone', SidebarSection.GameSave] };
  expect(settingsSchema.parse(saved).hiddenSections).toEqual([SidebarSection.GameSave]);
});
