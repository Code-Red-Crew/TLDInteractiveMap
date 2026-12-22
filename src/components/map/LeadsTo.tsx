import type { Connection } from '../../data/schema';
import { text } from '../../text_resources';

interface LeadsToProps {
  connections: readonly Connection[];
  /** Ids of the regions that have a map. */
  openRegionIds: ReadonlySet<string>;
  onOpen: (connection: Connection) => void;
}

/** The regions behind an exit. Those that have a map can be opened. */
export function LeadsTo({ connections, openRegionIds, onOpen }: LeadsToProps) {
  return (
    <ul className="leads-to" aria-label={text.connections.leadsTo}>
      {connections.map((connection) => {
        const { region, name, through } = connection;
        return (
          <li key={region}>
            {openRegionIds.has(region) ? (
              <button type="button" className="text-button" onClick={() => onOpen(connection)}>
                {text.connections.open(name)}
              </button>
            ) : (
              <span>{text.connections.noMap(name)}</span>
            )}
            {through.length > 0 && <small>{text.connections.through(through)}</small>}
          </li>
        );
      })}
    </ul>
  );
}
