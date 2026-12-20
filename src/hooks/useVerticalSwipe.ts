import { useRef, type PointerEvent } from 'react';
import { SWIPE_DISTANCE } from '../constants/gestures';

/**
 * Pointer handlers that report swipes up and down. The element also needs
 * `touch-action: none`, or the browser scrolls instead.
 */
export function useVerticalSwipe(onSwipe: (direction: 'up' | 'down') => void) {
  const startY = useRef<number>(null);

  return {
    onPointerDown: (event: PointerEvent) => {
      startY.current = event.clientY;
    },
    onPointerUp: (event: PointerEvent) => {
      if (startY.current === null) return;
      const distance = event.clientY - startY.current;
      startY.current = null;
      if (Math.abs(distance) >= SWIPE_DISTANCE) onSwipe(distance < 0 ? 'up' : 'down');
    },
    onPointerCancel: () => {
      startY.current = null;
    },
  };
}
