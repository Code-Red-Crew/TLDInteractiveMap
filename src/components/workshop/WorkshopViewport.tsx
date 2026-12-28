import { useEffect, useRef, useState } from 'react';
import { workshopText as text } from '../../text_resources/workshop';
import type { WorkshopObject } from '../../types/workshop';
import type { WorkshopContent, WorkshopHandlers, WorkshopScene } from './WorkshopScene';

interface WorkshopViewportProps {
  scene: WorkshopScene;
  /** Everything as it was exported. */
  exported: readonly WorkshopObject[];
  content: WorkshopContent;
  handlers: WorkshopHandlers;
}

/** Puts the 3D view of the workshop on the page and tells it what changes. */
export function WorkshopViewport({ scene, exported, content, handlers }: WorkshopViewportProps) {
  const host = useRef<HTMLDivElement>(null);
  const [refused, setRefused] = useState<WorkshopScene>();
  const firstSurface = useRef(content.surface);

  useEffect(() => {
    if (!host.current) return;
    try {
      scene.attach(host.current, exported, firstSurface.current);
    } catch (error) {
      console.error(error);
      // Only this browser knows, once it tries.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRefused(scene);
    }
    return () => scene.detach();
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
