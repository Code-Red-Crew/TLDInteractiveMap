import { lazy, Suspense, useState } from 'react';
import { MapToolbar } from './components/editor/MapToolbar';
import { MarkerEditor } from './components/editor/MarkerEditor';
import { RouteEditor } from './components/editor/RouteEditor';
import { MapClicks } from './components/map/MapClicks';
import { MapView } from './components/map/MapView';
import { RouteDraft } from './components/map/RouteDraft';
import { RouteLine } from './components/map/RouteLine';
import { RunsDialog } from './components/runs/RunsDialog';
import { RunSelect } from './components/runs/RunSelect';
import { FoundProgress } from './components/sidebar/FoundProgress';
import { MarkerFilter } from './components/sidebar/MarkerFilter';
import { MarkerSearch } from './components/sidebar/MarkerSearch';
import { ModeSelect } from './components/sidebar/ModeSelect';
import { RouteList } from './components/sidebar/RouteList';
import { Sidebar } from './components/sidebar/Sidebar';
import { SelectField } from './components/ui/SelectField';
import { MARKER_TYPES } from './constants/markers';
import { regions } from './data/regions';
import type { Marker } from './data/schema';
import { EditorKind } from './enums/EditorKind';
import { useEditor } from './hooks/useEditor';
import { useProgress } from './hooks/useProgress';
import { useSelection } from './hooks/useSelection';
import { useToggleSet } from './hooks/useToggleSet';
import { text } from './text_resources';
import type { Editor } from './types/editor';
import { isInside } from './utils/coordinates';
import { markersInMode, markersOfTypes } from './utils/markers';
import { isOwnMarker, isSharedMarker, withOwnMarkers } from './utils/ownMarkers';
import { isSharedRoute, routesOfRegion } from './utils/routes';

// Developers only: the live site is built without this code.
const PlacementTool = import.meta.env.DEV
  ? lazy(async () => ({
      default: (await import('./components/placement/PlacementTool')).PlacementTool,
    }))
  : null;

export function App() {
  const progress = useProgress();
  const ownRegions = regions.map((r) => withOwnMarkers(r, progress.progress));
  const { selection, select, clearMarker } = useSelection(ownRegions);
  const { editor, setEditor, isPicking, pickPoint } = useEditor();
  const [showRoutes, setShowRoutes] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hideFound, setHideFound] = useState(false);
  const [runsOpen, setRunsOpen] = useState(false);
  const { selected: visible, toggle } = useToggleSet(MARKER_TYPES);

  if (!selection) return <p>{text.app.noRegions}</p>;

  const { region, marker: selected } = selection;
  const { runs, run } = progress;
  const markers = markersInMode(region.markers, run.mode);
  const notes = run.notes[region.id] ?? {};
  const foundIds = new Set(run.found[region.id]);
  const mapMarkers = markers.filter((marker) => !isOwnMarker(marker));
  const isFound = ({ id }: Marker) => foundIds.has(id);
  const filtered = markersOfTypes(markers, visible).filter(
    (marker) => !(hideFound && isFound(marker)),
  );
  // The open marker is shown even when the filters hide it.
  const shown = selected && !filtered.includes(selected) ? [...filtered, selected] : filtered;

  const routes = routesOfRegion(progress.progress, region.id);

  const changeTool = (next: Editor) => {
    // An open popup would cover part of the map.
    clearMarker();
    setEditor(next);
  };
  const closeEditor = () => setEditor({ kind: EditorKind.Closed });
  const editRoute = (routeId: string) => setEditor({ kind: EditorKind.Route, routeId });

  const openFromSearch = (regionId: string, markerId: string) => {
    select(regionId, markerId);
    // On small screens the panel would cover the marker.
    setSidebarOpen(false);
  };

  return (
    <div className="app">
      <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <RunSelect
          runs={runs}
          selectedId={run.id}
          onSelect={progress.selectRun}
          onManage={() => setRunsOpen(true)}
        />
        <MarkerSearch regions={ownRegions} onSelect={openFromSearch} />
        <SelectField
          label={text.sidebar.region}
          options={regions}
          value={region.id}
          onChange={(id) => select(id)}
        />
        <ModeSelect value={run.mode} onChange={(mode) => progress.changeRun(run.id, { mode })} />
        <MarkerFilter markers={markers} visible={visible} onToggle={toggle} />
        <RouteList
          routes={routes}
          visible={showRoutes}
          onToggleVisible={() => setShowRoutes(!showRoutes)}
          onEdit={editRoute}
        />
        <FoundProgress
          regionName={region.name}
          foundCount={mapMarkers.filter(isFound).length}
          totalCount={mapMarkers.length}
          isSaved={progress.isSaved}
          hideFound={hideFound}
          onToggleHide={() => setHideFound(!hideFound)}
          onReset={() => progress.resetFound(region.id)}
        />
      </Sidebar>
      <MapView
        key={region.id}
        region={region}
        markers={shown}
        selected={selected}
        foundIds={foundIds}
        notes={notes}
        // While drawing a route, a tap on a marker leads the route through it.
        onSelect={(marker) =>
          isPicking ? pickPoint({ x: marker.x, y: marker.y }) : select(region.id, marker.id)
        }
        onClose={clearMarker}
        onToggleFound={progress.toggleFound}
        onEdit={setEditor}
      >
        {showRoutes &&
          routes.map((route) => (
            <RouteLine
              key={route.id}
              route={route}
              image={region.image}
              onSelect={isPicking ? undefined : () => editRoute(route.id)}
            />
          ))}
        {'points' in editor && <RouteDraft points={editor.points} image={region.image} />}
        {isPicking && (
          <MapClicks
            image={region.image}
            onClick={(point) => {
              if (isInside(point, region.image)) pickPoint(point);
            }}
          />
        )}
        <MapToolbar editor={editor} onChange={changeTool} />
        {PlacementTool && (
          <Suspense>
            <PlacementTool region={region} />
          </Suspense>
        )}
      </MapView>
      <MarkerEditor
        editor={editor}
        region={region}
        notes={notes}
        isShared={(id) => isSharedMarker(progress.progress, region.id, id)}
        onSaveNote={(id, note) => progress.saveNote(region.id, id, note)}
        onSaveMarker={(marker, shared) => {
          progress.saveOwnMarker(region.id, marker, shared);
          select(region.id, marker.id);
        }}
        onDeleteMarker={(id) => {
          progress.deleteOwnMarker(region.id, id);
          clearMarker();
        }}
        onClose={closeEditor}
      />
      <RouteEditor
        editor={editor}
        routes={routes}
        isShared={(id) => isSharedRoute(progress.progress, region.id, id)}
        onSave={(route, shared) => progress.saveRoute(region.id, route, shared)}
        onDelete={(id) => progress.deleteRoute(region.id, id)}
        onClose={closeEditor}
      />
      <RunsDialog
        open={runsOpen}
        runs={runs}
        onCreate={progress.addRun}
        onRename={(id, name) => progress.changeRun(id, { name })}
        onDelete={progress.deleteRun}
        onExport={progress.exportRuns}
        onImport={progress.importRuns}
        onClose={() => setRunsOpen(false)}
      />
    </div>
  );
}
