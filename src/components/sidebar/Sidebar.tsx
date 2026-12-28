import { useId, type ReactNode } from 'react';
import { useVerticalSwipe } from '../../hooks/useVerticalSwipe';
import { text } from '../../text_resources';
import { DataUse } from '../app/DataUse';

interface SidebarProps {
  /** Main heading of the page, for screen readers and search engines. */
  heading: string;
  /** Matters only on small screens. On larger ones the content is always shown. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Shown in the header of the panel on small screens, where the content starts hidden. */
  summary: ReactNode;
  children: ReactNode;
}

/** Column beside the map. On small screens, a panel that slides up over it. */
export function Sidebar({ heading, open, onOpenChange, summary, children }: SidebarProps) {
  const contentId = useId();
  const swipe = useVerticalSwipe((direction) => onOpenChange(direction === 'up'));

  return (
    <aside className="sidebar" data-open={open}>
      <header {...swipe}>
        <h1 className="visually-hidden">{heading}</h1>
        <div className="sidebar-summary">{summary}</div>
        <button
          type="button"
          className="sidebar-toggle"
          aria-label={text.sidebar.toggle}
          aria-expanded={open}
          aria-controls={contentId}
          onClick={() => onOpenChange(!open)}
        />
      </header>
      <div id={contentId} className="sidebar-content">
        {children}
        <footer className="legal">
          <p>{text.app.disclaimer}</p>
          <p>{text.app.trademark}</p>
          <p>{text.app.ownership}</p>
          <DataUse />
        </footer>
      </div>
    </aside>
  );
}
