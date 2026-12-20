interface SelectOption<T extends string> {
  id: T;
  name: string;
}

interface SelectFieldProps<T extends string> {
  label: string;
  options: readonly SelectOption<T>[];
  value: T;
  onChange: (id: T) => void;
}

export function SelectField<T extends string>({
  label,
  options,
  value,
  onChange,
}: SelectFieldProps<T>) {
  const select = (id: string) => {
    const option = options.find((o) => o.id === id);
    if (option) onChange(option.id);
  };

  return (
    <label className="select-field">
      {label}
      <select value={value} onChange={(e) => select(e.target.value)}>
        {options.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
