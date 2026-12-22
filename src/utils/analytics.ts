import { SITE_URL } from '../constants/url';

/**
 * What the counting script is told, or null where visits are not counted: anywhere but the live
 * site, so that development and tests stay out of the numbers.
 */
export function analyticsSettings(address: string, token: string): string | null {
  if (!token || !address.startsWith(SITE_URL)) return null;
  // Without `spa: false` every marker opened would count as another visit, as it changes the address.
  return JSON.stringify({ token, spa: false });
}
