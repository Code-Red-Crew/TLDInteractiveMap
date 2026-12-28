import { useEffect, useRef } from 'react';
import { SHAPE_PICTURE } from '../../constants/workshop';
import type { TerrainModel } from '../../data/terrainSchema';
import type { Land } from '../../types/space';
import { addParts } from '../../utils/partShapes';
import { shapeMaker, type PaletteShape } from '../../utils/shapeData';
import { ShapeMesh } from '../../utils/shapeMesh';
import { pictureOf } from '../../utils/shapePicture';

interface ShapePictureProps {
  shape: PaletteShape;
  land: Land;
}

function drawShape(context: CanvasRenderingContext2D, { id, data }: PaletteShape, land: Land) {
  const models: TerrainModel[] = [];
  const item = shapeMaker(models)(id, data(), undefined, land.metresPerPixel);
  const mesh = new ShapeMesh();
  addParts(mesh, item.at(item.placement, id), { land, models });
  context.clearRect(0, 0, SHAPE_PICTURE, SHAPE_PICTURE);
  for (const { corners, color } of pictureOf(mesh.data(), SHAPE_PICTURE)) {
    const [a, b, c] = corners;
    context.beginPath();
    context.moveTo(a.x, a.y);
    context.lineTo(b.x, b.y);
    context.lineTo(c.x, c.y);
    context.closePath();
    context.fillStyle = color;
    context.fill();
    // Without it the paper shines through between two sides.
    context.strokeStyle = color;
    context.lineWidth = 0.6;
    context.stroke();
  }
}

/** What a shape looks like, seen from a corner. Drawn when it comes into view: a map has hundreds. */
export function ShapePicture({ shape, land }: ShapePictureProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context) return;
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
        seen.disconnect();
        drawShape(context, shape, land);
      },
      { rootMargin: `${SHAPE_PICTURE}px` },
    );
    seen.observe(element);
    return () => seen.disconnect();
  }, [shape, land]);

  return <canvas ref={canvas} width={SHAPE_PICTURE} height={SHAPE_PICTURE} aria-hidden="true" />;
}
