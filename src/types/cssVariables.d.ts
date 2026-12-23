import 'react';

declare module 'react' {
  /** Variables of our own that components set and the CSS reads. */
  interface CSSProperties {
    '--map-rotation'?: string;
    '--longest-word'?: number;
    '--marker-icon-pixels'?: string;
  }
}
