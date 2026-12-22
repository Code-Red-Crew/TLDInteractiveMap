import { useState } from 'react';
import { Button } from './Button';

interface CopyButtonProps {
  value: string;
  label: string;
  copiedMessage: string;
  failedMessage: string;
  disabled?: boolean;
  isPrimary?: boolean;
}

export function CopyButton({
  value,
  label,
  copiedMessage,
  failedMessage,
  disabled,
  isPrimary,
}: CopyButtonProps) {
  const [result, setResult] = useState<{ value: string; message: string }>();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setResult({ value, message: copiedMessage });
    } catch {
      setResult({ value, message: failedMessage });
    }
  };

  return (
    <div className="copy-button">
      <Button disabled={disabled} isPrimary={isPrimary} onClick={copy}>
        {label}
      </Button>
      {/* Hidden again once the value changes, because the copy is then out of date. */}
      <span role="status">{result?.value === value && result.message}</span>
    </div>
  );
}
