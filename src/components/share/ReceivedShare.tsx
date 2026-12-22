import { useState } from 'react';
import type { Share } from '../../data/share';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';

interface ReceivedShareProps {
  share: Share;
  regionName: string;
  runName: string;
  onAdd: (inAllRuns: boolean) => void;
  onDecline: () => void;
}

/** Shows what a link holds. Nothing is added until the player says so. */
export function ReceivedShare({
  share,
  regionName,
  runName,
  onAdd,
  onDecline,
}: ReceivedShareProps) {
  const [inAllRuns, setInAllRuns] = useState(false);
  const groups = [
    { title: text.share.markers, items: share.markers },
    { title: text.routes.title, items: share.routes },
    { title: text.areas.title, items: share.areas },
  ];

  return (
    <div className="dialog-form">
      <p>{text.share.receivedFor(regionName)}</p>
      {groups.map(
        ({ title, items }) =>
          items.length > 0 && (
            <section key={title} className="received-group">
              <h3>{title}</h3>
              <ul>
                {items.map(({ name }, index) => (
                  // Shared things have no id, and the list never changes.
                  <li key={index}>{name}</li>
                ))}
              </ul>
            </section>
          ),
      )}
      <CheckboxField checked={inAllRuns} onChange={() => setInAllRuns(!inAllRuns)}>
        {text.editor.inAllRuns}
      </CheckboxField>
      <div className="button-row">
        <Button isPrimary onClick={() => onAdd(inAllRuns)}>
          {inAllRuns ? text.share.addToAll : text.share.addTo(runName)}
        </Button>
        <Button onClick={onDecline}>{text.share.decline}</Button>
      </div>
    </div>
  );
}
