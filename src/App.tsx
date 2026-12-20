import { lazy, Suspense, useState } from 'react';
import { MapView } from './components/map/MapView';
import { MarkerFilter } from './components/sidebar/MarkerFilter';
import { MarkerSearch } from './components/sidebar/MarkerSearch';
import { ModeSelect } from './components/sidebar/ModeSelect';
import { Sidebar } from './components/sidebar/Sidebar';
import { SelectField } from './components/ui/SelectField';
import { MARKER_TYPES } from './constants/markers';
import { ALL_MODES } from './constants/modes';
import { regions } from './data/regions';
import { useSelection } from './hooks/useSelection';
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
  const { selection, select, clearMarker } = useSelection(regions);
  const [mode, setMode] = useState<ModeFilter>(ALL_MODES);
  const { selected: visible, toggle } = useToggleSet(MARKER_TYPES);

  if (!selection) return <p>{text.app.noRegions}</p>;

  const { region, marker: selected } = selection;
  const markers = markersInMode(region.markers, mode);
  const filtered = markersOfTypes(markers, visible);
  // A linked marker is shown even when the filters hide it.
  const shown = selected && !filtered.includes(selected) ? [...filtered, selected] : filtered;

  return (
    <div className="app">
      <Sidebar>
        <MarkerSearch regions={regions} onSelect={select} />
        <SelectField
          label={text.sidebar.region}
          options={regions}
          value={region.id}
          onChange={(id) => select(id)}
        />
        <ModeSelect value={mode} onChange={setMode} />
        <MarkerFilter markers={markers} visible={visible} onToggle={toggle} />
      </Sidebar>
      <MapView
        key={region.id}
        image={region.image}
        markers={shown}
        selected={selected}
        onSelect={(marker) => select(region.id, marker.id)}
        onClose={clearMarker}
      >
        {PlacementTool && (
          <Suspense>
            <PlacementTool region={region} />
          </Suspense>
        )}
      </MapView>
    </div>
  );
}
