import { TrailLook } from '../enums/TrailLook';

interface TrailStyle {
  color: string;
  width: number;
  dashes: string;
  /** On the ground of the 3D map, without gaps. */
  ground: { color: string; width: number };
}

/** As the export draws them (`AppendTrails` in `TldMapSvg.cs` and `TRAILS` in `terrain.mjs`). In this order, one over the other. */
export const TRAIL_STYLES: Record<TrailLook, TrailStyle> = {
  [TrailLook.Faint]: {
    color: '#96603c',
    width: 4,
    dashes: '15 11',
    ground: { color: '#a58868', width: 5.5 },
  },
  [TrailLook.Worn]: {
    color: '#5e2a16',
    width: 5.5,
    dashes: '20 10',
    ground: { color: '#8a6a4c', width: 7 },
  },
};
export const TRAIL_GROUND_OPACITY = 0.75;

/** The line of a map file that trails are written before: the surface of the roads, which lie over them. */
export const ROAD_LINE = 'fill="#bfa57d" fill-rule="evenodd" stroke="#2b2721" stroke-width="2"';
/** The paper that maps are drawn on. */
export const PAPER_COLOR = '#cec3aa';

/** A trail to edit has as few points as keep its line within so many map pixels. */
export const TRAIL_SLACK = 6;
/** Map pixels between two points of the line that is drawn through the points of an edited trail. */
export const TRAIL_STEP = 12;
/** Map pixels past a tile in which a trail can still be seen on it. */
export const TRAIL_MARGIN = 10;

/** The pictures of a map that show its trails, apart from the tiles. */
export const TRAIL_PICTURES = ['map', 'plain', 'surface'] as const;
export const PICTURE_QUALITY = 0.85;
/** Map pixels around an old trail that are painted over on the ground of the 3D map. */
export const ERASED_MARGIN = 2.5;
