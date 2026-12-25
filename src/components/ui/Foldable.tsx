import { useId, type ReactNode } from 'react';

interface FoldableProps {
  header: ReactNode;
  /** Accessible name of the button that opens and closes the content. */
  toggleLabel: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/** Content under a header with an arrow that opens and closes it. */
export function Foldable({ header, toggleLabel, open, onToggle, children }: FoldableProps) {
  const contentId = useId();

  return (
    <div className="collapsible">
      <div className="collapsible-header">
        {header}
        <button
          type="button"
          className="collapsible-toggle"
          aria-label={toggleLabel}
          aria-expanded={open}
          aria-controls={contentId}
          onClick={onToggle}
        />
      </div>
      <div id={contentId} className="collapsible-content" hidden={!open}>
        {children}
      </div>
    </div>
  );
}
