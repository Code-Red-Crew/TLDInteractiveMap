import { lazy, Suspense, useState } from 'react';
import { MapView } from './components/map/MapView';
import { FoundProgress } from './components/sidebar/FoundProgress';
import { MarkerFilter } from './components/sidebar/MarkerFilter';
import { MarkerSearch } from './components/sidebar/MarkerSearch';
import { ModeSelect } from './components/sidebar/ModeSelect';
import { Sidebar } from './components/sidebar/Sidebar';
import { SelectField } from './components/ui/SelectField';
import { MARKER_TYPES } from './constants/markers';
import { ALL_MODES } from './constants/modes';
import { regions } from './data/regions';
import type { Marker } from './data/schema';
import { useFoundMarkers } from './hooks/useFoundMarkers';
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
  const { found, isSaved, toggleFound, resetFound } = useFoundMarkers();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hideFound, setHideFound] = useState(false);
  const [mode, setMode] = useState<ModeFilter>(ALL_MODES);
  const { selected: visible, toggle } = useToggleSet(MARKER_TYPES);

  if (!selection) return <p>{text.app.noRegions}</p>;

  const { region, marker: selected } = selection;
  const markers = markersInMode(region.markers, mode);
  const foundIds = new Set(found[region.id]);
  const isFound = ({ id }: Marker) => foundIds.has(id);
  const filtered = markersOfTypes(markers, visible).filter(
    (marker) => !(hideFound && isFound(marker)),
  );
  // The open marker is shown even when the filters hide it.
  const shown = selected && !filtered.includes(selected) ? [...filtered, selected] : filtered;

  const openFromSearch = (regionId: string, markerId: string) => {
    select(regionId, markerId);
    // On small screens the panel would cover the marker.
    setSidebarOpen(false);
  };

  return (
    <div className="app">
      <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <MarkerSearch regions={regions} onSelect={openFromSearch} />
        <SelectField
          label={text.sidebar.region}
          options={regions}
          value={region.id}
          onChange={(id) => select(id)}
        />
        <ModeSelect value={mode} onChange={setMode} />
        <MarkerFilter markers={markers} visible={visible} onToggle={toggle} />
        <FoundProgress
          regionName={region.name}
          foundCount={markers.filter(isFound).length}
          totalCount={markers.length}
          isSaved={isSaved}
          hideFound={hideFound}
          onToggleHide={() => setHideFound(!hideFound)}
          onReset={() => resetFound(region.id)}
        />
      </Sidebar>
      <MapView
        key={region.id}
        region={region}
        markers={shown}
        selected={selected}
        foundIds={foundIds}
        onSelect={(marker) => select(region.id, marker.id)}
        onClose={clearMarker}
        onToggleFound={toggleFound}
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
