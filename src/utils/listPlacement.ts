import { LIST_GAP, LIST_MAX_HEIGHT, LIST_SCREEN_MARGIN } from '../constants/lists';
import type { Edges, Size } from '../types/geometry';

interface ListPlacement {
  isAbove: boolean;
  /** From the top of the screen to the list, or from its bottom for a list above the field. */
  offset: number;
  maxHeight: number;
  maxWidth: number;
}

/** Where the list of a dropdown goes: below its field, or above it when there is more room there. */
export function listPlacement(field: Edges, screen: Size): ListPlacement {
  const roomBelow = screen.height - field.bottom - LIST_GAP - LIST_SCREEN_MARGIN;
  const roomAbove = field.top - LIST_GAP - LIST_SCREEN_MARGIN;
  const isAbove = roomBelow < LIST_MAX_HEIGHT && roomAbove > roomBelow;
  return {
    isAbove,
    offset: (isAbove ? screen.height - field.top : field.bottom) + LIST_GAP,
    maxHeight: Math.min(LIST_MAX_HEIGHT, isAbove ? roomAbove : roomBelow),
    maxWidth: screen.width - field.left - LIST_SCREEN_MARGIN,
  };
}
