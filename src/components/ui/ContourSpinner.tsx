import { CONTOUR_LINES } from '../../constants/loading';

/** Contour lines that keep drawing themselves. Decorative: the text beside it must say what is loading. */
export function ContourSpinner() {
  return (
    <svg className="contour-spinner" viewBox="0 0 64 64" aria-hidden="true">
      {CONTOUR_LINES.map((path) => (
        <path key={path} d={path} pathLength={1} />
      ))}
    </svg>
  );
}
