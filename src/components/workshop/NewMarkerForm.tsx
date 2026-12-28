import { useState } from 'react';
import { MarkerType } from '../../enums/MarkerType';
import { workshopText as text } from '../../text_resources/workshop';
import type { Size } from '../../types/geometry';
import { isInside } from '../../utils/coordinates';
import { typedNumber } from '../../utils/markerForm';
import { toId } from '../../utils/toId';
import { TypeSelect } from '../editor/TypeSelect';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';

/** What a new marker is, before it has a place. */
export interface MarkerStart {
  name: string;
  /** Kebab-case. */
  id: string;
  type: MarkerType;
}

interface NewMarkerFormProps {
  /** Of the map or plan. */
  size: Size;
  /** Lets the map be pressed for its spot. */
  onPick: (start: MarkerStart) => void;
  /** Without a height it stands on the ground. */
  onPlace: (start: MarkerStart, at: { x: number; y: number; height?: number }) => void;
}

/** A new marker, on a spot that is pressed or at exact coordinates. */
export function NewMarkerForm({ size, onPick, onPlace }: NewMarkerFormProps) {
  const [name, setName] = useState('');
  const [id, setId] = useState('');
  const [type, setType] = useState(MarkerType.Building);
  const [typed, setTyped] = useState({ x: '', y: '', z: '' });

  const start = { name: name.trim(), id: toId(id || name) || type, type };
  const [x, y, height] = [typedNumber(typed.x), typedNumber(typed.y), typedNumber(typed.z)];
  const isOnMap = x !== undefined && y !== undefined && isInside({ x, y }, size);
  const hasHeight = typed.z.trim() === '' || height !== undefined;

  return (
    <div className="workshop-form">
      <TextField label={text.markerName} value={name} onChange={setName} />
      <TextField label={text.markerId} value={id} placeholder={toId(name)} onChange={setId} />
      <TypeSelect value={type} onChange={setType} />
      <Button disabled={start.name === ''} onClick={() => onPick(start)}>
        {text.placeMarker}
      </Button>
      <div className="workshop-fields">
        <TextField label={text.x} value={typed.x} onChange={(x) => setTyped({ ...typed, x })} />
        <TextField label={text.y} value={typed.y} onChange={(y) => setTyped({ ...typed, y })} />
        <TextField
          label={text.height}
          value={typed.z}
          placeholder={text.onGround}
          onChange={(z) => setTyped({ ...typed, z })}
        />
      </div>
      <p>{text.coordinatesHint(size.width, size.height)}</p>
      <Button
        disabled={start.name === '' || !isOnMap || !hasHeight}
        onClick={() => {
          if (x !== undefined && y !== undefined) onPlace(start, { x, y, height });
        }}
      >
        {text.placeAtCoordinates}
      </Button>
    </div>
  );
}
