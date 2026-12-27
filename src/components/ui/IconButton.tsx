interface IconButtonProps {
  /** Accessible name, also shown as a tooltip. */
  label: string;
  /** SVG path on a 24 by 24 grid. */
  path: string;
  /** Draws the button in the accent colour. */
  isPrimary?: boolean;
  /** Draws the icon with a dashed line, as for things the player draws. */
  isDashed?: boolean;
  /** For a button that opens and closes a panel: whether it is open. */
  isExpanded?: boolean;
  onClick: () => void;
}

/** Square button that shows only an icon. */
export function IconButton({
  label,
  path,
  isPrimary,
  isDashed,
  isExpanded,
  onClick,
}: IconButtonProps) {
  return (
    <button
      type="button"
      className={isPrimary ? 'icon-button is-primary' : 'icon-button'}
      aria-label={label}
      aria-expanded={isExpanded}
      title={label}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" data-dashed={isDashed}>
        <path d={path} />
      </svg>
    </button>
  );
}
