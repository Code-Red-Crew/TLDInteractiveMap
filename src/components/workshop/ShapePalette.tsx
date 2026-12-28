import { useMemo, useState } from 'react';
import { SHAPE_LAYERS, SHAPES_PER_PAGE } from '../../constants/workshop';
import { EditLayer } from '../../enums/EditLayer';
import { workshopText as text } from '../../text_resources/workshop';
import type { EditItem } from '../../types/editItem';
import type { Workplace } from '../../types/workshop';
import { itemName } from '../../utils/workshopObjects';
import { Button } from '../ui/Button';
import { SelectField } from '../ui/SelectField';
import { ShapePicture } from './ShapePicture';

interface ShapePaletteProps {
  place: Pick<Workplace, 'items' | 'land' | 'models'>;
  onChoose: (item: EditItem) => void;
}

/** Every shape of the open map or floor once, to place another one like it. */
export function ShapePalette({ place, onChoose }: ShapePaletteProps) {
  const { items, land, models } = place;
  const shapes = useMemo(() => {
    const byLayer = new Map<EditLayer, Map<string, EditItem>>();
    for (const item of items) {
      const looks = byLayer.get(item.layer) ?? new Map<string, EditItem>();
      if (!looks.has(item.look)) looks.set(item.look, item);
      byLayer.set(item.layer, looks);
    }
    return byLayer;
  }, [items]);
  const layers = SHAPE_LAYERS.filter((layer) => shapes.has(layer));
  const [chosenLayer, setLayer] = useState<EditLayer>();
  const [page, setPage] = useState(0);
  const layer = chosenLayer ?? layers[0];
  if (!layer) return null;

  const all = [...(shapes.get(layer)?.values() ?? [])];
  const pages = Math.ceil(all.length / SHAPES_PER_PAGE);
  return (
    <div className="workshop-palette">
      <SelectField
        label={text.shapesOf}
        options={layers.map((id) => ({ id, name: text.layers[id] }))}
        value={layer}
        onChange={(id) => {
          setLayer(id);
          setPage(0);
        }}
      />
      <ul>
        {all.slice(page * SHAPES_PER_PAGE, (page + 1) * SHAPES_PER_PAGE).map((item) => (
          <li key={item.look}>
            <button
              type="button"
              aria-label={text.placeShape(itemName(item))}
              title={itemName(item)}
              onClick={() => onChoose(item)}
            >
              <ShapePicture item={item} land={land} models={models} />
            </button>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <div className="workshop-row">
          <Button disabled={page === 0} onClick={() => setPage(page - 1)}>
            {text.previousPage}
          </Button>
          <span>{text.page(page + 1, pages)}</span>
          <Button disabled={page + 1 === pages} onClick={() => setPage(page + 1)}>
            {text.nextPage}
          </Button>
        </div>
      )}
    </div>
  );
}
