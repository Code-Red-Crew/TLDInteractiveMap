import { MAP_BRIGHTNESSES } from '../../constants/map';
import type { MapBrightness } from '../../enums/MapBrightness';
import { text } from '../../text_resources';
import { SegmentedField } from '../ui/SegmentedField';

interface MapBrightnessSelectProps {
  value: MapBrightness;
  onChange: (brightness: MapBrightness) => void;
}

export function MapBrightnessSelect({ value, onChange }: MapBrightnessSelectProps) {
  return (
    <SegmentedField
      label={text.settings.mapBrightness}
      hideLabel
      options={MAP_BRIGHTNESSES.map((id) => ({ id, name: text.settings.mapBrightnesses[id] }))}
      value={value}
      onChange={onChange}
    />
  );
}
