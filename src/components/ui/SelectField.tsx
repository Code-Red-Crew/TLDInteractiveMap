interface SelectOption {
  id: string;
  name: string;
}

interface SelectFieldProps {
  label: string;
  options: readonly SelectOption[];
  value: string;
  onChange: (id: string) => void;
}

export function SelectField({ label, options, value, onChange }: SelectFieldProps) {
  return (
    <label className="select-field">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
