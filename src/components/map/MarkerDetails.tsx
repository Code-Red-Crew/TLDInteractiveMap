import { TYPE_GROUPS } from '../../constants/markers';
import type { Marker } from '../../data/schema';
import { text } from '../../text_resources';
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

/** Index card of a marker: what it is, the player's note, and what they can do with it. */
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
      <header>
        <p>{text.marker.kind(text.groups[TYPE_GROUPS[type]], text.types[type])}</p>
        <button
          type="button"
          className="close-button"
          aria-label={text.marker.close}
          onClick={onClose}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </header>
      <strong>{name}</strong>
      {description && <p className="marker-text">{description}</p>}
      {modes && <p>{text.marker.onlyInModes(modes.map((mode) => text.modes[mode]))}</p>}
      {note && <p className="marker-text marker-note">{text.marker.note(note)}</p>}
      <button type="button" className="note-button" onClick={onEdit}>
        {isOwn ? text.marker.edit : note ? text.marker.editNote : text.marker.addNote}
      </button>
      <div className="found-row">
        <CheckboxField checked={isFound} onChange={onToggleFound}>
          {text.marker.found}
        </CheckboxField>
        {isFound && (
          <span className="found-stamp" aria-hidden="true">
            {text.marker.found}
          </span>
        )}
      </div>
      <div className="marker-links">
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
        <button type="button" className="text-button" onClick={onHideType}>
          {text.marker.hideType}
        </button>
      </div>
    </div>
  );
}
