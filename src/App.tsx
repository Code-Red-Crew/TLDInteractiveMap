import { lazy, Suspense, useState } from 'react';
import { MapView } from './components/map/MapView';
import { MarkerFilter } from './components/sidebar/MarkerFilter';
import { ModeSelect } from './components/sidebar/ModeSelect';
import { Sidebar } from './components/sidebar/Sidebar';
import { SelectField } from './components/ui/SelectField';
import { MARKER_TYPES } from './constants/markers';
import { ALL_MODES } from './constants/modes';
import { regions } from './data/regions';
import { useToggleSet } from './hooks/useToggleSet';
import { text } from './text_resources';
import type { ModeFilter } from './types/filters';
import { markersInMode, markersOfTypes } from './utils/markers';

// Developers only: the live site is built without this code.
const PlacementTool = import.meta.env.DEV
  ? lazy(async () => ({
      default: (await import('./components/placement/PlacementTool')).PlacementTool,
    }))
  : null;

export function App() {
  const [regionId, setRegionId] = useState(regions[0]?.id);
  const [mode, setMode] = useState<ModeFilter>(ALL_MODES);
  const { selected: visible, toggle } = useToggleSet(MARKER_TYPES);
  const region = regions.find((r) => r.id === regionId);

  if (!region) return <p>{text.app.noRegions}</p>;

  const markers = markersInMode(region.markers, mode);

  return (
    <div className="app">
      <Sidebar>
        <SelectField
          label={text.sidebar.region}
          options={regions}
          value={region.id}
          onChange={setRegionId}
        />
        <ModeSelect value={mode} onChange={setMode} />
        <MarkerFilter markers={markers} visible={visible} onToggle={toggle} />
      </Sidebar>
      <MapView key={region.id} image={region.image} markers={markersOfTypes(markers, visible)}>
        {PlacementTool && (
          <Suspense>
            <PlacementTool region={region} />
          </Suspense>
        )}
      </MapView>
    </div>
  );
}
