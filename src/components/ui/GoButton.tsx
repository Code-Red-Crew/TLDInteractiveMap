interface GoButtonProps {
  label: string;
  /** A smaller line under the label. */
  detail?: string;
  onClick: () => void;
}

/** The main button of a card, with an arrow: it takes the player to another place. */
export function GoButton({ label, detail, onClick }: GoButtonProps) {
  return (
    <button type="button" className="go-button" onClick={onClick}>
      <span>
        {label}
        {detail && <small>{detail}</small>}
      </span>
    </button>
  );
}
