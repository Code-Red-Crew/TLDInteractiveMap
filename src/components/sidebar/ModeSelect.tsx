import { ALL_MODES, SURVIVAL_MODES } from '../../constants/modes';
import { text } from '../../text_resources';
import type { ModeFilter } from '../../types/filters';
import { SelectField } from '../ui/SelectField';

interface ModeSelectProps {
  value: ModeFilter;
  onChange: (mode: ModeFilter) => void;
}

export function ModeSelect({ value, onChange }: ModeSelectProps) {
  const options = [
    { id: ALL_MODES, name: text.sidebar.allModes },
    ...SURVIVAL_MODES.map((mode) => ({ id: mode, name: text.modes[mode] })),
  ] as const;

  return (
    <SelectField<ModeFilter>
      label={text.sidebar.mode}
      options={options}
      value={value}
      onChange={onChange}
    />
  );
}
