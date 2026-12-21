import type { ReactNode } from 'react';
import { text } from '../../text_resources';
import type { ModeFilter } from '../../types/filters';
import { modeOptions } from '../../utils/modeOptions';
import { SegmentedField } from '../ui/SegmentedField';
import { MapPanel } from './MapPanel';

interface ModeTabsProps {
  value: ModeFilter;
  onChange: (mode: ModeFilter) => void;
  /** Shown at the start of the row, such as the button that brings back the sidebar. */
  before?: ReactNode;
}

/** Difficulty of the current run, as tabs along the top of the map. */
export function ModeTabs({ value, onChange, before }: ModeTabsProps) {
  return (
    <MapPanel className="mode-tabs">
      {before}
      <SegmentedField<ModeFilter>
        label={text.sidebar.mode}
        hideLabel
        options={modeOptions()}
        value={value}
        onChange={onChange}
      />
    </MapPanel>
  );
}
