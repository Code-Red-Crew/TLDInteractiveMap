import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { DonationDialog } from './DonationDialog';
import { FeedbackDialog } from './FeedbackDialog';
import { DrawingEditor } from '../editor/DrawingEditor';
import { MapToolbar } from '../editor/MapToolbar';
import { MarkerEditor } from '../editor/MarkerEditor';
import { InteriorView } from '../interior/InteriorView';
import { Drawings } from '../map/Drawings';
import { HighlightBar } from '../map/HighlightBar';
import { MapClicks } from '../map/MapClicks';
import { MapGrid } from '../map/MapGrid';
import { MapSettings } from '../map/MapSettings';
import { MapView } from '../map/MapView';
import { MarkerCard } from '../map/MarkerCard';
import { ModeTabs } from '../map/ModeTabs';
import { PassageLines } from '../map/PassageLines';
import { PhoneSearch } from '../map/PhoneSearch';
import { PlaceNames } from '../map/PlaceNames';
import { ShowPlace } from '../map/ShowPlace';
import { RunsBackup } from '../runs/RunsBackup';
import { RunsDialog } from '../runs/RunsDialog';
import { SaveRunDialog } from '../runs/SaveRunDialog';
import { Expansion } from '../../enums/Expansion';
import { SidebarSection } from '../../enums/SidebarSection';
import { EXPANSION_SETTINGS } from '../../constants/expansions';
import { ownedExpansions } from '../../utils/ownedExpansions';
import { SceneLoading } from '../terrain/SceneLoading';
import { ShowTypesButtons } from '../sidebar/ShowTypesButtons';
import { SidebarFold } from '../sidebar/SidebarFold';
import { RunSelect } from '../runs/RunSelect';
import { ShareForm } from '../share/ShareForm';
import { AboutMap } from '../sidebar/AboutMap';
import { BuildingTitle } from '../sidebar/BuildingTitle';
import { ConnectionsLine } from '../sidebar/ConnectionsLine';
import { DrawingList } from '../sidebar/DrawingList';
import { FoundProgress } from '../sidebar/FoundProgress';
import { MarkerFilter } from '../sidebar/MarkerFilter';
import { LegendSwitch } from '../sidebar/LegendSwitch';
import { MapKey } from '../sidebar/MapKey';
import { RopeKey } from '../sidebar/RopeKey';
import { MarkerSearch } from '../sidebar/MarkerSearch';
import { RandomLootKey } from '../sidebar/RandomLootKey';
import { RegionSelect } from '../sidebar/RegionSelect';
import { SaveField } from '../sidebar/SaveField';
import { SidebarNav } from '../sidebar/SidebarNav';
import { Sidebar } from '../sidebar/Sidebar';
import { ActionLine } from '../ui/ActionLine';
import { Dialog } from '../ui/Dialog';
import { WorldButton } from '../world/WorldButton';
import { LineIcon } from '../ui/LineIcon';
import { AREA_DEFAULT_COLOR } from '../../constants/areas';
import { QUESTION_MARK } from '../../constants/markerCanvas';
import { EXPANSION_KEY_COLOR, EXPANSION_KEY_ICON, RANDOM_KEY_COLOR } from '../../constants/markers';
import { ALL_MODES } from '../../constants/modes';
import { ROUTE_DEFAULT_COLOR } from '../../constants/routes';
import { TOOL_ICONS } from '../../constants/toolIcons';
import type { Floor } from '../../data/interiorSchema';
import { regions, type RegionSummary } from '../../data/regions';
import { world } from '../../data/world';
import type { Marker, Place, Region } from '../../data/schema';
import type { IndexedInterior } from '../../data/searchIndex';
import { EditorKind } from '../../enums/EditorKind';
import { HighlightKind } from '../../enums/HighlightKind';
import { LoadState } from '../../enums/LoadState';
import { SearchResultKind } from '../../enums/SearchResultKind';
import { useEditor } from '../../hooks/useEditor';
import { useFileDrop } from '../../hooks/useFileDrop';
import { COMPUTER_QUERY } from '../../constants/layout';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useGameSave } from '../../hooks/useGameSave';
import { useProgress } from '../../hooks/useProgress';
import { useRegionData } from '../../hooks/useRegionData';
import { useSearchIndex } from '../../hooks/useSearchIndex';
import { followExit, selectionActions } from '../../hooks/selectionActions';
import { useSettings } from '../../hooks/useSettings';
import { useTypeFilter } from '../../hooks/useTypeFilter';
import { useUrlSearch } from '../../hooks/useUrlSearch';
import { text } from '../../text_resources';
import type { Editor } from '../../types/editor';
import type { MapPosition } from '../../types/geometry';
import type { Highlight } from '../../types/highlight';
import { containersInMode, containersWith, idsToHighlight } from '../../utils/containers';
import { isInside } from '../../utils/coordinates';
import { feedbackPlace } from '../../utils/feedback';
import { idInInterior, layoutSpot } from '../../utils/interiors';
import { toggled } from '../../utils/toggled';
import { ownAreas, ownRoutes } from '../../utils/drawings';
import {
  hasRandomLoot,
  isInGame,
  markersInMode,
  markersOfTypes,
  mayBeMissing,
} from '../../utils/markers';
import { modeOptions } from '../../utils/modeOptions';
import { isOwnMarker, ownMarkers, withOwnMarkers } from '../../utils/ownMarkers';
import { passagesFrom } from '../../utils/passages';
import { placedId, placedMarkers } from '../../utils/placedMarkers';
import { expectFile } from '../../utils/fetchFile';
import { randomGroupOf } from '../../utils/randomGroup';
import { emptyContainers, regionInRun } from '../../utils/savedSpots';
import { mapDetails } from '../../utils/mapDetails';
import { chosenFile, droppedFile } from '../../utils/saveSource';
import { saveText } from '../../utils/saveText';
import type { SearchResult } from '../../utils/searchMap';
import { findSelection } from '../../utils/selection';

