import 'react';

declare module 'react' {
  /** Variables of our own that components set and the CSS reads. */
  interface CSSProperties {
    '--map-rotation'?: string;
    '--longest-word'?: number;
    /** Number of letters of a name that has to fit on one line. */
    '--letters'?: number;
    '--marker-icon-pixels'?: string;
  }
}
