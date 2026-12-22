import type { BrowserContext } from '@playwright/test';
import { WELCOME_SEEN_KEY } from '../src/constants/storage';

/** Opens every page as for a returning player, because the welcome message covers the site. */
export const skipWelcome = (context: BrowserContext) =>
  context.addInitScript((key) => {
    // An empty page has no storage.
    if (location.href !== 'about:blank') localStorage.setItem(key, 'true');
  }, WELCOME_SEEN_KEY);
