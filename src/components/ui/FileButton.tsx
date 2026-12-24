import { useRef, type ChangeEvent, type ReactNode } from 'react';
import { Button } from './Button';

interface FileButtonProps {
  /** File types to offer, such as ".json". Left out: every file. */
  accept?: string;
  onSelect: (file: File) => void;
  children: ReactNode;
}

/** Button that asks for a file. */
export function FileButton({ accept, onSelect, children }: FileButtonProps) {
  const input = useRef<HTMLInputElement>(null);

  const select = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Without this, choosing the same file again would do nothing.
    event.target.value = '';
    if (file) onSelect(file);
  };

  return (
    <>
      <Button onClick={() => input.current?.click()}>{children}</Button>
      <input ref={input} type="file" accept={accept} hidden onChange={select} />
    </>
  );
}
