import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PHONE_QUERY } from '../../constants/layout';
import { SHOWN_PART } from '../../constants/terrain';
import { TOOL_ICONS } from '../../constants/toolIcons';
import type { Marker, Place } from '../../data/schema';
import type { IconSize } from '../../enums/IconSize';
import { LoadState } from '../../enums/LoadState';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { text } from '../../text_resources';
import type { SceneModel } from '../../types/space';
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
  showHint: boolean;
  onHideHint: () => void;
  onSelect: (marker: Marker) => void;
  onCloseMarker: () => void;
  /** Back to the flat map or plan. */
  leave: { label: string; onLeave: () => void };
  /** Something lies over the whole map: it cannot be used or focused. */
  isCovered: boolean;
  /** The card of the open marker. */
  card: ReactNode;
  /** Controls and panels over the map. */
  children?: ReactNode;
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
  showHint,
  onHideHint,
  onSelect,
  onCloseMarker,
  leave,
  isCovered,
  card,
  children,
}: SceneViewProps) {
  const isPhone = useMediaQuery(PHONE_QUERY);
  const host = useRef<HTMLDivElement>(null);
  const scene = useMemo(() => model && new TerrainScene(model), [model]);
  // This browser or its graphics card could not draw it.
  const [refused, setRefused] = useState<TerrainScene>();
  const isRefused = scene !== undefined && refused === scene;

  useEffect(() => {
    if (!scene || !host.current) return;
    scene.attach(host.current, () => setRefused(scene));
    return () => scene.detach();
  }, [scene]);

  const drawn = useMemo(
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
  useEffect(() => scene?.setMarkers(drawn, groupMarkers), [scene, drawn, groupMarkers]);
  useEffect(() => scene?.setPlaces(places, shownPlace), [scene, places, shownPlace]);
  useEffect(() => scene?.setLines(lines), [scene, lines]);
  useEffect(
    () => scene?.setHandlers({ onSelect, onClickLand: onCloseMarker }),
    [scene, onSelect, onCloseMarker],
  );
  const lowest = isPhone ? SHOWN_PART.overCard : SHOWN_PART.most;
  useEffect(() => {
    if (selected) scene?.show(selected, lowest);
    // Only when another marker opens: its other changes, such as being found, do not move the map.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, selected?.id, lowest]);
  useEffect(() => {
    if (shownPlace) scene?.show(shownPlace, SHOWN_PART.most);
  }, [scene, shownPlace]);

  // The keyboard goes on from here, not from the map behind.
  useEffect(() => host.current?.focus(), []);

  const message = {
    [LoadState.Loading]: text.terrain.loading,
    [LoadState.Failed]: text.terrain.failed,
    [LoadState.Ready]: undefined,
  }[isRefused ? LoadState.Failed : state];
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
        <IconButton
          label={leave.label}
          path={TOOL_ICONS.flatMap}
          isPrimary
          onClick={leave.onLeave}
        />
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
            {state === LoadState.Loading && <ContourSpinner />}
            {message}
          </p>
        )}
      </div>
      {showHint && !message && !card && (
        <p className="terrain-hint">
          {text.terrain.hint}
          <CloseButton label={text.terrain.hideHint} onClick={onHideHint} />
        </p>
      )}
      {card && <div className="terrain-card">{card}</div>}
    </section>
  );
}
