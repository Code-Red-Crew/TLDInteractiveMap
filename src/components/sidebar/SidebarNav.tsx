import { text } from '../../text_resources';

interface SidebarNavProps {
  onOpenRuns: () => void;
  onOpenBackup: () => void;
  /** Left out when there is nothing of the player's to share. */
  onShare?: () => void;
  /** For larger screens, where the sidebar is beside the map. */
  onHide: () => void;
}

/** Row of tabs at the top of the sidebar. The map is always open; the others open dialogs. */
export function SidebarNav({ onOpenRuns, onOpenBackup, onShare, onHide }: SidebarNavProps) {
  return (
    <nav className="sidebar-nav" aria-label={text.nav.label}>
      <span aria-current="page">{text.nav.map}</span>
      <button type="button" onClick={onOpenRuns}>
        {text.nav.runs}
      </button>
      {onShare && (
        <button type="button" aria-label={text.share.open} onClick={onShare}>
          {text.nav.share}
        </button>
      )}
      <button type="button" onClick={onOpenBackup}>
        {text.nav.backup}
      </button>
      <button
        type="button"
        className="sidebar-hide"
        aria-label={text.sidebar.hide}
        onClick={onHide}
      >
        {text.sidebar.hideShort}
      </button>
    </nav>
  );
}
