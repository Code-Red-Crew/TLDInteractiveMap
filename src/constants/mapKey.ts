import { MapFeature } from '../enums/MapFeature';
import { PASSAGE_STYLE } from './passages';

/** One line or shape of a sample. Lines without a fill have a stroke. */
interface SampleShape {
  path: string;
  fill?: string;
  stroke?: string;
  width?: number;
  dash?: string;
  /** Dashes with round ends: very short ones are dots. */
  isRound?: boolean;
}

/** The land from low to high, each a fifth of the sample. */
const HEIGHTS = ['#c6c6b1', '#ccc7a9', '#d5c69b', '#d8bc8f', '#d7af8a'];
const HEIGHT_WIDTH = 36 / HEIGHTS.length;

const PAPER = '#cec3aa';
const INK = '#2b2721';
const ICE = '#b4d0dc';
const WATER_INK = '#3e5d6b';
const WOOD = '#b5834f';
const LOG = '#8b6f4e';

const AREA = 'M0 0h36v24H0Z';
const CROSSING = 'M3 19L33 5';
const ground: SampleShape = { path: AREA, fill: PAPER };

/** Small copies of what is drawn on the maps, on a grid of 36 by 24. The colours are those of the map export. */
export const MAP_SAMPLES: Record<MapFeature, readonly SampleShape[]> = {
  [MapFeature.Height]: HEIGHTS.map((fill, step) => ({
    path: `M${step * HEIGHT_WIDTH} 0h${HEIGHT_WIDTH}v24h${-HEIGHT_WIDTH}Z`,
    fill,
  })),
  [MapFeature.Ice]: [{ path: AREA, fill: ICE }],
  [MapFeature.WeakIce]: [
    { path: AREA, fill: '#8db4c9' },
    { path: 'M4 9l8 4 4-5 9 3M12 13l2 7M24 20l6-4 5 3', stroke: WATER_INK, width: 1.2 },
  ],
  [MapFeature.OpenWater]: [{ path: AREA, fill: '#5688a3' }],
  [MapFeature.ToxicWater]: [{ path: AREA, fill: '#c67a45' }],
  [MapFeature.FootBridge]: [
    ground,
    { path: CROSSING, stroke: INK, width: 9 },
    { path: CROSSING, stroke: WOOD, width: 6 },
    { path: CROSSING, stroke: INK, width: 6, dash: '1.2 3.8' },
  ],
  [MapFeature.LogBridge]: [
    { path: AREA, fill: ICE },
    { path: CROSSING, stroke: PAPER, width: 8 },
    { path: CROSSING, stroke: INK, width: 5 },
    { path: CROSSING, stroke: LOG, width: 2.8 },
  ],
  [MapFeature.Waterfall]: [
    ground,
    {
      path: 'M11 3c5 1 5 8 5 14M16 3c5 1 5 8 5 14M21 3c5 1 5 8 5 14M29 18a11 4 0 1 1-22 0a11 4 0 1 1 22 0',
      stroke: '#1f4f86',
      width: 2,
    },
  ],
  [MapFeature.WornTrail]: [ground, { path: CROSSING, stroke: '#5e2a16', width: 2.6, dash: '8 4' }],
  [MapFeature.FaintTrail]: [
    ground,
    { path: CROSSING, stroke: '#96603c', width: 1.8, dash: '6 4.5' },
  ],
  [MapFeature.Passage]: [
    ground,
    { path: CROSSING, stroke: PASSAGE_STYLE.color, width: 3.5, dash: '0.1 7.5', isRound: true },
  ],
};
