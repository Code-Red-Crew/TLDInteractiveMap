// What looks the same in every language.

export const bulletList = (items: readonly string[]) => items.map((item) => `• ${item}`).join('\n');

/** Percent, the lowest and the highest. */
export function percentRange(min: number, max: number): string {
  const short = (value: number) => (value > 0 && value < 1 ? '<1' : String(Math.round(value)));
  return short(min) === short(max) ? `${short(max)}%` : `${short(min)}–${short(max)}%`;
}

export const twoDigits = (value: number) => String(value).padStart(2, '0');
