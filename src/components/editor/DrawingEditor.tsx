import type { Drawing } from '../../data/progress';
import type { DrawingColor } from '../../enums/DrawingColor';
import { text } from '../../text_resources';
import { createId } from '../../utils/createId';
import { Dialog } from '../ui/Dialog';
import { DrawingForm } from './DrawingForm';

interface DrawingEditorProps<T extends Drawing> {
  title: string;
  /** The shape that was just drawn. */
  newShape: Omit<T, keyof Drawing> | undefined;
  /** The existing route or area to edit. */
  drawing: T | undefined;
  /** Colour of a new one. */
  defaultColor: DrawingColor;
  isShared: (id: string) => boolean;
  onSave: (drawing: Omit<T, keyof Drawing> & Drawing, shared: boolean) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

/** Dialog for a route or area. Closed when there is neither a new one nor one to edit. */
export function DrawingEditor<T extends Drawing>({
  title,
  newShape,
  drawing,
  defaultColor,
  isShared,
  onSave,
  onDelete,
  onClose,
}: DrawingEditorProps<T>) {
  const form = () => {
    if (newShape) {
      return (
        <DrawingForm
          defaultColor={defaultColor}
          shared={false}
          onSave={(details, shared) => {
            onSave({ ...newShape, ...details, id: createId() }, shared);
            onClose();
          }}
        />
      );
    }
    if (!drawing) return undefined;
    return (
      <DrawingForm
        defaultColor={defaultColor}
        drawing={drawing}
        shared={isShared(drawing.id)}
        onSave={(details, shared) => {
          onSave({ ...drawing, ...details }, shared);
          onClose();
        }}
        onDelete={() => {
          if (!window.confirm(text.editor.confirmDelete(drawing.name))) return;
          onDelete(drawing.id);
          onClose();
        }}
      />
    );
  };

  const content = form();
  return (
    <Dialog
      title={title}
      open={content !== undefined}
      closeLabel={text.editor.close}
      onClose={onClose}
    >
      {content}
    </Dialog>
  );
}
