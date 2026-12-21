import { TOOL_ICONS } from '../../constants/toolIcons';
import type { Region } from '../../data/schema';
import { text } from '../../text_resources';
import { MarkerSearch } from '../sidebar/MarkerSearch';
import { IconButton } from '../ui/IconButton';
import { MapPanel } from './MapPanel';

interface PhoneSearchProps {
  regions: readonly Region[];
  onSelect: (regionId: string, markerId: string) => void;
  onOpenMenu: () => void;
}

/** On small screens: search along the top of the map, and a button that opens the panel. */
export function PhoneSearch({ regions, onSelect, onOpenMenu }: PhoneSearchProps) {
  return (
    <MapPanel className="phone-search">
      <MarkerSearch regions={regions} onSelect={onSelect} />
      <IconButton label={text.sidebar.menu} path={TOOL_ICONS.menu} onClick={onOpenMenu} />
    </MapPanel>
  );
}
