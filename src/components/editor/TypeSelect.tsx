import { MARKER_TYPES, TYPE_GROUPS } from '../../constants/markers';
import type { MarkerType } from '../../enums/MarkerType';
import { text } from '../../text_resources';
import { SelectField } from '../ui/SelectField';

interface TypeSelectProps {
  value: MarkerType;
  onChange: (type: MarkerType) => void;
}

export function TypeSelect({ value, onChange }: TypeSelectProps) {
  const options = MARKER_TYPES.map((type) => ({
    id: type,
    name: text.editor.typeOption(text.groups[TYPE_GROUPS[type]], text.types[type]),
  }));

  return (
    <SelectField label={text.editor.type} options={options} value={value} onChange={onChange} />
  );
}
