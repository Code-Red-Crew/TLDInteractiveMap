import type { ReactNode } from 'react';

interface ButtonProps {
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function Button({ disabled, onClick, children }: ButtonProps) {
  return (
    <button type="button" className="button" disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
