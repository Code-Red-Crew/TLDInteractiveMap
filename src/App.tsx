import { lazy, Suspense, useCallback, useState } from 'react';
import { FeedbackDialog } from './components/app/FeedbackDialog';
import { WorldOverview } from './components/app/WorldOverview';
import { DrawingEditor } from './components/editor/DrawingEditor';
import { MapToolbar } from './components/editor/MapToolbar';
import { MarkerEditor } from './components/editor/MarkerEditor';
import { InteriorView } from './components/interior/InteriorView';
import { Drawings } from './components/map/Drawings';
import { HighlightBar } from './components/map/HighlightBar';
import { MapClicks } from './components/map/MapClicks';
import { MapGrid } from './components/map/MapGrid';
import { MapView } from './components/map/MapView';
import { ModeTabs } from './components/map/ModeTabs';
import { PhoneSearch } from './components/map/PhoneSearch';
import { PlaceNames } from './components/map/PlaceNames';
import { ShowPlace } from './components/map/ShowPlace';
import { RunsBackup } from './components/runs/RunsBackup';
import { RunsDialog } from './components/runs/RunsDialog';
import { RunSelect } from './components/runs/RunSelect';
import { ReceivedShareDialog } from './components/share/ReceivedShareDialog';
import { ShareForm } from './components/share/ShareForm';
import { AboutMap } from './components/sidebar/AboutMap';
import { BuildingTitle } from './components/sidebar/BuildingTitle';
import { ConnectionsLine } from './components/sidebar/ConnectionsLine';
import { DrawingList } from './components/sidebar/DrawingList';
import { FeedbackLine } from './components/sidebar/FeedbackLine';
import { FoundProgress } from './components/sidebar/FoundProgress';
import { IconSizeSelect } from './components/sidebar/IconSizeSelect';
import { MapBrightnessSelect } from './components/sidebar/MapBrightnessSelect';
import { MapDetailsField } from './components/sidebar/MapDetailsField';
import { MarkerFilter } from './components/sidebar/MarkerFilter';
import { OfflineMapList } from './components/sidebar/OfflineMapList';
import { OfflineSummary } from './components/sidebar/OfflineSummary';
import { RandomFilter } from './components/sidebar/RandomFilter';
import { RopeKey } from './components/sidebar/RopeKey';
import { MarkerSearch } from './components/sidebar/MarkerSearch';
import { RegionSelect } from './components/sidebar/RegionSelect';
import { SidebarNav } from './components/sidebar/SidebarNav';
import { Sidebar } from './components/sidebar/Sidebar';
import { Dialog } from './components/ui/Dialog';
import { AREA_DEFAULT_COLOR } from './constants/areas';
import { ALL_MODES } from './constants/modes';
import { ROUTE_DEFAULT_COLOR } from './constants/routes';
import { TOOL_ICONS } from './constants/toolIcons';
import type { Floor } from './data/interiorSchema';
import { regions } from './data/regions';
import type { Connection, Marker, Place, Region } from './data/schema';
import { EditorKind } from './enums/EditorKind';
import { HighlightKind } from './enums/HighlightKind';
import { LoadState } from './enums/LoadState';
import { OfflineState } from './enums/OfflineState';
import { SearchResultKind } from './enums/SearchResultKind';
import { useEditor } from './hooks/useEditor';
import { useOfflineMaps } from './hooks/useOfflineMaps';
import { useProgress } from './hooks/useProgress';
import { useRegionData } from './hooks/useRegionData';
import { useDocumentTitle } from './hooks/useDocumentTitle';
import { useSearchIndex } from './hooks/useSearchIndex';
import { selectionActions } from './hooks/selectionActions';
import { useSettings } from './hooks/useSettings';
import { useTypeFilter } from './hooks/useTypeFilter';
import { useUrlSearch } from './hooks/useUrlSearch';
import { text } from './text_resources';
import { pagesText } from './text_resources/pages';
import type { Editor } from './types/editor';
import type { Highlight } from './types/highlight';
import { arrivalExit } from './utils/connections';
import { containersInMode, containersWith, idsToHighlight } from './utils/containers';
import { isInside } from './utils/coordinates';
import { feedbackPlace } from './utils/feedback';
import { idInInterior } from './utils/interiors';
import { ownAreas, ownRoutes } from './utils/drawings';
import { markersInMode, markersOfTypes, mayBeMissing } from './utils/markers';
import { modeOptions } from './utils/modeOptions';
import { isOwnMarker, ownMarkers, withOwnMarkers } from './utils/ownMarkers';
import { placedId, placedMarkers } from './utils/placedMarkers';
import { randomGroupOf } from './utils/randomGroup';
import type { SearchResult } from './utils/searchMap';
import { findRegion, findSelection, isRegionLinked } from './utils/selection';

