import type { Marker } from '../../data/schema';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';
import { CopyButton } from '../ui/CopyButton';

interface MarkerDetailsProps {
  marker: Marker;
  isFound: boolean;
  onToggleFound: () => void;
  onClose: () => void;
}

export function MarkerDetails({
  marker: { name, type, description, modes },
  isFound,
  onToggleFound,
  onClose,
}: MarkerDetailsProps) {
  return (
    <div className="marker-details">
      <strong>{name}</strong>
      <p>{text.types[type]}</p>
      {description && <p>{description}</p>}
      {modes && <p>{text.marker.onlyInModes(modes.map((mode) => text.modes[mode]))}</p>}
      <CheckboxField checked={isFound} onChange={onToggleFound}>
        {text.marker.found}
      </CheckboxField>
      <div className="marker-actions">
        {/* The address always points to the open marker. */}
        <CopyButton
          value={window.location.href}
          label={text.marker.copyLink}
          copiedMessage={text.marker.linkCopied}
          failedMessage={text.marker.linkCopyFailed}
        />
        <Button onClick={onClose}>{text.marker.close}</Button>
      </div>
    </div>
  );
}
