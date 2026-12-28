import type { ReactNode } from 'react';
import { MIN_ROUTE_POINTS } from '../../constants/routes';
import { TOOL_ICONS } from '../../constants/toolIcons';
import { EditorKind } from '../../enums/EditorKind';
import { text } from '../../text_resources';
import type { Editor } from '../../types/editor';
import { MapPanel } from '../map/MapPanel';
import { Button } from '../ui/Button';
import { IconButton } from '../ui/IconButton';

interface MapToolbarProps {
  editor: Editor;
  onChange: (editor: Editor) => void;
  /** Opens the 3D map. Left out when the region has none. */
  onOpenTerrain?: () => void;
  /** The button with the settings of the map. */
  settings: ReactNode;
}

/**
 * Buttons on the map for adding markers, routes and areas, and for the 3D map. While the player picks a spot or
 * draws, a bar with a hint and the steps takes their place.
 */
export function MapToolbar({ editor, onChange, onOpenTerrain, settings }: MapToolbarProps) {
  const cancel = (
    <Button onClick={() => onChange({ kind: EditorKind.Closed })}>{text.editor.cancel}</Button>
  );

  const content = () => {
    if (editor.kind === EditorKind.PickingSpot) {
      return (
        <>
          <span role="status">{text.editor.pickSpot}</span>
          {cancel}
        </>
      );
    }
    if (editor.kind === EditorKind.DrawingRoute) {
      const { points } = editor;
      return (
        <>
          <span role="status">{text.routes.drawHint(points.length)}</span>
          <Button
            disabled={points.length < MIN_ROUTE_POINTS}
            onClick={() => onChange({ kind: EditorKind.NewRoute, points })}
          >
            {text.routes.finish}
          </Button>
          <Button
            disabled={points.length === 0}
            onClick={() => onChange({ kind: editor.kind, points: points.slice(0, -1) })}
          >
            {text.routes.undo}
          </Button>
          {cancel}
        </>
      );
    }
    if (editor.kind === EditorKind.DrawingArea) {
      return (
        <>
          <span role="status">{editor.center ? text.areas.edgeHint : text.areas.centerHint}</span>
          {cancel}
        </>
      );
    }
    return null;
  };

  const drawing = content();
  if (drawing) return <MapPanel className="map-toolbar">{drawing}</MapPanel>;

  return (
    <MapPanel className="map-tools">
      {settings}
      {onOpenTerrain && (
        <IconButton
          label={text.terrain.open}
          path={TOOL_ICONS.terrain}
          isPrimary
          onClick={onOpenTerrain}
        />
      )}
      <IconButton
        label={text.editor.add}
        path={TOOL_ICONS.addMarker}
        onClick={() => onChange({ kind: EditorKind.PickingSpot })}
      />
      <IconButton
        label={text.routes.draw}
        path={TOOL_ICONS.drawRoute}
        isDashed
        onClick={() => onChange({ kind: EditorKind.DrawingRoute, points: [] })}
      />
      <IconButton
        label={text.areas.draw}
        path={TOOL_ICONS.markArea}
        isDashed
        onClick={() => onChange({ kind: EditorKind.DrawingArea })}
      />
    </MapPanel>
  );
}
