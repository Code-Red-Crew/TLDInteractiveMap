import { useEffect, type RefObject } from 'react';

/** Calls `onPress` when the player presses beside an element. Only while `isActive`. */
export function useOutsidePress(
  element: RefObject<HTMLElement | null>,
  isActive: boolean,
  onPress: () => void,
) {
  useEffect(() => {
    if (!isActive) return;
    const handle = ({ target }: PointerEvent) => {
      if (target instanceof Node && !element.current?.contains(target)) onPress();
    };
    // Before the map hears of it, which may stop it there.
    document.addEventListener('pointerdown', handle, true);
    return () => document.removeEventListener('pointerdown', handle, true);
  }, [element, isActive, onPress]);
}
