import type { Edit } from '../../data/editsSchema';
import { workshopText as text } from '../../text_resources/workshop';
import { itemId } from '../../utils/placedItems';
import { Button } from '../ui/Button';
import { CloseButton } from '../ui/CloseButton';

const nameOf = ({ kind, layer, item }: Edit) =>
  text.changeOf(text.item[layer], item, text.change[kind]);

interface ChangeListProps {
  edits: readonly Edit[];
  /** Those of `edits` that nothing in the exported file fits. */
  stale: readonly Edit[];
  /** Ids of what can be shown. */
  shownIds: ReadonlySet<string>;
  onShow: (id: string) => void;
  onTakeBack: (edits: readonly Edit[]) => void;
}

/** What differs from the exported file. Also the only way back to what was removed. */
export function ChangeList({ edits, stale, shownIds, onShow, onTakeBack }: ChangeListProps) {
  return (
    <>
      {stale.length > 0 && (
        <div className="workshop-stale" role="alert">
          <strong>{text.staleTitle(stale.length)}</strong>
          <p>{text.staleHint}</p>
          <Button onClick={() => onTakeBack(stale)}>{text.dropStale}</Button>
        </div>
      )}
      <details>
        <summary>{text.changesTitle(edits.length)}</summary>
        <ul className="workshop-changes">
          {edits.map((edit) => {
            const id = itemId(edit.layer, edit.item);
            return (
              <li key={id}>
                <button type="button" disabled={!shownIds.has(id)} onClick={() => onShow(id)}>
                  {nameOf(edit)}
                </button>
                <CloseButton
                  label={text.undoChange(nameOf(edit))}
                  onClick={() => onTakeBack([edit])}
                />
              </li>
            );
          })}
        </ul>
      </details>
    </>
  );
}
