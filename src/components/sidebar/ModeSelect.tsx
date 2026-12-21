import { text } from '../../text_resources';
import type { ModeFilter } from '../../types/filters';
import { modeOptions } from '../../utils/modeOptions';
import { SelectField } from '../ui/SelectField';

interface ModeSelectProps {
  value: ModeFilter;
  onChange: (mode: ModeFilter) => void;
}

export function ModeSelect({ value, onChange }: ModeSelectProps) {
  return (
    <SelectField<ModeFilter>
      label={text.sidebar.mode}
      options={modeOptions()}
      value={value}
      onChange={onChange}
    />
  );
}
