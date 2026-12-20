interface LineIconProps {
  /** SVG path on a 24 by 24 grid. */
  path: string;
  color: string;
}

/** Round badge with an icon. Decorative: the text beside it must say what it means. */
export function LineIcon({ path, color }: LineIconProps) {
  return (
    <span className="line-icon" style={{ background: color }} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={path} />
      </svg>
    </span>
  );
}
