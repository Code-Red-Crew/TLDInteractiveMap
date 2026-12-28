import { useCallback, useEffect, useRef, useState } from 'react';
import { TRAIL_PREVIEW_DELAY } from '../constants/workshop';
import type { TrailPictures } from '../data/trailPictures';
import { WorkshopSurface } from '../enums/WorkshopSurface';
import type { Workplace } from '../types/workshop';
import type { Trail } from '../utils/trails';

interface Preview {
  trails: readonly Trail[];
  surface: WorkshopSurface;
  picture: HTMLCanvasElement;
}

interface TrailPreviewOptions {
  /** Left out where there can be no trails. */
  pictures: TrailPictures | undefined;
  /** The same list until one of them changes. */
  trails: readonly Trail[];
  surface: WorkshopSurface;
  /** A trail follows the pointer. */
  isMoving: boolean;
}

/** Draws the ground of the workshop with the trails as they are now, once they have not changed for a moment. */
export function useTrailPreview({ pictures, trails, surface, isMoving }: TrailPreviewOptions) {
  /** The ground without any trails. */
  const [bare, setBare] = useState<Record<WorkshopSurface, HTMLCanvasElement>>();
  const [hasFailed, setFailed] = useState(false);
  const [preview, setPreview] = useState<Preview>();
  const loading = useRef(false);
  const drawn = useRef<HTMLCanvasElement>(undefined);
  const isEdited = pictures !== undefined && pictures.areChanged(trails);

  const load = useCallback(() => {
    if (!pictures || loading.current) return;
    loading.current = true;
    Promise.all([pictures.drawMap([], true), pictures.drawGround([])])
      .then(([drawing, ground]) => {
        setFailed(false);
        setBare({
          [WorkshopSurface.Drawing]: drawing,
          [WorkshopSurface.Ground]: ground ?? drawing,
        });
      })
      .catch((error: unknown) => {
        console.error(error);
        loading.current = false;
        setFailed(true);
      });
  }, [pictures]);

  // The exported pictures show the trails as they were.
  useEffect(() => {
    if (isEdited) load();
  }, [isEdited, load]);

  const isCurrent = preview?.trails === trails && preview.surface === surface;
  useEffect(() => {
    if (!bare || !pictures || !isEdited || isMoving || isCurrent) return;
    const timer = setTimeout(() => {
      const picture = pictures.drawOver(bare[surface], trails, surface);
      // Each is up to 64 MB: the one before is given back at once. The graphics card has its own copy.
      if (drawn.current) drawn.current.width = 0;
      drawn.current = picture;
      setPreview({ trails, surface, picture });
    }, TRAIL_PREVIEW_DELAY);
    return () => clearTimeout(timer);
  }, [bare, pictures, isEdited, isMoving, isCurrent, trails, surface]);

  /** The ground with its present trails. Undefined while they still change. */
  const settled = (exported: Workplace['surfaces']): TexImageSource | undefined => {
    if (isMoving) return undefined;
    if (!isEdited) return exported[surface];
    return isCurrent ? preview.picture : undefined;
  };

  return { bare, hasFailed, load, settled };
}
