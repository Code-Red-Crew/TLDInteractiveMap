/** Text of the placement tool. Kept apart from `en.ts` because it is for developers only. */
export const placementText = {
  open: 'Place a marker',
  close: 'Close placement tool',
  hint: 'Click the map to set the position.',
  position: (x: number, y: number) => `Position: ${x}, ${y}`,
  name: 'Name',
  id: 'Id',
  type: 'Type',
  typeOption: (group: string, type: string) => `${group}: ${type}`,
  description: 'Description (optional)',
  modes: 'Exists in',
  copy: 'Copy JSON',
  copied: 'Copied. Paste it into the markers of the region file.',
  copyFailed: 'Could not copy. Select the text above instead.',
  next: 'Next marker',
};
