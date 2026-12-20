import { MIN_ROUTE_POINTS } from '../../constants/routes';
import { EditorKind } from '../../enums/EditorKind';
import { text } from '../../text_resources';
import type { Editor } from '../../types/editor';
import { MapPanel } from '../map/MapPanel';
import { Button } from '../ui/Button';

interface MapToolbarProps {
  editor: Editor;
  onChange: (editor: Editor) => void;
}

/** Buttons on the map for adding markers, routes and areas. */
export function MapToolbar({ editor, onChange }: MapToolbarProps) {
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
    return (
      <>
        <Button onClick={() => onChange({ kind: EditorKind.PickingSpot })}>
          {text.editor.add}
        </Button>
        <Button onClick={() => onChange({ kind: EditorKind.DrawingRoute, points: [] })}>
          {text.routes.draw}
        </Button>
        <Button onClick={() => onChange({ kind: EditorKind.DrawingArea })}>
          {text.areas.draw}
        </Button>
      </>
    );
  };

  return <MapPanel className="map-toolbar">{content()}</MapPanel>;
}
