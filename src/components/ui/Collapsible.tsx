import { useId, useState, type ReactNode } from 'react';

interface CollapsibleProps {
  header: ReactNode;
  /** Accessible name of the button that opens and closes the content. */
  toggleLabel: string;
  children: ReactNode;
}

export function Collapsible({ header, toggleLabel, children }: CollapsibleProps) {
  const [open, setOpen] = useState(false);
  const contentId = useId();

  return (
    <div className="collapsible">
      <div className="collapsible-header">
        {header}
        <button
          type="button"
          aria-label={toggleLabel}
          aria-expanded={open}
          aria-controls={contentId}
          onClick={() => setOpen(!open)}
        />
      </div>
      <div id={contentId} className="collapsible-content" hidden={!open}>
        {children}
      </div>
    </div>
  );
}
