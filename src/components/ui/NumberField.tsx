import { useState } from 'react';

interface NumberFieldProps {
  label: string;
  value: number;
  step?: number;
  onChange: (value: number) => void;
}

/** Field for a number. Reports it when it is complete: on Enter or when the field is left. */
export function NumberField({ label, value, step = 1, onChange }: NumberFieldProps) {
  // While it is typed, it may be no number yet.
  const [typed, setTyped] = useState<string>();
  const finish = () => {
    if (typed === undefined) return;
    setTyped(undefined);
    const number = Number(typed);
    if (typed.trim() !== '' && Number.isFinite(number) && number !== value) onChange(number);
  };

  return (
    <label className="text-field">
      {label}
      <input
        type="number"
        step={step}
        value={typed ?? value}
        onChange={(event) => setTyped(event.target.value)}
        onBlur={finish}
        onKeyDown={({ key }) => {
          if (key === 'Enter') finish();
        }}
      />
    </label>
  );
}
