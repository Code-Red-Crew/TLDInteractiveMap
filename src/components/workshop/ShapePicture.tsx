import { useEffect, useRef } from 'react';
import { SHAPE_PICTURE } from '../../constants/workshop';
import type { TerrainModel } from '../../data/terrainSchema';
import type { EditItem } from '../../types/editItem';
import type { Land } from '../../types/space';
import { addParts } from '../../utils/partShapes';
import { ShapeMesh } from '../../utils/shapeMesh';
import { pictureOf } from '../../utils/shapePicture';

interface ShapePictureProps {
  item: EditItem;
  land: Land;
  models: TerrainModel[];
}

/** What an item looks like, seen from a corner. */
export function ShapePicture({ item, land, models }: ShapePictureProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    const mesh = new ShapeMesh();
    addParts(mesh, item.at(item.placement, item.key), { land, models });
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
  }, [item, land, models]);

  return <canvas ref={canvas} width={SHAPE_PICTURE} height={SHAPE_PICTURE} aria-hidden="true" />;
}
