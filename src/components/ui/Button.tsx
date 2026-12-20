import type { ReactNode } from 'react';

interface ButtonProps {
  disabled?: boolean;
  /** Accessible name, for when the visible text is not clear on its own. */
  label?: string;
  onClick: () => void;
  children: ReactNode;
}

export function Button({ disabled, label, onClick, children }: ButtonProps) {
  return (
    <button
      type="button"
      className="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
