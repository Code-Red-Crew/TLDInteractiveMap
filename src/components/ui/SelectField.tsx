import { SelectMenu, type SelectMenuProps } from './SelectMenu';

/** Dropdown with its label above it. */
export function SelectField<T extends string>({
  label,
  options,
  value,
  onChange,
}: SelectMenuProps<T>) {
  return (
    <div className="select-field">
      {/* The button has the label as its name already. */}
      <span aria-hidden="true">{label}</span>
      <SelectMenu label={label} options={options} value={value} onChange={onChange}>
        <span className="select-value">{options.find(({ id }) => id === value)?.name}</span>
      </SelectMenu>
    </div>
  );
}
