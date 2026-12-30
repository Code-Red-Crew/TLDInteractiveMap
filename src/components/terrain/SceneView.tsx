import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PHONE_QUERY } from '../../constants/layout';
import { NO_CLIMBS, NO_HEIGHTS, NO_STATES, SHOWN_PART } from '../../constants/terrain';
import { TOOL_ICONS } from '../../constants/toolIcons';
import type { Marker, Place } from '../../data/schema';
import type { IconSize } from '../../enums/IconSize';
import { LoadState } from '../../enums/LoadState';
import { WallView } from '../../enums/WallView';
import { useHasPainted } from '../../hooks/useHasPainted';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { text } from '../../text_resources';
import type { ClimbEnds, Land, OrbitView, Position3, SceneModel } from '../../types/space';
import { sharePageView } from '../../utils/pageView';
import { drawnMarkers } from '../../utils/drawnMarkers';
import { ContourSpinner } from '../ui/ContourSpinner';
import { CloseButton } from '../ui/CloseButton';
import { IconButton } from '../ui/IconButton';
import type { LandLine } from './TerrainOverlay';
import { TerrainScene } from './TerrainScene';

export interface SceneViewProps {
  /** Names the whole part of the page. */
  label: string;
  /** Undefined while it is not there. */
  model: SceneModel | undefined;
  state: LoadState;
  /** The markers to show. */
  markers: readonly Marker[];
  selected: Marker | undefined;
  /** The other markers are faded. Undefined: none is. */
  highlightedIds: ReadonlySet<string> | undefined;
  foundIds: ReadonlySet<string>;
  /** Containers to mark as empty. */
  emptyIds?: ReadonlySet<string>;
  iconSize: IconSize;
  groupMarkers: boolean;
  places: readonly Place[];
  /** The place that was searched for. */
  shownPlace: Place | undefined;
  /** Routes and the edges of areas. */
  lines: readonly LandLine[];
  /** Which state of each place in the `states` of the model is there. Must stay the same list until one changes. */
  states?: readonly number[];
  /** Where rope climbs are, by the ids of their markers. */
  climbs?: ReadonlyMap<string, ClimbEnds>;
  /** Of markers that are not on the land, by their ids. In metres. */
  heights?: ReadonlyMap<string, number>;
  /** Leaves the trees of the model out when it is false. */
  showTrees?: boolean;
  /**
   * Where the view goes on when the model changes to another of the same place. Left out: a new model starts with all of
   * it in view.
   */
  goOn?: (view: OrbitView, land: Land) => OrbitView;
  /** Where the open floor starts in a model of several. */
  origin?: Position3;
  /** For rooms: which of their walls are low. */
  walls?: WallView;
  /** Notices with independent visibility and dismiss actions. */
  warningMessages: readonly TerrainWarningMessage[];
  showHint: boolean;
  onHideHint: () => void;
  onSelect: (marker: Marker) => void;
  onCloseMarker: () => void;
  /** Back to the flat map or plan. */
  leave: { label: string; onLeave: () => void };
  /** The button with the settings of the map. */
  settings: ReactNode;
  /** More buttons, after the one that leaves. */
  tools?: ReactNode;
  /** Something lies over the whole map: it cannot be used or focused. */
  isCovered: boolean;
  /** The card of the open marker. */
  card: ReactNode;
  /** Controls and panels over the map. */
  children?: ReactNode;
}

export interface TerrainWarningMessage {
  warning: string;
  showInProgress: boolean;
  showWarning: boolean;
  onHideWarning: () => void;
}

