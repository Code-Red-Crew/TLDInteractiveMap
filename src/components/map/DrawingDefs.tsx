import { DRAWING_COLORS, DRAWING_COLOR_VALUES } from '../../constants/drawings';
import { hatchPatternId } from '../../utils/drawings';

/**
 * Hatching for the inside of areas, one per colour, drawn once; Leaflet's paths refer to it
 * by id. Do not add SVG filters to the drawings: the browser reruns them at every step of a
 * zoom, which makes zooming stutter.
 */
export function DrawingDefs() {
  return (
    <svg className="drawing-defs" aria-hidden="true">
      <defs>
        {DRAWING_COLORS.map((color) => (
          <pattern
            key={color}
            id={hatchPatternId(color)}
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <path d="M0 0v8" stroke={DRAWING_COLOR_VALUES[color]} strokeWidth="1.2" opacity="0.5" />
          </pattern>
        ))}
      </defs>
    </svg>
  );
}
