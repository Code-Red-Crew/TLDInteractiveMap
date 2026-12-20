import { useState } from 'react';
import { MAX_ROUTE_POINTS } from '../constants/routes';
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
    }
  };

  const isPicking =
    editor.kind === EditorKind.PickingSpot || editor.kind === EditorKind.DrawingRoute;

  return { editor, setEditor, isPicking, pickPoint };
}
