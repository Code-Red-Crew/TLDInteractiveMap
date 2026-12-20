interface TextFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  maxLength?: number;
  onChange: (value: string) => void;
}

export function TextField({ label, value, placeholder, maxLength, onChange }: TextFieldProps) {
  return (
    <label className="text-field">
      {label}
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
