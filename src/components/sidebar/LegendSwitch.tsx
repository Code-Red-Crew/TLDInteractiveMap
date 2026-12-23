import type { ReactNode } from 'react';
import { text } from '../../text_resources';
import { CheckboxField } from '../ui/CheckboxField';

interface LegendSwitchProps {
  icon: ReactNode;
  label: string;
  /** What the markers have in common. */
  hint: string;
  checked: boolean;
  foundCount: number;
  totalCount: number;
  onChange: () => void;
}

/** Legend key for markers of any type that have something in common, and a switch to hide them. */
export function LegendSwitch({
  icon,
  label,
  hint,
  checked,
  foundCount,
  totalCount,
  onChange,
}: LegendSwitchProps) {
  return (
    <div className="legend-switch">
      <CheckboxField checked={checked} onChange={onChange}>
        {icon}
        {label}
        <span className="leader" />
        <span className="count">{text.sidebar.count(foundCount, totalCount)}</span>
      </CheckboxField>
      <p>{hint}</p>
    </div>
  );
}
