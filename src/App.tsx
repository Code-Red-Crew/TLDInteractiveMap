import { useState } from 'react';
import { MapView } from './components/map/MapView';
import { CategoryFilter } from './components/sidebar/CategoryFilter';
import { Sidebar } from './components/sidebar/Sidebar';
import { SelectField } from './components/ui/SelectField';
import { MARKER_CATEGORIES } from './constants/markers';
import { regions } from './data/regions';
import { useToggleSet } from './hooks/useToggleSet';
import { text } from './text_resources';

export function App() {
  const [regionId, setRegionId] = useState(regions[0]?.id);
  const { selected: visible, toggle } = useToggleSet(MARKER_CATEGORIES);
  const region = regions.find((r) => r.id === regionId);

  if (!region) return <p>{text.app.noRegions}</p>;

  return (
    <div className="app">
      <Sidebar>
        <SelectField
          label={text.sidebar.region}
          options={regions}
          value={region.id}
          onChange={setRegionId}
        />
        <CategoryFilter markers={region.markers} visible={visible} onToggle={toggle} />
      </Sidebar>
      <MapView key={region.id} region={region} visible={visible} />
    </div>
  );
}
