import { TOOL_ICONS } from '../../constants/toolIcons';
import { text } from '../../text_resources';
import { MarkerSearch, type MarkerSearchProps } from '../sidebar/MarkerSearch';
import { IconButton } from '../ui/IconButton';
import { MapPanel } from './MapPanel';

interface PhoneSearchProps extends MarkerSearchProps {
  onOpenMenu: () => void;
}

/** On small screens: search along the top of the map, and a button that opens the panel. */
export function PhoneSearch({ onOpenMenu, ...search }: PhoneSearchProps) {
  return (
    <MapPanel className="phone-search">
      <MarkerSearch {...search} />
      <IconButton label={text.sidebar.menu} path={TOOL_ICONS.menu} onClick={onOpenMenu} />
    </MapPanel>
  );
}
