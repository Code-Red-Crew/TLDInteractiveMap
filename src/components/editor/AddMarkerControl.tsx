import { EditorKind } from '../../enums/EditorKind';
import { text } from '../../text_resources';
import type { Editor } from '../../types/editor';
import type { Size } from '../../types/geometry';
import { isInside } from '../../utils/coordinates';
import { MapClicks } from '../map/MapClicks';
import { MapPanel } from '../map/MapPanel';
import { Button } from '../ui/Button';

interface AddMarkerControlProps {
  image: Size;
  isPicking: boolean;
  onChange: (editor: Editor) => void;
}

/** Button on the map that lets the player pick the spot for an own marker. */
export function AddMarkerControl({ image, isPicking, onChange }: AddMarkerControlProps) {
  if (!isPicking) {
    return (
      <MapPanel className="map-toolbar">
        <Button onClick={() => onChange({ kind: EditorKind.PickingSpot })}>
          {text.editor.add}
        </Button>
      </MapPanel>
    );
  }

  return (
    <>
      <MapClicks
        image={image}
        onClick={(position) => {
          if (isInside(position, image)) onChange({ kind: EditorKind.NewMarker, position });
        }}
      />
      <MapPanel className="map-toolbar">
        <span role="status">{text.editor.pickSpot}</span>
        <Button onClick={() => onChange({ kind: EditorKind.Closed })}>{text.editor.cancel}</Button>
      </MapPanel>
    </>
  );
}
