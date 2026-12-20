import { useState } from 'react';
import { MAX_ROUTE_POINTS } from '../constants/routes';
import { MIN_AREA_RADIUS } from '../constants/areas';
import { EditorKind } from '../enums/EditorKind';
import type { Editor } from '../types/editor';
import type { Point } from '../types/geometry';

/** What the player is adding or editing, and what a tap on the map means for it. */
export function useEditor() {
  const [editor, setEditor] = useState<Editor>({ kind: EditorKind.Closed });

  const pickPoint = (point: Point) => {
    if (editor.kind === EditorKind.PickingSpot) {
      setEditor({ kind: EditorKind.NewMarker, position: point });
    } else if (editor.kind === EditorKind.DrawingRoute && editor.points.length < MAX_ROUTE_POINTS) {
      setEditor({ ...editor, points: [...editor.points, point] });
    } else if (editor.kind === EditorKind.DrawingArea) {
      const { center } = editor;
      if (!center) {
        setEditor({ ...editor, center: point });
        return;
      }
      const radius = Math.round(Math.hypot(point.x - center.x, point.y - center.y));
      if (radius >= MIN_AREA_RADIUS) {
        setEditor({ kind: EditorKind.NewArea, circle: { ...center, radius } });
      }
    }
  };

  const isPicking =
    editor.kind === EditorKind.PickingSpot ||
    editor.kind === EditorKind.DrawingRoute ||
    editor.kind === EditorKind.DrawingArea;

  return { editor, setEditor, isPicking, pickPoint };
}
