import { useId } from 'react';

interface SegmentedOption<T extends string> {
  id: T;
  name: string;
  /** Shown after the name, such as a count. */
  detail?: string;
}

interface SegmentedFieldProps<T extends string> {
  label: string;
  /** Keeps the label for screen readers only, where the options speak for themselves. */
  hideLabel?: boolean;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (id: T) => void;
}

/** A row of options of which one is chosen. Radio buttons drawn as tabs. */
export function SegmentedField<T extends string>({
  label,
  hideLabel = false,
  options,
  value,
  onChange,
}: SegmentedFieldProps<T>) {
  const name = useId();

  return (
    <fieldset className="segmented-field">
      <legend className={hideLabel ? 'visually-hidden' : undefined}>{label}</legend>
      {options.map((option) => (
        <label key={option.id}>
          <input
            type="radio"
            name={name}
            value={option.id}
            checked={option.id === value}
            onChange={() => onChange(option.id)}
          />
          <span>
            {option.name}
            {option.detail && <small>{option.detail}</small>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
