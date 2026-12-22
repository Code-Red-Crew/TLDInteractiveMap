import { CloseButton } from '../ui/CloseButton';
import { MapPanel } from './MapPanel';

interface HighlightBarProps {
  /** What is highlighted. */
  message: string;
  clearLabel: string;
  onClear: () => void;
}

/** Says which markers stand out and why, with a button that ends it. */
export function HighlightBar({ message, clearLabel, onClear }: HighlightBarProps) {
  return (
    <MapPanel className="highlight-bar">
      <span role="status">{message}</span>
      <CloseButton label={clearLabel} onClick={onClear} />
    </MapPanel>
  );
}
