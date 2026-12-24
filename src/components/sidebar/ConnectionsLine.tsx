import { text } from '../../text_resources';

interface ConnectionsLineProps {
  /** Of the open region. */
  exitCount: number;
  onOpen: () => void;
}

/** Goes to the world map, with the regions and the ways between them. */
export function ConnectionsLine({ exitCount, onOpen }: ConnectionsLineProps) {
  return (
    <div className="sidebar-line">
      <span>{text.connections.exits(exitCount)}</span>
      <button type="button" className="text-button" aria-label={text.world.map} onClick={onOpen}>
        {text.connections.show}
      </button>
    </div>
  );
}
