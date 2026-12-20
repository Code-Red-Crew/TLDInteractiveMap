import { useEffect, useRef, type ReactNode } from 'react';

interface CheckboxFieldProps {
  checked: boolean;
  /** Shows the "partly selected" state. */
  indeterminate?: boolean;
  onChange: () => void;
  children: ReactNode;
}

export function CheckboxField({
  checked,
  indeterminate = false,
  onChange,
  children,
}: CheckboxFieldProps) {
  const input = useRef<HTMLInputElement>(null);

  // `indeterminate` exists only as a DOM property, not as an HTML attribute.
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label className="checkbox-field">
      <input ref={input} type="checkbox" checked={checked} onChange={onChange} />
      {children}
    </label>
  );
}
