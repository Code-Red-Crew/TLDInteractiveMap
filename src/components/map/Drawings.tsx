import { Pane } from 'react-leaflet';
import type { Area, Route } from '../../data/progress';
import { EditorKind } from '../../enums/EditorKind';
import type { Editor } from '../../types/editor';
import type { Size } from '../../types/geometry';
import { AreaCircle } from './AreaCircle';
import { DrawingDefs } from './DrawingDefs';
import { RouteDraft } from './RouteDraft';
import { RouteLine } from './RouteLine';

interface DrawingsProps {
  image: Size;
  routes: readonly Route[];
  areas: readonly Area[];
  editor: Editor;
  /** Leave out while the map is used for something else. */
  onEdit?: (editor: Editor) => void;
}

/** The player's areas and routes, and the one that is being drawn. */
export function Drawings({ image, routes, areas, editor, onEdit }: DrawingsProps) {
  const draft = 'points' in editor ? editor.points : undefined;
  const center = editor.kind === EditorKind.DrawingArea ? editor.center : undefined;

  return (
    <>
      <DrawingDefs />
      {areas.map((area) => (
        <AreaCircle
          key={area.id}
          area={area}
          image={image}
          onSelect={onEdit && (() => onEdit({ kind: EditorKind.Area, areaId: area.id }))}
        />
      ))}
      {/* Above the areas and below the markers, which are at 600. */}
      <Pane name="routes" style={{ zIndex: 450 }}>
        {routes.map((route) => (
          <RouteLine
            key={route.id}
            route={route}
            image={image}
            onSelect={onEdit && (() => onEdit({ kind: EditorKind.Route, routeId: route.id }))}
          />
        ))}
        <RouteDraft points={draft ?? (center ? [center] : [])} image={image} />
      </Pane>
    </>
  );
}
