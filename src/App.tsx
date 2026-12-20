import { lazy, Suspense, useState } from 'react';
import { DrawingEditor } from './components/editor/DrawingEditor';
import { MapToolbar } from './components/editor/MapToolbar';
import { MarkerEditor } from './components/editor/MarkerEditor';
import { Drawings } from './components/map/Drawings';
import { MapClicks } from './components/map/MapClicks';
import { MapView } from './components/map/MapView';
import { RunsDialog } from './components/runs/RunsDialog';
import { RunSelect } from './components/runs/RunSelect';
import { ReceivedShareDialog } from './components/share/ReceivedShareDialog';
import { ShareForm } from './components/share/ShareForm';
import { DrawingList } from './components/sidebar/DrawingList';
import { FoundProgress } from './components/sidebar/FoundProgress';
import { IconSizeSelect } from './components/sidebar/IconSizeSelect';
import { MarkerFilter } from './components/sidebar/MarkerFilter';
import { MarkerSearch } from './components/sidebar/MarkerSearch';
import { ModeSelect } from './components/sidebar/ModeSelect';
import { Sidebar } from './components/sidebar/Sidebar';
import { Button } from './components/ui/Button';
import { Dialog } from './components/ui/Dialog';
import { SelectField } from './components/ui/SelectField';
import { MARKER_TYPES } from './constants/markers';
import { regions } from './data/regions';
import type { Marker } from './data/schema';
import { EditorKind } from './enums/EditorKind';
import { useEditor } from './hooks/useEditor';
import { useProgress } from './hooks/useProgress';
import { useSelection } from './hooks/useSelection';
import { useSettings } from './hooks/useSettings';
import { useToggleSet } from './hooks/useToggleSet';
import { text } from './text_resources';
import type { Editor } from './types/editor';
import { isInside } from './utils/coordinates';
import { ownAreas, ownRoutes } from './utils/drawings';
import { markersInMode, markersOfTypes } from './utils/markers';
import { isOwnMarker, ownMarkers, withOwnMarkers } from './utils/ownMarkers';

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
  const { settings, changeSettings } = useSettings();
  const [showRoutes, setShowRoutes] = useState(true);
  const [showAreas, setShowAreas] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hideFound, setHideFound] = useState(false);
  const [runsOpen, setRunsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const { selected: visible, toggle, replace, remove } = useToggleSet(MARKER_TYPES);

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

  const own = ownMarkers.inRegion(progress.progress, region.id);
  const routes = ownRoutes.inRegion(progress.progress, region.id);
  const areas = ownAreas.inRegion(progress.progress, region.id);

  const changeTool = (next: Editor) => {
    // An open popup would cover part of the map.
    clearMarker();
    setEditor(next);
  };
  const closeEditor = () => setEditor({ kind: EditorKind.Closed });

  const openFromSearch = (regionId: string, markerId: string) => {
    select(regionId, markerId);
    // On small screens the panel would cover the marker.
    setSidebarOpen(false);
  };

  return (
    <div className="app" data-sidebar-hidden={settings.isSidebarHidden}>
      <Sidebar
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
        onHide={() => changeSettings({ isSidebarHidden: true })}
      >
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
        <MarkerFilter
          markers={markers}
          visible={visible}
          foundIds={foundIds}
          onToggle={toggle}
          onReplace={replace}
        />
        <DrawingList
          title={text.routes.title}
          showLabel={text.routes.show}
          drawings={routes}
          visible={showRoutes}
          onToggleVisible={() => setShowRoutes(!showRoutes)}
          onEdit={(routeId) => setEditor({ kind: EditorKind.Route, routeId })}
        />
        <DrawingList
          title={text.areas.title}
          showLabel={text.areas.show}
          drawings={areas}
          visible={showAreas}
          onToggleVisible={() => setShowAreas(!showAreas)}
          onEdit={(areaId) => setEditor({ kind: EditorKind.Area, areaId })}
        />
        {(own.length > 0 || routes.length > 0 || areas.length > 0) && (
          <Button onClick={() => setShareOpen(true)}>{text.share.open}</Button>
        )}
        <FoundProgress
          regionName={region.name}
          foundCount={mapMarkers.filter(isFound).length}
          totalCount={mapMarkers.length}
          isSaved={progress.isSaved}
          hideFound={hideFound}
          onToggleHide={() => setHideFound(!hideFound)}
          onReset={() => progress.resetFound(region.id)}
        />
        <IconSizeSelect
          value={settings.iconSize}
          onChange={(iconSize) => changeSettings({ iconSize })}
        />
      </Sidebar>
      <MapView
        key={region.id}
        region={region}
        markers={shown}
        selected={selected}
        foundIds={foundIds}
        iconSize={settings.iconSize}
        notes={notes}
        // While drawing, a tap on a marker uses its position.
        onSelect={(marker) =>
          isPicking ? pickPoint({ x: marker.x, y: marker.y }) : select(region.id, marker.id)
        }
        onClose={clearMarker}
        onToggleFound={progress.toggleFound}
        onEdit={setEditor}
        onHideType={remove}
      >
        <Drawings
          image={region.image}
          routes={showRoutes ? routes : []}
          areas={showAreas ? areas : []}
          editor={editor}
          onEdit={isPicking ? undefined : setEditor}
        />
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
      {settings.isSidebarHidden && (
        <div className="sidebar-show">
          <Button onClick={() => changeSettings({ isSidebarHidden: false })}>
            {text.sidebar.show}
          </Button>
        </div>
      )}
      <MarkerEditor
        editor={editor}
        region={region}
        notes={notes}
        isShared={(id) => ownMarkers.isShared(progress.progress, region.id, id)}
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
      <DrawingEditor
        title={text.editor.titles[editor.kind]}
        newShape={editor.kind === EditorKind.NewRoute ? { points: [...editor.points] } : undefined}
        drawing={
          editor.kind === EditorKind.Route
            ? routes.find(({ id }) => id === editor.routeId)
            : undefined
        }
        isShared={(id) => ownRoutes.isShared(progress.progress, region.id, id)}
        onSave={(route, shared) => progress.saveRoute(region.id, route, shared)}
        onDelete={(id) => progress.deleteRoute(region.id, id)}
        onClose={closeEditor}
      />
      <DrawingEditor
        title={text.editor.titles[editor.kind]}
        newShape={editor.kind === EditorKind.NewArea ? editor.circle : undefined}
        drawing={
          editor.kind === EditorKind.Area ? areas.find(({ id }) => id === editor.areaId) : undefined
        }
        isShared={(id) => ownAreas.isShared(progress.progress, region.id, id)}
        onSave={(area, shared) => progress.saveArea(region.id, area, shared)}
        onDelete={(id) => progress.deleteArea(region.id, id)}
        onClose={closeEditor}
      />
      <Dialog
        title={text.share.title}
        open={shareOpen}
        closeLabel={text.editor.close}
        onClose={() => setShareOpen(false)}
      >
        <ShareForm regionId={region.id} markers={own} routes={routes} areas={areas} />
      </Dialog>
      <ReceivedShareDialog
        regions={regions}
        runName={run.name}
        onAdd={(share, inAllRuns) => {
          progress.addShare(share, inAllRuns);
          select(share.regionId);
        }}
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