// Developers only: the live site is built without this code.
const Workshop = import.meta.env.DEV
  ? lazy(async () => ({ default: (await import('../workshop/Workshop')).Workshop }))
  : null;

// Only for players who open it.
const TerrainView = lazy(async () => ({
  default: (await import('../terrain/TerrainView')).TerrainView,
}));

const { select, clearMarker, leaveBuilding, clearItem, goThrough, openWorld } = selectionActions;

// Always the same object; see `MarkerPopup`.
const exitLinks = { openRegionIds: new Set(regions.map(({ id }) => id)), onFollow: followExit };

interface RegionScreenProps {
  /** The open region. */
  summary: RegionSummary;
}

/** The map of one region with everything around it. */
export function RegionScreen({ summary }: RegionScreenProps) {
  const progress = useProgress();
  const address = useUrlSearch();
  const page = text.pages.region(summary.name, summary.markerCount);
  const { settings, changeSettings } = useSettings();
  const { hideFound, showRandom, hideMissing, markEmpty, showExpansion, showIronRoad } = settings;
  // The same set until one of its switches changes: new markers would move the map back to the open card.
  const owned = useMemo(
    () => ownedExpansions({ showExpansion, showIronRoad }),
    [showExpansion, showIronRoad],
  );
  const regionData = useRegionData(summary, owned);
  const canReadSaves = summary.saveLinksSrc !== undefined;
  const isComputer = useMediaQuery(COMPUTER_QUERY);
  const gameSave = useGameSave(regionData.markers, regionData.interiors, summary.saveLinksSrc, {
    ...progress,
    markFound: (markerIds) => progress.markFound(summary.id, markerIds),
  });
  const isDropping = useFileDrop(canReadSaves, (dropped) => {
    const source = droppedFile(dropped);
    if (source) gameSave.open(source);
  });
  const searchIndex = useSearchIndex();
  const { editor, setEditor, isPicking, pickPoint } = useEditor();
  // Not kept: terrain notices are there again on the next visit.
  const [hiddenWarnings, setHiddenWarnings] = useState<ReadonlySet<number>>(() => new Set());
  const warningMessages = text.terrain.warningMessages.map((message, index) => ({
    ...message,
    showWarning: !hiddenWarnings.has(index),
    onHideWarning: () => setHiddenWarnings((hidden) => new Set(hidden).add(index)),
  }));
  const [showRoutes, setShowRoutes] = useState(true);
  const [showAreas, setShowAreas] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Degrees the map is turned clockwise. Kept when the region changes.
  const [rotation, setRotation] = useState(0);
  // Where the flat map was before the 3D map took its place.
  const [flatPosition, setFlatPosition] = useState<{ regionId: string; position: MapPosition }>();
  const regionId = summary.id;
  const keepFlatPosition = useCallback(
    (position: MapPosition) => setFlatPosition({ regionId, position }),
    [regionId],
  );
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
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [donationOpen, setDonationOpen] = useState(false);
  // Always the same function; see `MarkerPopup`.
  const openFeedback = useCallback(() => setFeedbackOpen(true), []);
  const outdoorTypes = useTypeFilter('outdoor');
  const indoorTypes = useTypeFilter('indoor');

  const { id, name, image } = summary;
  const terrain = settings.is3D ? image.terrain : undefined;
  const openTerrain = () => {
    // The files come while the code of the 3D map is still on its way.
    if (image.terrain) [image.terrain.src, image.terrain.surface].forEach(expectFile);
    changeSettings({ is3D: true });
  };
  const hasHeights = image.heights !== undefined;
  const foundIds = new Set(progress.run.found[id]);
  const inRun = regionInRun(
    { markers: gameSave.markers, interiors: regionData.interiors },
    gameSave.region,
    hideMissing,
    foundIds,
  );
  const { interiors } = inRun;
  const emptyIds = gameSave.region && emptyContainers(gameSave.region);
  const markedAsEmpty = markEmpty ? emptyIds : undefined;
  // The map and the player's own markers are shown while the rest loads. What is not in the player's save is left out
  // here and not only hidden, so that the open marker, the counts and the highlights follow it too.
  const region: Region = withOwnMarkers(
    {
      id,
      name,
      image,
      places: [...regionData.places],
      markers: [...inRun.markers],
    },
    progress.progress,
  );
  const { marker: selected, inside } = findSelection(address, region, interiors);
  const openSaveText = saveTextOfOpen();
  const types = inside ? indoorTypes : outdoorTypes;
  const { runs, run } = progress;
  const mode = run.mode === ALL_MODES ? undefined : run.mode;
  const inGame = (all: readonly Marker[]) => all.filter((marker) => isInGame(marker, owned));
  const allMarkers = markersInMode(region.markers, run.mode);
  const markers = inGame(allMarkers);
  const notes = run.notes[region.id] ?? {};
  const mapMarkers = markers.filter((marker) => !isOwnMarker(marker));
  const isFound = ({ id }: Marker) => foundIds.has(id);
  const isWanted = (marker: Marker) =>
    !(hideFound && isFound(marker)) && (showRandom || !mayBeMissing(marker));
  const placed = placedMarkers(region.markers, interiors, owned);
  const highlighted = highlightedMarkers();
  const highlightedIds = highlighted && idsToHighlight(highlighted.markers);
  const shownPlace = searchedPlace?.regionId === region.id ? searchedPlace.place : undefined;
  const foundCount = mapMarkers.filter(isFound).length;
  const filtered = new Set(markersOfTypes(markers, outdoorTypes.selected).filter(isWanted));
  // The open marker and what was searched for are shown even when the filters hide them.
  const shown = region.markers.filter(
    (marker) => marker === selected || filtered.has(marker) || highlightedIds?.has(marker.id),
  );

  const allIndoorMarkers = markersInMode(
    inside?.floors.flatMap((floor) => floor.markers) ?? [],
    run.mode,
  );
  const indoorMarkers = inGame(allIndoorMarkers);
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
  // Also while they are hidden, or the switch would be gone.
  const expansionMarkers = Object.values(Expansion).map((expansion) => ({
    expansion,
    added: (inside ? allIndoorMarkers : allMarkers).filter(
      (marker) => marker.expansion === expansion,
    ),
  }));

  const own = ownMarkers.inRegion(progress.progress, region.id);
  const routes = ownRoutes.inRegion(progress.progress, region.id);
  const areas = ownAreas.inRegion(progress.progress, region.id);

  /** What the player's save says about the open marker. */
  function saveTextOfOpen() {
    if (!selected) return undefined;
    const saved = gameSave.region;
    const layout = inside ? undefined : gameSave.layouts.get(selected.id);
    if (layout) {
      const wasInside = saved?.indoors.has(selected.id) ?? false;
      return text.save.layout(layout.name, wasInside);
    }
    if (!saved) return undefined;
    if (!inside && saved.unvisited.has(selected.id)) return text.save.neverInside;
    const spot = inside
      ? inside.item && saved.indoors.get(selected.id)?.get(idInInterior(inside.item.id))
      : saved.spots.get(selected.id);
    return spot && saveText(spot);
  }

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
        message: text.highlight.containers(
          highlight.item,
          holding.length,
          holding.filter(({ marker }) => marker.holds).length,
        ),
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
  // The game and its saves are on a computer: on phones and tablets the steps would only be in the way.
  const startsFolded = (section: SidebarSection) =>
    section === SidebarSection.GameSave && !isComputer;
  const toggleSection = (section: SidebarSection) =>
    changeSettings((before) => {
      const list = startsFolded(section) ? 'openedSections' : 'foldedSections';
      return { [list]: [...toggled(new Set(before[list]), [section])] };
    });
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

  const search = {
    searchable: {
      regions: (searchIndex.index?.regions ?? []).map((indexed) => ({
        ...indexed,
        // Those of the open region as they are in the player's save.
        markers: [
          ...(indexed.id === region.id && gameSave.save ? inRun.markers : indexed.markers),
          ...ownMarkers.inRegion(progress.progress, indexed.id),
        ],
      })),
      interiors: new Map<string, IndexedInterior>([
        ...searchIndex.interiors,
        ...(gameSave.region ? interiors : []),
      ]),
      loot: searchIndex.loot,
    },
    mode: run.mode,
    owned,
    openRegionId: region.id,
    state: searchIndex.state,
    onStart: searchIndex.load,
    onSelect: openFromSearch,
  };

  const fold = (section: SidebarSection, title: string) => ({
    section,
    title,
    open: startsFolded(section)
      ? settings.openedSections.includes(section)
      : !settings.foldedSections.includes(section),
    onToggle: toggleSection,
  });
  // A file can still be dropped while it is folded: then it says what to do, or what went wrong.
  const saveFold = fold(SidebarSection.GameSave, text.save.title);
  const isSaveOpen = saveFold.open || isDropping || gameSave.problem !== undefined;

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
          clear={{ label: text.highlight.clear, onClear: () => setHighlight(undefined) }}
        />
      )}
    </>
  );

  const interiorOfOpen =
    selected?.interior === undefined ? undefined : interiors.get(selected.interior);
  const phoneSearch = <PhoneSearch {...search} onOpenMenu={() => setSidebarOpen(true)} />;
  const worldButton = <WorldButton world={world} regionId={region.id} onClick={openWorld} />;
  const isShownIn3D = inside ? settings.is3D && inside.interior.rooms !== undefined : !!terrain;
  const mapSettings = (
    <MapSettings
      settings={settings}
      hasPlaceNames={!inside && region.places.length > 0}
      hasHeights={!inside && !isShownIn3D && hasHeights}
      hasPaperGrain={!isShownIn3D}
      hasTrees={!inside && isShownIn3D}
      onChange={changeSettings}
    />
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
            <span className="summary-region" style={{ '--letters': place.name.length }}>
              {place.name}
            </span>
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
        {!inside && <ConnectionsLine exitCount={summary.exits.length} onOpen={openWorld} />}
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
        {canReadSaves && (
          <SidebarFold {...saveFold} open={isSaveOpen}>
            <SaveField
              regionName={region.name}
              save={gameSave.save}
              region={gameSave.region}
              isLoading={gameSave.isLoading || regionData.state === LoadState.Loading}
              problem={gameSave.problem}
              hideMissing={hideMissing}
              emptyCount={emptyIds?.size ?? 0}
              markEmpty={markEmpty}
              onToggleEmpty={() => changeSettings({ markEmpty: !markEmpty })}
              isDropping={isDropping}
              onChoose={(file) => gameSave.open(chosenFile(file))}
              onRefresh={gameSave.refresh}
              onClose={gameSave.close}
              onToggleHide={() => changeSettings({ hideMissing: !hideMissing })}
            />
          </SidebarFold>
        )}
        <SidebarFold
          {...fold(SidebarSection.Legend, text.sidebar.markers)}
          actions={<ShowTypesButtons onReplace={types.replace} />}
        >
          <MarkerFilter
            markers={listed}
            visible={types.selected}
            foundIds={foundIds}
            onToggle={types.toggle}
            onReplace={types.replace}
          >
            {expansionMarkers.map(
              ({ expansion, added }) =>
                added.length > 0 && (
                  <LegendSwitch
                    key={expansion}
                    icon={<LineIcon path={EXPANSION_KEY_ICON} color={EXPANSION_KEY_COLOR} />}
                    label={text.sidebar.showExpansion(text.expansions[expansion])}
                    hint={text.sidebar.expansionHint}
                    checked={owned.has(expansion)}
                    foundCount={added.filter(isFound).length}
                    totalCount={added.length}
                    onChange={() =>
                      changeSettings({ [EXPANSION_SETTINGS[expansion]]: !owned.has(expansion) })
                    }
                  />
                ),
            )}
            {randomMarkers.length > 0 && (
              <LegendSwitch
                icon={<LineIcon path={QUESTION_MARK} color={RANDOM_KEY_COLOR} />}
                label={text.sidebar.showRandom}
                hint={text.sidebar.randomHint}
                checked={showRandom}
                foundCount={randomMarkers.filter(isFound).length}
                totalCount={randomMarkers.length}
                onChange={() => changeSettings({ showRandom: !showRandom })}
              />
            )}
            {counted.some(hasRandomLoot) && <RandomLootKey />}
            {counted.some((marker) => marker.climb) && <RopeKey />}
            {!inside && <MapKey showHeights={hasHeights && settings.showHeights} />}
          </MarkerFilter>
        </SidebarFold>
        {!inside && (
          <>
            {routes.length > 0 && (
              <SidebarFold {...fold(SidebarSection.Routes, text.routes.title)}>
                <DrawingList
                  title={text.routes.title}
                  showLabel={text.routes.show}
                  drawings={routes}
                  visible={showRoutes}
                  onToggleVisible={() => setShowRoutes(!showRoutes)}
                  onEdit={(routeId) => setEditor({ kind: EditorKind.Route, routeId })}
                />
              </SidebarFold>
            )}
            {areas.length > 0 && (
              <SidebarFold {...fold(SidebarSection.Areas, text.areas.title)}>
                <DrawingList
                  title={text.areas.title}
                  showLabel={text.areas.show}
                  drawings={areas}
                  visible={showAreas}
                  onToggleVisible={() => setShowAreas(!showAreas)}
                  onEdit={(areaId) => setEditor({ kind: EditorKind.Area, areaId })}
                />
              </SidebarFold>
            )}
          </>
        )}
        <ActionLine
          question={text.feedback.question}
          action={text.feedback.open}
          onAction={openFeedback}
        />
        <ActionLine
          question={text.donation.question}
          action={text.donation.open}
          onAction={() => setDonationOpen(true)}
        />
        <SidebarFold {...fold(SidebarSection.About, text.sidebar.about)}>
          <AboutMap
            description={page.description}
            details={mapDetails(summary, regionData)}
            links={regions.map((region) => ({
              href: `${import.meta.env.BASE_URL}${region.id}/`,
              label: text.pages.regionLink(region.name),
            }))}
          />
        </SidebarFold>
      </Sidebar>
      {/* Only the map that is seen is on the page: each has files of its own that take a while to load. */}
      {terrain ? (
        <Suspense fallback={<SceneLoading />}>
          <TerrainView
            key={region.id}
            image={image}
            files={terrain}
            showTrees={settings.showTrees}
            markers={shown}
            selected={inside ? undefined : selected}
            highlightedIds={highlightedIds}
            foundIds={foundIds}
            emptyIds={markedAsEmpty}
            iconSize={settings.iconSize}
            groupMarkers={settings.groupMarkers}
            places={settings.showPlaceNames ? region.places : []}
            shownPlace={shownPlace}
            routes={showRoutes ? routes : []}
            areas={showAreas ? areas : []}
            warningMessages={warningMessages}
            showHint={settings.showTerrainHint}
            onHideHint={() => changeSettings({ showTerrainHint: false })}
            onSelect={(marker) => select(region.id, marker.id)}
            onCloseMarker={clearMarker}
            onLeave={() => changeSettings({ is3D: false })}
            settings={mapSettings}
            isCovered={inside !== undefined}
            card={
              selected &&
              !inside && (
                <MarkerCard
                  key={selected.id}
                  regionId={region.id}
                  marker={selected}
                  note={notes[selected.id]}
                  saveText={openSaveText}
                  loot={selected.loot === undefined ? undefined : regionData.loot[selected.loot]}
                  mode={mode}
                  isFound={isFound(selected)}
                  onToggleFound={progress.toggleFound}
                  onEdit={setEditor}
                  onShowGroup={hasGroup ? showGroup : undefined}
                  onHideType={outdoorTypes.remove}
                  onReport={openFeedback}
                  interior={interiorOfOpen}
                  onLookInside={select}
                  exitLinks={exitLinks}
                  onClose={clearMarker}
                />
              )
            }
          >
            {phoneSearch}
            {!inside && topControls}
            {worldButton}
          </TerrainView>
        </Suspense>
      ) : (
        <MapView
          key={region.id}
          region={region}
          dataState={regionData.state}
          markers={shown}
          // It opens again when the player comes back out.
          selected={inside ? undefined : selected}
          highlightedIds={highlightedIds}
          interior={interiorOfOpen}
          onLookInside={select}
          exitLinks={exitLinks}
          isCovered={inside !== undefined}
          startPosition={flatPosition?.regionId === region.id ? flatPosition.position : undefined}
          onLeave={keepFlatPosition}
          foundIds={foundIds}
          emptyIds={markedAsEmpty}
          iconSize={settings.iconSize}
          groupMarkers={settings.groupMarkers}
          notes={notes}
          saveText={openSaveText}
          loot={regionData.loot}
          mode={mode}
          showGrain={settings.showPaperGrain}
          showHeights={settings.showHeights}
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
              {selected && (
                <PassageLines passages={passagesFrom(selected, markers)} image={image} />
              )}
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
          {phoneSearch}
          {shownPlace && <ShowPlace place={shownPlace} image={image} />}
          {!inside && topControls}
          <MapToolbar
            editor={editor}
            onChange={changeTool}
            onOpenTerrain={image.terrain && openTerrain}
            settings={mapSettings}
          />
          {/* While drawing, a tap in its corner would leave the map and lose the drawing. */}
          {!isPicking && worldButton}
        </MapView>
      )}
      {inside && (
        <InteriorView
          key={`${inside.building.id}/${inside.layout?.interior ?? ''}`}
          regionId={region.id}
          inside={inside}
          shownOn={shownOn}
          foundIds={foundIds}
          emptyIds={markedAsEmpty}
          highlightedIds={highlightedIds}
          notes={notes}
          saveText={openSaveText}
          loot={regionData.loot}
          mode={mode}
          iconSize={settings.iconSize}
          groupMarkers={settings.groupMarkers}
          showGrain={settings.showPaperGrain}
          onFloorChange={(floorId) =>
            select(region.id, inside.building.id, { ...layoutSpot(inside), floorId })
          }
          onSelect={({ id }) =>
            select(region.id, inside.building.id, {
              ...layoutSpot(inside),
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
          is3D={settings.is3D}
          onToggle3D={() => changeSettings({ is3D: !settings.is3D })}
          walls={settings.walls}
          onChangeWalls={(walls) => changeSettings({ walls })}
          warningMessages={warningMessages}
          showHint={settings.showTerrainHint}
          onHideHint={() => changeSettings({ showTerrainHint: false })}
          onLeave={leaveBuilding}
          settings={mapSettings}
        >
          {topControls}
          {!highlighted && inside.layout && (
            <HighlightBar message={text.interior.isLayout(inside.layout.name)} />
          )}
          {!highlighted && gameSave.region?.unvisited.has(inside.building.id) && (
            <HighlightBar message={text.save.neverInsideHere} />
          )}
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
      <FeedbackDialog
        open={feedbackOpen}
        place={feedbackPlace(region, selected, inside)}
        onClose={() => setFeedbackOpen(false)}
      />
      <DonationDialog open={donationOpen} onClose={() => setDonationOpen(false)} />
      <RunsDialog
        open={runsOpen}
        runs={runs}
        activeRunId={run.id}
        onOpenRun={progress.selectRun}
        onCreate={progress.addRun}
        onChange={progress.changeRun}
        onDelete={(id) => {
          progress.deleteRun(id);
          gameSave.forget(id);
        }}
        onClose={() => setRunsOpen(false)}
      />
      <SaveRunDialog question={gameSave.question} onClose={gameSave.dismissQuestion} />
      {Workshop && (
        <Suspense>
          <Workshop
            region={summary}
            inside={
              inside && {
                interiorId: inside.interior.id,
                floorId: inside.floor.id,
                name: inside.building.name,
              }
            }
            routeStore={{
              routes,
              save: (route) =>
                progress.saveRoute(
                  region.id,
                  route,
                  ownRoutes.isShared(progress.progress, region.id, route.id),
                ),
              remove: (routeId) => progress.deleteRoute(region.id, routeId),
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
