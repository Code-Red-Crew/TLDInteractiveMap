import { MAX_RUN_NAME_LENGTH } from '../constants/runs';

/** The name itself, or with the first free number: "Winter", "Winter (2)", "Winter (3)". */
export function unusedName(name: string, used: ReadonlySet<string>): string {
  let candidate = name.slice(0, MAX_RUN_NAME_LENGTH);
  for (let number = 2; used.has(candidate); number++) {
    const suffix = ` (${number})`;
    candidate = name.slice(0, MAX_RUN_NAME_LENGTH - suffix.length) + suffix;
  }
  return candidate;
}
