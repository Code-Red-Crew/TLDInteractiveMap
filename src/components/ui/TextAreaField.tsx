interface TextAreaFieldProps {
  label: string;
  value: string;
  maxLength?: number;
  onChange: (value: string) => void;
}

export function TextAreaField({ label, value, maxLength, onChange }: TextAreaFieldProps) {
  return (
    <label className="text-field">
      {label}
      <textarea
        rows={4}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
