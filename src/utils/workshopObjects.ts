import { LAYER_ABILITIES, POINT_ABILITIES, WORKSHOP_COLORS } from '../constants/workshop';
import { EditLayer } from '../enums/EditLayer';
import { workshopText as text } from '../text_resources/workshop';
import type { EditItem, PlacedItem } from '../types/editItem';
import type { Point } from '../types/geometry';
import type { WorkshopObject } from '../types/workshop';
import { middlePoints, wholePoint, withPointAdded, withPointMoved } from './linePoints';

/** Of the layers whose things have neither a shape nor a badge. */
const dotColors: Partial<Record<EditLayer, string>> = {
  [EditLayer.Names]: WORKSHOP_COLORS.name,
  [EditLayer.Stairs]: WORKSHOP_COLORS.stairs,
};

export const itemName = ({ layer, name, look }: EditItem): string =>
  text.itemName(text.item[layer], name ?? text.shapeName(look));

export const objectOf = ({ id, item, key, placement, isEdited }: PlacedItem): WorkshopObject => ({
  id,
  layer: item.layer,
  name: itemName(item),
  placement,
  abilities: LAYER_ABILITIES[item.layer],
  isEdited,
  parts: (to) => item.at(to, key),
  dot: dotColors[item.layer],
});

/** A line in the workshop whose points can be moved: a trail or a route. */
export interface EditableLine {
  id: string;
  name: string;
  points: readonly Point[];
  /** The colour of its points. */
  color: string;
}

/** A point of a line in the workshop. */
export interface LineSpot {
  lineId: string;
  /** Of the point, or where a new one goes in. */
  index: number;
  /** Halfway between two points: a new one is made when it is moved. */
  isBetween: boolean;
  object: WorkshopObject;
}

export const lineSpotId = (lineId: string, index: number, isBetween = false) =>
  `line/${lineId}/${isBetween ? 'between/' : ''}${index}`;

export function lineSpots(lines: readonly EditableLine[]): LineSpot[] {
  return lines.flatMap(({ id: lineId, name, color, points }) => {
    const spot = ({ x, y }: Point, index: number, isBetween: boolean): LineSpot => ({
      lineId,
      index,
      isBetween,
      object: {
        id: lineSpotId(lineId, index, isBetween),
        name: isBetween ? text.lineBetween(name) : text.linePoint(name, index + 1),
        placement: { x, y },
        abilities: POINT_ABILITIES,
        isEdited: true,
        dot: isBetween ? WORKSHOP_COLORS.between : color,
      },
    });
    return [
      ...middlePoints(points).map((point, index) => spot(point, index + 1, true)),
      ...points.map((point, index) => spot(point, index, false)),
    ];
  });
}

/** The points of a line with the one at a spot elsewhere, or with a new one there. */
export const draggedPoints = (
  { points }: EditableLine,
  { index, isBetween }: LineSpot,
  to: Point,
): Point[] => (isBetween ? withPointAdded : withPointMoved)(points, index, wholePoint(to));
