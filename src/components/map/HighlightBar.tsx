import { CloseButton } from '../ui/CloseButton';
import { MapPanel } from './MapPanel';

interface HighlightBarProps {
  /** What is highlighted, or what to know about the markers. */
  message: string;
  /** The button that ends it. Left out when the player cannot. */
  clear?: { label: string; onClear: () => void };
}

/** Says something about the markers that are shown, such as which stand out and why. */
export function HighlightBar({ message, clear }: HighlightBarProps) {
  return (
    <MapPanel className={clear ? 'highlight-bar' : 'highlight-bar is-note'}>
      <span role="status">{message}</span>
      {clear && <CloseButton label={clear.label} onClick={clear.onClear} />}
    </MapPanel>
  );
}
