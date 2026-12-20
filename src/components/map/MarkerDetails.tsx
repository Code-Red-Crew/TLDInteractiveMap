import type { Marker } from '../../data/schema';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';
import { CopyButton } from '../ui/CopyButton';

interface MarkerDetailsProps {
  marker: Marker;
  /** The player added it. */
  isOwn: boolean;
  note: string | undefined;
  isFound: boolean;
  onToggleFound: () => void;
  onEdit: () => void;
  onHideType: () => void;
  onClose: () => void;
}

export function MarkerDetails({
  marker: { name, type, description, modes },
  isOwn,
  note,
  isFound,
  onToggleFound,
  onEdit,
  onHideType,
  onClose,
}: MarkerDetailsProps) {
  return (
    <div className="marker-details">
      <strong>{name}</strong>
      <p>{text.types[type]}</p>
      {description && <p className="marker-text">{description}</p>}
      {modes && <p>{text.marker.onlyInModes(modes.map((mode) => text.modes[mode]))}</p>}
      {note && <p className="marker-text">{text.marker.note(note)}</p>}
      <CheckboxField checked={isFound} onChange={onToggleFound}>
        {text.marker.found}
      </CheckboxField>
      <div className="marker-actions">
        {/* Nobody else has the player's own markers, so a link to one would not work. */}
        {!isOwn && (
          <CopyButton
            // The address always points to the open marker.
            value={window.location.href}
            label={text.marker.copyLink}
            copiedMessage={text.marker.linkCopied}
            failedMessage={text.marker.linkCopyFailed}
          />
        )}
        <Button onClick={onEdit}>
          {isOwn ? text.marker.edit : note ? text.marker.editNote : text.marker.addNote}
        </Button>
        <Button onClick={onHideType}>{text.marker.hideType}</Button>
        <Button onClick={onClose}>{text.marker.close}</Button>
      </div>
    </div>
  );
}