// Developers only: the live site is built without this code.
const PlacementTool = import.meta.env.DEV
  ? lazy(async () => ({
      default: (await import('./components/placement/PlacementTool')).PlacementTool,
    }))
  : null;

const { select, clearMarker, leaveBuilding, clearItem, goThrough } = selectionActions;

/** Opens the region behind an exit, where the player comes out. */
function followExit(fromRegionId: string, connection: Connection) {
  const exits = regions.find(({ id }) => id === connection.region)?.exits ?? [];
  select(connection.region, arrivalExit(fromRegionId, connection, exits)?.id);
}
// Always the same object; see `MarkerPopup`.
const exitLinks = { openRegionIds: new Set(regions.map(({ id }) => id)), onFollow: followExit };

export function App() {
  const progress = useProgress();
  const address = useUrlSearch();
  const summary = findRegion(address, regions);
  const page =
    summary && isRegionLinked(address, summary) ? pagesText.region(summary.name) : pagesText.home;
  useDocumentTitle(page.title);
  const regionData = useRegionData(summary);
  const searchIndex = useSearchIndex();
  const offline = useOfflineMaps(regions);
  const { editor, setEditor, isPicking, pickPoint } = useEditor();
  const { settings, changeSettings } = useSettings();
  const { hideFound, showRandom } = settings;
  const [showRoutes, setShowRoutes] = useState(true);
  const [showAreas, setShowAreas] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Degrees the map is turned clockwise. Kept when the region changes.
  const [rotation, setRotation] = useState(0);
  const [highlight, setHighlight] = useState<Highlight>();
  // Always the same function; see `MarkerPopup`.
  const showGroup = useCallback(
    (regionId: string, markerId: string) =>
      setHighlight({ kind: HighlightKind.Group, regionId, markerId }),
    [],
  );
  const [searchedPlace, setSearchedPlace] = useState<{ regionId: string; place: Place }>();
  const [runsOpen, setRunsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [offlineOpen, setOfflineOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  // Always the same function; see `MarkerPopup`.
  const openFeedback = useCallback(() => setFeedbackOpen(true), []);
  const outdoorTypes = useTypeFilter('outdoor');
  const indoorTypes = useTypeFilter('indoor');

  if (!summary) return <p>{text.app.noRegions}</p>;

  const { id, name, image } = summary;
  // The map and the player's own markers are shown while the rest loads.
  const region: Region = withOwnMarkers(
    { id, name, image, places: [...regionData.places], markers: [...regionData.markers] },
    progress.progress,
  );
  const { marker: selected, inside } = findSelection(address, region, regionData.interiors);
  const types = inside ? indoorTypes : outdoorTypes;
  const { runs, run } = progress;
  const mode = run.mode === ALL_MODES ? undefined : run.mode;
  const markers = markersInMode(region.markers, run.mode);
  const notes = run.notes[region.id] ?? {};
  const foundIds = new Set(run.found[region.id]);
  const mapMarkers = markers.filter((marker) => !isOwnMarker(marker));
  const isFound = ({ id }: Marker) => foundIds.has(id);
  const isWanted = (marker: Marker) =>
    !(hideFound && isFound(marker)) && (showRandom || !mayBeMissing(marker));
  const placed = placedMarkers(region.markers, regionData.interiors);
  const highlighted = highlightedMarkers();
  const highlightedIds = highlighted && idsToHighlight(highlighted.markers);
  const shownPlace = searchedPlace?.regionId === region.id ? searchedPlace.place : undefined;
  const foundCount = mapMarkers.filter(isFound).length;
  const filtered = new Set(markersOfTypes(markers, outdoorTypes.selected).filter(isWanted));
  // The open marker and what was searched for are shown even when the filters hide them.
  const shown = region.markers.filter(
    (marker) => marker === selected || filtered.has(marker) || highlightedIds?.has(marker.id),
  );

  const indoorMarkers = markersInMode(
    inside?.floors.flatMap((floor) => floor.markers) ?? [],
    run.mode,
  );
  const shownOn = (floor: Floor) =>
    floor.markers.filter(
      (marker) =>
        marker === inside?.item ||
        highlightedIds?.has(marker.id) ||
        (indoorMarkers.includes(marker) &&
          indoorTypes.selected.has(marker.type) &&
          isWanted(marker)),
    );
  // What the sidebar is about: the open building, or the whole region.
  const listed = inside ? indoorMarkers : markers;
  const counted = inside ? indoorMarkers : mapMarkers;
  const place = inside?.building ?? region;
  const placeFound = inside ? indoorMarkers.filter(isFound).length : foundCount;
  const randomMarkers = counted.filter(mayBeMissing);

  const own = ownMarkers.inRegion(progress.progress, region.id);
  const routes = ownRoutes.inRegion(progress.progress, region.id);
  const areas = ownAreas.inRegion(progress.progress, region.id);

  /** The markers that stand out, and what to say about them. Undefined: none does. */
  function highlightedMarkers() {
    if (!highlight || regionData.state !== LoadState.Ready) return undefined;
    if (highlight.kind === HighlightKind.Item) {
      const holding = containersWith(
        highlight.item,
        containersInMode(placed, run.mode),
        regionData.loot,
        run.mode,
      ).filter((container) => !(hideFound && foundIds.has(placedId(container))));
      return {
        markers: holding,
        message: text.highlight.containers(highlight.item, holding.length),
      };
    }
    if (highlight.regionId !== region.id) return undefined;
    const group = randomGroupOf(highlight.markerId, placed, run.mode);
    const origin = group.find((one) => placedId(one) === highlight.markerId)?.marker;
    return (
      origin?.random && {
        markers: group,
        message: text.highlight.group(origin.name, group.length, origin.random.of),
      }
    );
  }
  const openId = inside ? inside.item?.id : selected?.id;
  const hasGroup = openId !== undefined && randomGroupOf(openId, placed, run.mode).length > 1;

  const changeTool = (next: Editor) => {
    // An open popup would cover part of the map.
    clearMarker();
    setEditor(next);
  };
  const closeEditor = () => setEditor({ kind: EditorKind.Closed });

  const openFromSearch = (result: SearchResult) => {
    const { region } = result;
    if (result.kind === SearchResultKind.Item) {
      setHighlight({ kind: HighlightKind.Item, item: result.item });
      select(region.id);
    } else if (result.kind === SearchResultKind.Place) {
      // A new object, so the map also moves when the same place is chosen again.
      setSearchedPlace({ regionId: region.id, place: { ...result.place } });
      select(region.id);
    } else {
      const { marker, inside } = result;
      if (inside) {
        select(region.id, inside.building.id, { floorId: inside.floorId, itemId: marker.id });
      } else {
        select(region.id, marker.id);
      }
    }
    // On small screens the panel would cover the marker.
    setSidebarOpen(false);
  };

  const leaveOverview = (go: () => void) => {
    setOverviewOpen(false);
    // On small screens the panel would cover the map.
    setSidebarOpen(false);
    go();
  };

  const search = {
    searchable: {
      regions: (searchIndex.index?.regions ?? []).map((indexed) => ({
        ...indexed,
        markers: [...indexed.markers, ...ownMarkers.inRegion(progress.progress, indexed.id)],
      })),
      interiors: searchIndex.interiors,
      loot: searchIndex.loot,
    },
    mode: run.mode,
    openRegionId: region.id,
    state: searchIndex.state,
    onStart: searchIndex.load,
    onSelect: openFromSearch,
  };

  const topControls = (
    <>
      <ModeTabs
        value={run.mode}
        onChange={(mode) => progress.changeRun(run.id, { mode })}
        // In the top-left corner, where "Hide" was, so both are found in the same place.
        before={
          settings.isSidebarHidden && (
            <button
              type="button"
              className="sidebar-show"
              aria-label={text.sidebar.show}
              onClick={() => changeSettings({ isSidebarHidden: false })}
            >
              {text.sidebar.showShort}
            </button>
          )
        }
      />
      {highlighted && (
        <HighlightBar
          message={highlighted.message}
          clearLabel={text.highlight.clear}
          onClear={() => setHighlight(undefined)}
        />
      )}
    </>
  );

  return (
    <div
      className="app"
      data-sidebar-hidden={settings.isSidebarHidden}
      data-map-brightness={settings.mapBrightness}
    >
      <Sidebar
        heading={page.title}
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
        summary={
          <>
            <span className="summary-region">{place.name}</span>
            <span className="summary-count">
              {text.found.shortCount(placeFound, counted.length)}
            </span>
          </>
        }
      >
        <SidebarNav
          onOpenRuns={() => setRunsOpen(true)}
          onOpenBackup={() => setBackupOpen(true)}
          onShare={
            own.length > 0 || routes.length > 0 || areas.length > 0
              ? () => setShareOpen(true)
              : undefined
          }
          onHide={() => changeSettings({ isSidebarHidden: true })}
        />
        {inside ? (
          <BuildingTitle
            name={inside.building.name}
            regionName={region.name}
            onBack={leaveBuilding}
          />
        ) : (
          <RegionSelect
            regions={regions}
            value={region.id}
            onChange={(id) => {
              setSearchedPlace(undefined);
              select(id);
            }}
          />
        )}
        {!inside && summary.exits.length > 0 && (
          <ConnectionsLine exitCount={summary.exits.length} onOpen={() => setOverviewOpen(true)} />
        )}
        <RunSelect
          runs={runs}
          selectedId={run.id}
          modeName={modeOptions().find(({ id }) => id === run.mode)?.name ?? ''}
          onSelect={progress.selectRun}
          onManage={() => setRunsOpen(true)}
        />
        <MarkerSearch {...search} />
        <FoundProgress
          placeName={place.name}
          foundCount={placeFound}
          totalCount={counted.length}
          isSaved={progress.isSaved}
          hideFound={hideFound}
          onToggleHide={() => changeSettings({ hideFound: !hideFound })}
          onReset={() =>
            inside
              ? progress.resetFoundInside(region.id, inside.building.id)
              : progress.resetFound(region.id)
          }
        />
        <MarkerFilter
          markers={listed}
          visible={types.selected}
          foundIds={foundIds}
          onToggle={types.toggle}
          onReplace={types.replace}
        >
          {randomMarkers.length > 0 && (
            <RandomFilter
              checked={showRandom}
              foundCount={randomMarkers.filter(isFound).length}
              totalCount={randomMarkers.length}
              onChange={() => changeSettings({ showRandom: !showRandom })}
            />
          )}
          {counted.some((marker) => marker.climb) && <RopeKey />}
        </MarkerFilter>
        {!inside && (
          <>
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
          </>
        )}
        <MapDetailsField
          showPlaceNames={settings.showPlaceNames}
          showPaperGrain={settings.showPaperGrain}
          groupMarkers={settings.groupMarkers}
          hasPlaceNames={!inside && region.places.length > 0}
          onChange={changeSettings}
        />
        <IconSizeSelect
          value={settings.iconSize}
          onChange={(iconSize) => changeSettings({ iconSize })}
        />
        <MapBrightnessSelect
          value={settings.mapBrightness}
          onChange={(mapBrightness) => changeSettings({ mapBrightness })}
        />
        {offline.maps.size > 0 && (
          <OfflineSummary
            savedCount={
              [...offline.maps.values()].filter(({ state }) => state === OfflineState.Saved).length
            }
            totalCount={regions.length}
            onChoose={() => setOfflineOpen(true)}
          />
        )}
        <FeedbackLine onOpen={openFeedback} />
        <AboutMap
          description={page.description}
          links={regions.map((region) => ({
            href: `${import.meta.env.BASE_URL}${region.id}/`,
            label: pagesText.regionLink(region.name),
          }))}
        />
      </Sidebar>
      <MapView
        key={region.id}
        region={region}
        dataState={regionData.state}
        markers={shown}
        // It opens again when the player comes back out.
        selected={inside ? undefined : selected}
        highlightedIds={highlightedIds}
        interior={
          selected?.interior === undefined ? undefined : regionData.interiors.get(selected.interior)
        }
        onLookInside={select}
        exitLinks={exitLinks}
        isCovered={inside !== undefined}
        foundIds={foundIds}
        iconSize={settings.iconSize}
        groupMarkers={settings.groupMarkers}
        notes={notes}
        loot={regionData.loot}
        mode={mode}
        showGrain={settings.showPaperGrain}
        rotation={rotation}
        rotationButtons={{
          upright: text.map.northUp,
          uprightIcon: TOOL_ICONS.north,
          left: text.map.turnLeft,
          right: text.map.turnRight,
        }}
        onRotate={setRotation}
        // While drawing, a tap on a marker uses its position.
        onSelect={(marker) =>
          isPicking ? pickPoint({ x: marker.x, y: marker.y }) : select(region.id, marker.id)
        }
        onClose={clearMarker}
        onToggleFound={progress.toggleFound}
        onEdit={setEditor}
        onShowGroup={hasGroup ? showGroup : undefined}
        onHideType={outdoorTypes.remove}
        onReport={openFeedback}
        labels={
          <>
            <MapGrid image={image} />
            {(settings.showPlaceNames || shownPlace) && (
              <PlaceNames
                places={settings.showPlaceNames ? region.places : []}
                highlighted={shownPlace}
                image={image}
                rotation={rotation}
              />
            )}
          </>
        }
      >
        <Drawings
          image={region.image}
          routes={showRoutes ? routes : []}
          areas={showAreas ? areas : []}
          editor={editor}
          rotation={rotation}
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
        <PhoneSearch {...search} onOpenMenu={() => setSidebarOpen(true)} />
        {shownPlace && <ShowPlace place={shownPlace} image={image} />}
        {!inside && topControls}
        <MapToolbar editor={editor} onChange={changeTool} />
        {PlacementTool && (
          <Suspense>
            <PlacementTool region={region} />
          </Suspense>
        )}
      </MapView>
      {inside && (
        <InteriorView
          key={inside.building.id}
          regionId={region.id}
          inside={inside}
          shownOn={shownOn}
          foundIds={foundIds}
          highlightedIds={highlightedIds}
          notes={notes}
          loot={regionData.loot}
          mode={mode}
          iconSize={settings.iconSize}
          groupMarkers={settings.groupMarkers}
          showGrain={settings.showPaperGrain}
          onFloorChange={(floorId) => select(region.id, inside.building.id, { floorId })}
          onSelect={({ id }) =>
            select(region.id, inside.building.id, {
              floorId: inside.floor.id,
              itemId: idInInterior(id),
            })
          }
          onCloseItem={clearItem}
          onToggleFound={progress.toggleFound}
          onEdit={setEditor}
          onShowGroup={hasGroup ? showGroup : undefined}
          onHideType={indoorTypes.remove}
          onReport={openFeedback}
          onGoThrough={goThrough}
          onLeave={leaveBuilding}
        >
          {topControls}
        </InteriorView>
      )}
      <MarkerEditor
        editor={editor}
        markers={inside ? inside.floors.flatMap((floor) => floor.markers) : region.markers}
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
        defaultColor={ROUTE_DEFAULT_COLOR}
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
        defaultColor={AREA_DEFAULT_COLOR}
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
      <Dialog
        title={text.backup.title}
        open={backupOpen}
        closeLabel={text.editor.close}
        onClose={() => setBackupOpen(false)}
      >
        <RunsBackup onExport={progress.exportRuns} onImport={progress.importRuns} />
      </Dialog>
      <Dialog
        title={text.connections.title}
        open={overviewOpen}
        closeLabel={text.editor.close}
        onClose={() => setOverviewOpen(false)}
      >
        <WorldOverview
          regions={regions}
          onOpenRegion={(regionId) => leaveOverview(() => select(regionId))}
          onOpenExit={(regionId, markerId) => leaveOverview(() => select(regionId, markerId))}
          onFollow={(from, connection) => leaveOverview(() => followExit(from, connection))}
        />
      </Dialog>
      <Dialog
        title={text.offline.title}
        open={offlineOpen}
        closeLabel={text.editor.close}
        onClose={() => setOfflineOpen(false)}
      >
        <OfflineMapList
          regions={regions}
          maps={offline.maps}
          onSave={offline.save}
          onRemove={offline.remove}
        />
      </Dialog>
      <FeedbackDialog
        open={feedbackOpen}
        place={feedbackPlace(region, selected, inside)}
        onClose={() => setFeedbackOpen(false)}
      />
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
        onClose={() => setRunsOpen(false)}
      />
    </div>
  );
}
