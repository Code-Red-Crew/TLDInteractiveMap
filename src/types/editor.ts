import type { EditorKind } from '../enums/EditorKind';
import type { Circle, Point } from './geometry';

/** What the player is adding or editing at the moment. */
export type Editor =
  | { kind: EditorKind.Closed | EditorKind.PickingSpot }
  | { kind: EditorKind.NewMarker; position: Point }
  | { kind: EditorKind.OwnMarker | EditorKind.Note; markerId: string }
  | { kind: EditorKind.DrawingRoute | EditorKind.NewRoute; points: readonly Point[] }
  | { kind: EditorKind.Route; routeId: string }
  /** Without a center, the next tap sets it. The one after that sets the edge. */
  | { kind: EditorKind.DrawingArea; center?: Point }
  | { kind: EditorKind.NewArea; circle: Circle }
  | { kind: EditorKind.Area; areaId: string };
