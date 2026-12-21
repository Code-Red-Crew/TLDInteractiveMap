/**
 * How many tally marks to draw for a count, and how many of them are filled. One mark per
 * item, up to `max`; larger counts are scaled down so the row still fits.
 */
export function tallyMarks(filled: number, total: number, max: number) {
  const count = Math.min(total, max);
  const filledCount = total === 0 ? 0 : Math.round((filled / total) * count);
  return { count, filled: filledCount };
}
