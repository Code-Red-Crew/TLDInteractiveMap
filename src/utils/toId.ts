import { foldText } from './foldText';

/** Turns a name into a kebab-case id: "Trapper's Cabin" becomes "trappers-cabin". */
export function toId(name: string): string {
  return foldText(name)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
