import { text } from '../../text_resources';

interface FeedbackLineProps {
  onOpen: () => void;
}

/** One line that invites the player to send feedback. */
export function FeedbackLine({ onOpen }: FeedbackLineProps) {
  return (
    <div className="sidebar-line">
      <span>{text.feedback.question}</span>
      <button type="button" className="text-button" onClick={onOpen}>
        {text.feedback.open}
      </button>
    </div>
  );
}
