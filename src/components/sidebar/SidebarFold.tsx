import type { ReactNode } from 'react';
import type { SidebarSection } from '../../enums/SidebarSection';
import { text } from '../../text_resources';
import { Foldable } from '../ui/Foldable';

interface SidebarFoldProps {
  section: SidebarSection;
  title: string;
  open: boolean;
  onToggle: (section: SidebarSection) => void;
  /** Buttons beside the heading, while it is open. */
  actions?: ReactNode;
  children: ReactNode;
}

/** A part of the sidebar that the player can fold down to its heading. */
export function SidebarFold({
  section,
  title,
  open,
  onToggle,
  actions,
  children,
}: SidebarFoldProps) {
  return (
    <section className="sidebar-fold">
      <Foldable
        header={
          <>
            <h3>{title}</h3>
            {open && actions}
          </>
        }
        toggleLabel={text.sidebar.toggleSection(title)}
        open={open}
        onToggle={() => onToggle(section)}
      >
        {children}
      </Foldable>
    </section>
  );
}
