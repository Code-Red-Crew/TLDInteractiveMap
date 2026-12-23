import type { Marker } from '../../data/schema';
import { text } from '../../text_resources';
import { GoButton } from '../ui/GoButton';

interface DoorLinkProps {
  opens: Marker['opens'];
  onOpen: () => void;
}

/** Goes through a door: to the map outside, or to the region or building behind it. */
export function DoorLink({ opens, onOpen }: DoorLinkProps) {
  const label = () => {
    if (opens?.name) return text.connections.open(opens.name);
    return opens && !opens.place ? text.interior.goThrough : text.interior.goOutside;
  };

  return <GoButton label={label()} onClick={onOpen} />;
}
