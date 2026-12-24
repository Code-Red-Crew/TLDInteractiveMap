import { useEffect, useEffectEvent, useState } from 'react';

/** Takes files that are dragged onto the page, anywhere on it. Returns whether one is over it now. */
export function useFileDrop(isWanted: boolean, onDrop: (dropped: DataTransfer) => void): boolean {
  const [isOver, setIsOver] = useState(false);
  const drop = useEffectEvent(onDrop);

  useEffect(() => {
    if (!isWanted) return;
    const listening = new AbortController();
    const { signal } = listening;
    const filesOf = ({ dataTransfer }: DragEvent) =>
      dataTransfer?.types.includes('Files') ? dataTransfer : undefined;

    window.addEventListener(
      'dragover',
      (event) => {
        if (!filesOf(event)) return;
        // Without this the browser opens the file instead of the page.
        event.preventDefault();
        setIsOver(true);
      },
      { signal },
    );
    window.addEventListener(
      'dragleave',
      // Null when it leaves the page, and not only one of its parts.
      ({ relatedTarget }) => {
        if (relatedTarget === null) setIsOver(false);
      },
      { signal },
    );
    window.addEventListener(
      'drop',
      (event) => {
        const files = filesOf(event);
        if (!files) return;
        event.preventDefault();
        setIsOver(false);
        drop(files);
      },
      { signal },
    );
    return () => listening.abort();
  }, [isWanted]);

  return isWanted && isOver;
}
