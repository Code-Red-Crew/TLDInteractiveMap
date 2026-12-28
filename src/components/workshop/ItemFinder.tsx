import { useState } from 'react';
import { MOST_FOUND } from '../../constants/workshop';
import { text as siteText } from '../../text_resources';
import { workshopText as text } from '../../text_resources/workshop';
import type { PlacedItem } from '../../types/editItem';
import { foldText } from '../../utils/foldText';
import { TextField } from '../ui/TextField';

interface ItemFinderProps {
  placed: readonly PlacedItem[];
  onChoose: (id: string) => void;
}

/** Finds what has a name, by a part of its name or id, or by the type of a marker. */
export function ItemFinder({ placed, onChoose }: ItemFinderProps) {
  const [typed, setTyped] = useState('');
  const wanted = foldText(typed.trim());
  const found =
    wanted === ''
      ? []
      : placed
          .filter(
            ({ item, key }) =>
              item.name !== undefined &&
              (foldText(item.name).includes(wanted) ||
                key.includes(wanted) ||
                (item.marker && foldText(siteText.types[item.marker.type]).includes(wanted))),
          )
          .slice(0, MOST_FOUND);

  return (
    <div>
      <TextField label={text.find} value={typed} onChange={setTyped} />
      {found.length > 0 && (
        <ul className="workshop-changes" aria-label={text.found}>
          {found.map(({ id, item, key, placement: { x, y, height } }) => (
            <li key={id}>
              <button type="button" onClick={() => onChoose(id)}>
                {item.name}
                <small>
                  {key}
                  <br />
                  {text.coordinates(
                    Math.round(x),
                    Math.round(y),
                    height && Math.round(height * 100) / 100,
                  )}
                </small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
