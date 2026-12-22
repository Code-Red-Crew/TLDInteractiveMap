import { text } from '../../text_resources';

interface OfflineSummaryProps {
  savedCount: number;
  totalCount: number;
  onChoose: () => void;
}

/** One line: how many maps work without internet, and a link to choose them. */
export function OfflineSummary({ savedCount, totalCount, onChoose }: OfflineSummaryProps) {
  return (
    <div className="offline-summary">
      <span>{text.offline.summary(savedCount, totalCount)}</span>
      <button
        type="button"
        className="text-button"
        aria-label={text.offline.chooseMaps}
        onClick={onChoose}
      >
        {text.offline.choose}
      </button>
    </div>
  );
}
