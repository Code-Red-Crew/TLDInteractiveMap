import { useId, type ReactNode } from 'react';
import { useVerticalSwipe } from '../../hooks/useVerticalSwipe';
import { text } from '../../text_resources';

interface SidebarProps {
  /** Matters only on small screens. On larger ones the content is always shown. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

/** Column beside the map. On small screens, a panel that slides up over it. */
export function Sidebar({ open, onOpenChange, children }: SidebarProps) {
  const contentId = useId();
  const swipe = useVerticalSwipe((direction) => onOpenChange(direction === 'up'));

  return (
    <aside className="sidebar" data-open={open}>
      <header {...swipe}>
        <h1>{text.app.title}</h1>
        <button
          type="button"
          className="sidebar-toggle"
          aria-expanded={open}
          aria-controls={contentId}
          onClick={() => onOpenChange(!open)}
        >
          {text.sidebar.toggle}
        </button>
      </header>
      <div id={contentId} className="sidebar-content">
        {children}
        <footer className="legal">
          <p>{text.app.disclaimer}</p>
          <p>{text.app.trademark}</p>
        </footer>
      </div>
    </aside>
  );
}
