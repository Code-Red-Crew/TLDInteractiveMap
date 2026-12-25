import { useState, type ReactNode } from 'react';
import { Foldable } from './Foldable';

interface CollapsibleProps {
  header: ReactNode;
  /** Accessible name of the button that opens and closes the content. */
  toggleLabel: string;
  children: ReactNode;
}

/** A `Foldable` that starts closed each time it is shown. */
export function Collapsible(props: CollapsibleProps) {
  const [open, setOpen] = useState(false);

  return <Foldable {...props} open={open} onToggle={() => setOpen(!open)} />;
}
