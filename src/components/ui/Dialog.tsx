import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from './Button';

interface DialogProps {
  title: string;
  open: boolean;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

/** Window over the page. The content starts fresh each time it opens. */
export function Dialog({ title, open, closeLabel, onClose, children }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  // Also sent when Escape is pressed. It arrives a little late, so the dialog may already be
  // open again for something else.
  const handleClosed = () => {
    if (!dialog.current?.open) onClose();
  };

  return (
    <dialog ref={dialog} aria-labelledby={titleId} onClose={handleClosed}>
      {open && (
        <>
          <header>
            <h2 id={titleId}>{title}</h2>
            <Button onClick={onClose}>{closeLabel}</Button>
          </header>
          {children}
        </>
      )}
    </dialog>
  );
}
