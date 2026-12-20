import { ICON_SIZES } from '../../constants/markers';
import type { IconSize } from '../../enums/IconSize';
import { text } from '../../text_resources';
import { SelectField } from '../ui/SelectField';

interface IconSizeSelectProps {
  value: IconSize;
  onChange: (size: IconSize) => void;
}

export function IconSizeSelect({ value, onChange }: IconSizeSelectProps) {
  return (
    <SelectField
      label={text.settings.iconSize}
      options={ICON_SIZES.map((id) => ({ id, name: text.settings.iconSizes[id] }))}
      value={value}
      onChange={onChange}
    />
  );
}
