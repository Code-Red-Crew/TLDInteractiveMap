import type { ReactNode } from 'react';

interface ButtonProps {
  disabled?: boolean;
  /** Accessible name, for when the visible text is not clear on its own. */
  label?: string;
  /** The action that a dialog is for. */
  isPrimary?: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function Button({ disabled, label, isPrimary = false, onClick, children }: ButtonProps) {
  return (
    <button
      type="button"
      className={isPrimary ? 'button is-primary' : 'button'}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
