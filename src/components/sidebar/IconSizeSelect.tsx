import { ICON_SIZES } from '../../constants/markers';
import type { IconSize } from '../../enums/IconSize';
import { text } from '../../text_resources';
import { SegmentedField } from '../ui/SegmentedField';

interface IconSizeSelectProps {
  value: IconSize;
  onChange: (size: IconSize) => void;
}

export function IconSizeSelect({ value, onChange }: IconSizeSelectProps) {
  return (
    <SegmentedField
      label={text.settings.iconSize}
      hideLabel
      options={ICON_SIZES.map((id) => ({ id, name: text.settings.iconSizes[id] }))}
      value={value}
      onChange={onChange}
    />
  );
}
