import type { ReactNode } from 'react';
import { text } from '../../text_resources';

interface SidebarProps {
  children: ReactNode;
}

export function Sidebar({ children }: SidebarProps) {
  return (
    <aside className="sidebar">
      <h1>{text.app.title}</h1>
      {children}
      <footer className="legal">
        <p>{text.app.disclaimer}</p>
        <p>{text.app.trademark}</p>
      </footer>
    </aside>
  );
}
