/** Turns a name into a kebab-case id: "Trapper's Cabin" becomes "trappers-cabin". */
export function toId(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\p{M}'’]/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
