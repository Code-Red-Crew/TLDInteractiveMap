import type { Connection } from '../../data/schema';
import { text } from '../../text_resources';
import { GoButton } from '../ui/GoButton';

interface LeadsToProps {
  connections: readonly Connection[];
  /** Ids of the regions that have a map. */
  openRegionIds: ReadonlySet<string>;
  onOpen: (connection: Connection) => void;
  /** Plain links, for a list of many exits. */
  isCompact?: boolean;
}

/** The regions behind an exit. Those that have a map can be opened. */
export function LeadsTo({ connections, openRegionIds, onOpen, isCompact = false }: LeadsToProps) {
  return (
    <ul className="leads-to" aria-label={text.connections.leadsTo}>
      {connections.map((connection) => {
        const { region, name, through } = connection;
        const label = text.connections.open(name);
        const way = through.length > 0 ? text.connections.through(through) : undefined;
        const open = () => onOpen(connection);

        if (openRegionIds.has(region) && !isCompact) {
          return (
            <li key={region}>
              <GoButton label={label} detail={way} onClick={open} />
            </li>
          );
        }
        return (
          <li key={region}>
            {openRegionIds.has(region) ? (
              <button type="button" className="text-button" onClick={open}>
                {label}
              </button>
            ) : (
              <span>{text.connections.noMap(name)}</span>
            )}
            {way && <small>{way}</small>}
          </li>
        );
      })}
    </ul>
  );
}