/** A 3D picture with markers over it, its controls, and the card of the open marker. */
export function SceneView({
  label,
  model,
  state,
  markers,
  selected,
  highlightedIds,
  foundIds,
  emptyIds,
  iconSize,
  groupMarkers,
  places,
  shownPlace,
  lines,
  states = NO_STATES,
  climbs = NO_CLIMBS,
  heights = NO_HEIGHTS,
  showTrees = true,
  goOn,
  origin,
  walls = WallView.Full,
  warningMessages,
  showHint,
  onHideHint,
  onSelect,
  onCloseMarker,
  leave,
  settings,
  tools,
  isCovered,
  card,
  children,
}: SceneViewProps) {
  const isPhone = useMediaQuery(PHONE_QUERY);
  const host = useRef<HTMLDivElement>(null);
  // Building it can take a second, in which the browser shows nothing new: the message has to be there before.
  const hasPainted = useHasPainted();
  const scene = useMemo(
    () => (hasPainted && model ? new TerrainScene(model) : undefined),
    [hasPainted, model],
  );
  // This browser or its graphics card could not draw it.
  const [refused, setRefused] = useState<TerrainScene>();
  const isRefused = scene !== undefined && refused === scene;
  // The files are there before there is anything to see.
  const [drawn, setDrawn] = useState<TerrainScene>();
  const isDrawn = scene !== undefined && drawn === scene;

  const lastView = useRef<OrbitView>(undefined);
  useEffect(() => {
    if (!scene || !host.current) return;
    scene.attach(
      host.current,
      () => setRefused(scene),
      () => setDrawn(scene),
      lastView.current && goOn?.(lastView.current, scene.land),
    );
    return () => {
      lastView.current = scene.controls()?.current();
      scene.detach();
    };
    // Only another model starts anew.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  useEffect(() => {
    if (!scene || isCovered) return;
    return sharePageView(() => {
      const view = scene.controls()?.current();
      if (!view || !origin) return view && { orbit: view };
      const { x, y, z } = view.target;
      const target = { x: x - origin.x, y: y - origin.y, z: z - origin.z };
      return { orbit: { ...view, target } };
    });
  }, [scene, isCovered, origin]);

  const drawnBadges = useMemo(
    () =>
      drawnMarkers(markers, {
        iconSize,
        foundIds,
        emptyIds,
        selectedId: selected?.id,
        highlightedIds,
      }),
    [markers, iconSize, foundIds, emptyIds, selected?.id, highlightedIds],
  );
  // These come after the scene is on the page, also when it is put there again.
  useEffect(() => scene?.setMarkers(drawnBadges, groupMarkers), [scene, drawnBadges, groupMarkers]);
  useEffect(() => scene?.setPlaces(places, shownPlace), [scene, places, shownPlace]);
  useEffect(() => scene?.setLines(lines), [scene, lines]);
  useEffect(() => scene?.setStates(states), [scene, states]);
  useEffect(() => scene?.setTrees(showTrees), [scene, showTrees]);
  useEffect(() => scene?.setWalls(walls), [scene, walls]);
  useEffect(() => scene?.setClimbs(climbs), [scene, climbs]);
  useEffect(() => scene?.setHeights(heights), [scene, heights]);
  useEffect(
    () => scene?.setHandlers({ onSelect, onClickLand: onCloseMarker }),
    [scene, onSelect, onCloseMarker],
  );
  const lowest = isPhone ? SHOWN_PART.overCard : SHOWN_PART.most;
  useEffect(() => {
    if (!selected) return;
    const height = climbs.get(selected.id)?.top.y ?? heights.get(selected.id);
    scene?.show(selected, lowest, height);
    // Only when another marker opens: its other changes, such as being found, do not move the map.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, selected?.id, lowest]);
  useEffect(() => {
    if (shownPlace) scene?.show(shownPlace, SHOWN_PART.most);
  }, [scene, shownPlace]);

  // The keyboard goes on from here, not from the map behind.
  useEffect(() => host.current?.focus(), []);

  const isFailed = isRefused || state === LoadState.Failed;
  const isLoading = !isFailed && !isDrawn;
  const message = isFailed ? text.terrain.failed : isLoading && text.terrain.loading;
  const controls = () => scene?.controls();

  return (
    <section
      className="terrain"
      aria-label={label}
      inert={isCovered}
      onKeyDown={({ key }) => {
        if (key === 'Escape' && selected) onCloseMarker();
      }}
    >
      <div
        ref={host}
        className="terrain-host"
        tabIndex={0}
        role="application"
        aria-label={text.terrain.label}
      />
      {children}
      <div className="map-tools">
        {settings}
        <IconButton
          label={leave.label}
          path={TOOL_ICONS.flatMap}
          isPrimary
          onClick={leave.onLeave}
        />
        {tools}
        <IconButton
          label={text.terrain.topView}
          path={TOOL_ICONS.topView}
          onClick={() => controls()?.toggleTop()}
        />
        <IconButton
          label={text.terrain.fit}
          path={TOOL_ICONS.fit}
          onClick={() => controls()?.fit()}
        />
      </div>
      <div className="terrain-turn">
        <div className="map-rotation">
          <IconButton
            label={text.map.northUp}
            path={TOOL_ICONS.north}
            onClick={() => controls()?.turnNorth()}
          />
          <IconButton
            label={text.map.turnLeft}
            path={TOOL_ICONS.turnLeft}
            onClick={() => controls()?.turn(1)}
          />
          <IconButton
            label={text.map.turnRight}
            path={TOOL_ICONS.turnRight}
            onClick={() => controls()?.turn(-1)}
          />
        </div>
        <div className="map-rotation">
          <IconButton
            label={text.terrain.zoomIn}
            path={TOOL_ICONS.zoomIn}
            onClick={() => controls()?.zoom(1)}
          />
          <IconButton
            label={text.terrain.zoomOut}
            path={TOOL_ICONS.zoomOut}
            onClick={() => controls()?.zoom(-1)}
          />
        </div>
      </div>
      <div role="status" className="map-loading">
        {message && (
          <p className="page-loading">
            {isLoading && <ContourSpinner />}
            {message}
          </p>
        )}
      </div>
      <div className="terrain-notes">
        {warningMessages.map(
          ({ warning, showInProgress, showWarning, onHideWarning }, index) =>
            showWarning && (
              <p className="terrain-warning" key={index}>
                <span>
                  {showInProgress && <strong>{text.terrain.inProgress}</strong>}
                  {warning}
                </span>
                <CloseButton label={text.terrain.hideWarning} onClick={onHideWarning} />
              </p>
            ),
        )}
        {showHint && !message && !card && (
          <p className="terrain-hint">
            {text.terrain.hint}
            <CloseButton label={text.terrain.hideHint} onClick={onHideHint} />
          </p>
        )}
      </div>
      {card && <div className="terrain-card">{card}</div>}
    </section>
  );
}
