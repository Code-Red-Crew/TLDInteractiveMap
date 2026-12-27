import * as z from 'zod';
import { WELCOME_SEEN_KEY } from '../constants/storage';
import { createStoredValue } from './createStoredValue';

const seen = createStoredValue(WELCOME_SEEN_KEY, z.boolean(), () => false);

export function markWelcomeSeen() {
  seen.update(() => true);
}

/** Whether the player has already read the message for the first visit. */
export function useWelcome() {
  return { isWelcomeSeen: seen.useValue(), dismissWelcome: markWelcomeSeen };
}
