import { useEffect, useMemo, useState } from 'react';
import { regions } from '../../data/regions';
import { loadInteriorIds, loadShapes, type ShapeSource } from '../../data/workshopSource';
import { EditedFile } from '../../enums/EditedFile';
import type { EditLayer } from '../../enums/EditLayer';
import { workshopText as text } from '../../text_resources/workshop';
import type { Workplace } from '../../types/workshop';
import { paletteOf, type PaletteShape } from '../../utils/shapeData';
import { SelectField } from '../ui/SelectField';
import { ShapePicture } from './ShapePicture';

const here = 'here';
const all = 'all';
const sourceId = ({ kind, id }: ShapeSource) => `${kind}/${id}`;

const nameOf = ({ name, layer, id }: PaletteShape) =>
  name ?? text.itemName(text.item[layer], text.shapeName(id.slice(id.indexOf('/') + 1)));

interface ShapePaletteProps {
  place: Pick<Workplace, 'items' | 'land' | 'models'>;
  onChoose: (shape: PaletteShape) => void;
}

/** Every shape of the open map or floor once, or of another map or building, to place one like it. */
export function ShapePalette({ place, onChoose }: ShapePaletteProps) {
  const { items, land, models } = place;
  const [from, setFrom] = useState(here);
  const [layer, setLayer] = useState<EditLayer | typeof all>(all);
  const [interiorIds, setInteriorIds] = useState<readonly string[]>([]);
  /** Those of other maps, by the ids of these. Undefined while they load. */
  const [loaded, setLoaded] = useState<ReadonlyMap<string, readonly PaletteShape[]>>(new Map());
  const [hasFailed, setFailed] = useState(false);

  const own = useMemo(
    () => paletteOf(items, models, land.metresPerPixel, true),
    [items, models, land],
  );
  useEffect(() => {
    loadInteriorIds().then(setInteriorIds, (error: unknown) => console.error(error));
  }, []);
  const sources = useMemo(
    () => [
      ...regions.map(({ id, name }) => ({
        source: { kind: EditedFile.Regions, id },
        name: text.fromMap(name),
      })),
      ...interiorIds.map((id) => ({
        source: { kind: EditedFile.Interiors, id },
        name: text.fromBuilding(id),
      })),
    ],
    [interiorIds],
  );

  const choose = (id: string) => {
    setFrom(id);
    setLayer(all);
    setFailed(false);
    const source = sources.find((one) => sourceId(one.source) === id)?.source;
    if (!source || loaded.has(id)) return;
    loadShapes(source).then(
      (shapes) => setLoaded((before) => new Map(before).set(id, shapes)),
      (error: unknown) => {
        console.error(error);
        setFailed(true);
      },
    );
  };

  const shapes = from === here ? own : loaded.get(from);
  const layers = [...new Set(shapes?.map((shape) => shape.layer))];
  const shown = shapes?.filter((shape) => layer === all || shape.layer === layer);
  return (
    <div className="workshop-palette">
      <SelectField
        label={text.shapesFrom}
        options={[
          { id: here, name: text.fromHere },
          ...sources.map(({ source, name }) => ({ id: sourceId(source), name })),
        ]}
        value={from}
        onChange={choose}
      />
      <SelectField
        label={text.shapesOf}
        options={[
          { id: all, name: text.allShapes },
          ...layers.map((id) => ({ id, name: text.shapeLayers[id] })),
        ]}
        value={layer}
        onChange={setLayer}
      />
      <p role="status">
        {shown ? text.shapeCount(shown.length) : hasFailed ? text.failed : text.loadingShapes}
      </p>
      <ul aria-label={text.shapes}>
        {shown?.map((shape) => (
          <li key={shape.id}>
            <button
              type="button"
              aria-label={text.placeShape(nameOf(shape))}
              title={nameOf(shape)}
              onClick={() => onChoose(shape)}
            >
              <ShapePicture shape={shape} land={land} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
