import { useState } from 'react';
import { MARKER_TYPES, TYPE_GROUPS } from '../../constants/markers';
import { SURVIVAL_MODES } from '../../constants/modes';
import { draftToMarker, markerProblems } from '../../data/markerDraft';
import type { Region } from '../../data/schema';
import { MarkerType } from '../../enums/MarkerType';
import { useToggleSet } from '../../hooks/useToggleSet';
import { text } from '../../text_resources';
import { placementText } from '../../text_resources/placement';
import type { Point } from '../../types/geometry';
import { toId } from '../../utils/toId';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';
import { SelectField } from '../ui/SelectField';
import { TextField } from '../ui/TextField';
import { MarkerJson } from './MarkerJson';
import { PositionPicker } from './PositionPicker';

interface PlacementFormProps {
  region: Region;
  onNext: () => void;
}

export function PlacementForm({ region, onNext }: PlacementFormProps) {
  const [position, setPosition] = useState<Point>();
  const [name, setName] = useState('');
  const [id, setId] = useState('');
  const [type, setType] = useState(MarkerType.Building);
  const [description, setDescription] = useState('');
  const { selected: modes, toggle: toggleModes } = useToggleSet(SURVIVAL_MODES);

  const suggestedId = toId(name);
  const typeOptions = MARKER_TYPES.map((option) => ({
    id: option,
    name: placementText.typeOption(text.groups[TYPE_GROUPS[option]], text.types[option]),
  }));
  const marker =
    position &&
    draftToMarker({ id: id || suggestedId, type, name, description, modes, ...position });

  return (
    <div className="placement-form">
      <PositionPicker image={region.image} type={type} position={position} onPick={setPosition} />
      <p>{position ? placementText.position(position.x, position.y) : placementText.hint}</p>
      <TextField label={placementText.name} value={name} onChange={setName} />
      <TextField label={placementText.id} value={id} placeholder={suggestedId} onChange={setId} />
      <SelectField
        label={placementText.type}
        options={typeOptions}
        value={type}
        onChange={setType}
      />
      <TextField label={placementText.description} value={description} onChange={setDescription} />
      <fieldset>
        <legend>{placementText.modes}</legend>
        {SURVIVAL_MODES.map((mode) => (
          <CheckboxField key={mode} checked={modes.has(mode)} onChange={() => toggleModes([mode])}>
            {text.modes[mode]}
          </CheckboxField>
        ))}
      </fieldset>
      {marker && <MarkerJson marker={marker} problems={markerProblems(region, marker)} />}
      <Button onClick={onNext}>{placementText.next}</Button>
    </div>
  );
}
