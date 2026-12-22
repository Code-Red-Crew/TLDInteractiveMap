import { divIcon, DomEvent } from 'leaflet';
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Marker } from 'react-leaflet';
import { STAIRS_SIDE_PART } from '../../constants/interiors';
import { TOOL_ICONS } from '../../constants/toolIcons';
import { text } from '../../text_resources';
import type { Point, Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { acrossTurned } from '../../utils/rotation';

interface StairsButtonProps {
  position: Point;
  plan: Size;
  /** Degrees the plan is turned clockwise. */
  rotation: number;
  /** Name of the floor they lead to. */
  floorName: string;
  isUp: boolean;
  /** The player just came from there. */
  isArrival: boolean;
  onClick: () => void;
}

function sideOf(across: number): 'left' | 'right' | undefined {
  if (across < STAIRS_SIDE_PART) return 'left';
  return across > 1 - STAIRS_SIDE_PART ? 'right' : undefined;
}

/** Stairs on a floor's plan: a button that goes to the other floor. */
export function StairsButton({
  position,
  plan,
  rotation,
  floorName,
  isUp,
  isArrival,
  onClick,
}: StairsButtonProps) {
  const [element] = useState(() => {
    const div = document.createElement('div');
    DomEvent.disableClickPropagation(div);
    return div;
  });
  const icon = useMemo(
    () => divIcon({ html: element, className: 'stairs-marker', iconSize: [0, 0] }),
    [element],
  );

  return (
    <>
      <Marker
        position={toLatLng(position, plan)}
        icon={icon}
        // Above the canvas of the markers, which moves its own pane while zooming.
        pane="tooltipPane"
        interactive={false}
        keyboard={false}
      />
      {createPortal(
        <button
          type="button"
          className={isArrival ? 'stairs-button is-arrival' : 'stairs-button'}
          aria-label={text.interior.stairsTo(floorName)}
          data-side={sideOf(acrossTurned(position, plan, rotation))}
          onClick={onClick}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={isUp ? TOOL_ICONS.stairsUp : TOOL_ICONS.stairsDown} />
          </svg>
          {floorName}
        </button>,
        element,
      )}
    </>
  );
}
