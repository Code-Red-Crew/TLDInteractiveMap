import type { Marker } from '../../data/schema';
import { text } from '../../text_resources';

interface DoorLinkProps {
  opens: Marker['opens'];
  onOpen: () => void;
}

/** Goes through a door: to the map outside, or to the region or building behind it. */
export function DoorLink({ opens, onOpen }: DoorLinkProps) {
  const label = () => {
    if (opens?.name) return text.interior.goTo(opens.name);
    return opens && !opens.place ? text.interior.goThrough : text.interior.goOutside;
  };

  return (
    <button type="button" className="door-link" onClick={onOpen}>
      {label()}
    </button>
  );
}
