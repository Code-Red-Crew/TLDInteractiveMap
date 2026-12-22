interface CloseButtonProps {
  label: string;
  onClick: () => void;
}

/** A cross in the corner of a card or sheet. */
export function CloseButton({ label, onClick }: CloseButtonProps) {
  return (
    <button type="button" className="close-button" aria-label={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 5l14 14M19 5L5 19" />
      </svg>
    </button>
  );
}
