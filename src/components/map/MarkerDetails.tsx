import type { Marker } from '../../data/schema';
import { text } from '../../text_resources';

interface MarkerDetailsProps {
  marker: Marker;
}

export function MarkerDetails({ marker: { name, type, description, modes } }: MarkerDetailsProps) {
  return (
    <div className="marker-details">
      <strong>{name}</strong>
      <p>{text.types[type]}</p>
      {description && <p>{description}</p>}
      {modes && <p>{text.marker.onlyInModes(modes.map((mode) => text.modes[mode]))}</p>}
    </div>
  );
}
