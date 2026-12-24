interface ActionLineProps {
  question: string;
  action: string;
  onAction: () => void;
}

/** One quiet line that asks something, with a text button that acts on it. */
export function ActionLine({ question, action, onAction }: ActionLineProps) {
  return (
    <div className="sidebar-line">
      <span>{question}</span>
      <button type="button" className="text-button" onClick={onAction}>
        {action}
      </button>
    </div>
  );
}
