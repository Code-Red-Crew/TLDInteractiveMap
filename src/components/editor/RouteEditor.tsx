import type { Route } from '../../data/progress';
import { EditorKind } from '../../enums/EditorKind';
import { text } from '../../text_resources';
import type { Editor } from '../../types/editor';
import { createId } from '../../utils/createId';
import { Dialog } from '../ui/Dialog';
import { RouteForm } from './RouteForm';

interface RouteEditorProps {
  editor: Editor;
  routes: readonly Route[];
  isShared: (routeId: string) => boolean;
  onSave: (route: Route, shared: boolean) => void;
  onDelete: (routeId: string) => void;
  onClose: () => void;
}

/** Dialog for a route that was just drawn, or for an existing one. */
export function RouteEditor({
  editor,
  routes,
  isShared,
  onSave,
  onDelete,
  onClose,
}: RouteEditorProps) {
  // Undefined also when another tab has just deleted the route.
  const route =
    editor.kind === EditorKind.Route ? routes.find(({ id }) => id === editor.routeId) : undefined;

  const form = () => {
    if (editor.kind === EditorKind.NewRoute) {
      return (
        <RouteForm
          shared={false}
          onSave={(details, shared) => {
            onSave({ id: createId(), ...details, points: [...editor.points] }, shared);
            onClose();
          }}
        />
      );
    }
    if (!route) return undefined;
    return (
      <RouteForm
        route={route}
        shared={isShared(route.id)}
        onSave={(details, shared) => {
          onSave({ ...route, ...details }, shared);
          onClose();
        }}
        onDelete={() => {
          if (!window.confirm(text.editor.confirmDelete(route.name))) return;
          onDelete(route.id);
          onClose();
        }}
      />
    );
  };

  const content = form();
  return (
    <Dialog
      title={text.editor.titles[editor.kind]}
      open={content !== undefined}
      closeLabel={text.editor.close}
      onClose={onClose}
    >
      {content}
    </Dialog>
  );
}
