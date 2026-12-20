import type { ReactNode } from 'react';

interface CheckboxFieldProps {
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}

export function CheckboxField({ checked, onChange, children }: CheckboxFieldProps) {
  return (
    <label className="checkbox-field">
      <input type="checkbox" checked={checked} onChange={onChange} />
      {children}
    </label>
  );
}
