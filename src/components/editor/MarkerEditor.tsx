import type { Marker, Region } from '../../data/schema';
import { EditorKind } from '../../enums/EditorKind';
import { text } from '../../text_resources';
import type { Editor } from '../../types/editor';
import { createOwnMarkerId } from '../../utils/ownMarkers';
import { Dialog } from '../ui/Dialog';
import { NoteForm } from './NoteForm';
import { OwnMarkerForm } from './OwnMarkerForm';

interface MarkerEditorProps {
  editor: Editor;
  /** The current region, with the own markers. */
  region: Region;
  notes: Readonly<Record<string, string>>;
  isShared: (markerId: string) => boolean;
  onSaveNote: (markerId: string, note: string) => void;
  onSaveMarker: (marker: Marker, shared: boolean) => void;
  onDeleteMarker: (markerId: string) => void;
  onClose: () => void;
}

/** Dialog for the note of a marker, or for an own marker. */
export function MarkerEditor({
  editor,
  region,
  notes,
  isShared,
  onSaveNote,
  onSaveMarker,
  onDeleteMarker,
  onClose,
}: MarkerEditorProps) {
  // Undefined also when another tab has just deleted the marker.
  const marker =
    'markerId' in editor ? region.markers.find(({ id }) => id === editor.markerId) : undefined;

  const form = () => {
    if (editor.kind === EditorKind.NewMarker) {
      const { position } = editor;
      return (
        <OwnMarkerForm
          shared={false}
          onSave={(details, shared) => {
            onSaveMarker({ id: createOwnMarkerId(), ...details, ...position }, shared);
            onClose();
          }}
        />
      );
    }
    if (!marker) return undefined;
    if (editor.kind === EditorKind.Note) {
      return (
        <NoteForm
          markerName={marker.name}
          note={notes[marker.id] ?? ''}
          onSave={(note) => {
            onSaveNote(marker.id, note);
            onClose();
          }}
        />
      );
    }
    return (
      <OwnMarkerForm
        marker={marker}
        shared={isShared(marker.id)}
        onSave={(details, shared) => {
          onSaveMarker({ ...marker, ...details }, shared);
          onClose();
        }}
        onDelete={() => {
          if (!window.confirm(text.editor.confirmDelete(marker.name))) return;
          onDeleteMarker(marker.id);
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
