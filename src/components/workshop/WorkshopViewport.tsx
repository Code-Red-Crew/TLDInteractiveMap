import { useEffect, useRef, useState } from 'react';
import { workshopText as text } from '../../text_resources/workshop';
import type { OrbitView } from '../../types/space';
import type { WorkshopObject } from '../../types/workshop';
import type { ViewStart, WorkshopContent, WorkshopHandlers, WorkshopScene } from './WorkshopScene';

interface WorkshopViewportProps {
  scene: WorkshopScene;
  /** Everything as it was exported. */
  exported: readonly WorkshopObject[];
  content: WorkshopContent;
  handlers: WorkshopHandlers;
  startAt: ViewStart;
  /** Told where it looked, when it goes away or the page does. */
  onLeave: (view: OrbitView, isPageLeaving: boolean) => void;
}

/** Puts the 3D view of the workshop on the page and tells it what changes. */
export function WorkshopViewport({
  scene,
  exported,
  content,
  handlers,
  startAt,
  onLeave,
}: WorkshopViewportProps) {
  const host = useRef<HTMLDivElement>(null);
  const [refused, setRefused] = useState<WorkshopScene>();
  // Only about the start and the end.
  const first = useRef({ surface: content.surface, startAt, onLeave });

  useEffect(() => {
    if (!host.current) return;
    const { surface, startAt: start, onLeave: leave } = first.current;
    try {
      scene.attach(host.current, exported, surface, start);
    } catch (error) {
      console.error(error);
      // Only this browser knows, once it tries.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRefused(scene);
    }
    const tell = (isPageLeaving: boolean) => {
      const view = scene.controls()?.current();
      if (view) leave(view, isPageLeaving);
    };
    const leavePage = () => tell(true);
    window.addEventListener('pagehide', leavePage);
    return () => {
      window.removeEventListener('pagehide', leavePage);
      tell(false);
      scene.detach();
    };
  }, [scene, exported]);
  useEffect(() => scene.setHandlers(handlers), [scene, handlers]);
  // After the scene is on the page, also when it is put there again.
  useEffect(() => scene.setContent(content), [scene, content]);
  useEffect(() => host.current?.focus(), []);

  return (
    <>
      <div
        ref={host}
        className="terrain-host"
        data-wants-spot={content.wantsSpot}
        tabIndex={0}
        role="application"
        aria-label={text.view}
      />
      {refused === scene && (
        <p role="alert" className="workshop-message">
          {text.failed}
        </p>
      )}
    </>
  );
}
