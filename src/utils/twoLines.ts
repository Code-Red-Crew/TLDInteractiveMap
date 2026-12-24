/** Splits a name over at most two lines that are about equally long. */
export function twoLines(name: string): string[] {
  const words = name.split(' ');
  const splits = words
    .slice(1)
    .map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]);
  const longest = (lines: readonly string[]) => Math.max(...lines.map((line) => line.length));
  return splits.reduce((best, next) => (longest(next) < longest(best) ? next : best), [name]);
}
