/** Index of the next name that starts with the letter, going around the end. The same one if there is no other. */
export function nextStartingWith(names: readonly string[], letter: string, from: number): number {
  const wanted = letter.toLowerCase();
  const steps = names.map((_, step) => (from + step + 1) % names.length);
  return steps.find((index) => names[index]?.toLowerCase().startsWith(wanted)) ?? from;
}
