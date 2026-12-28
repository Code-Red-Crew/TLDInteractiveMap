import { DEGREE_STEPS, METRE_STEPS } from '../../constants/workshop';
import { workshopText as text } from '../../text_resources/workshop';
import type { SnapSteps } from '../../utils/snap';
import { CheckboxField } from '../ui/CheckboxField';
import { SelectField } from '../ui/SelectField';

const options = (steps: readonly number[], nameOf: (step: number) => string) =>
  steps.map((step) => ({ id: String(step), name: nameOf(step) }));
const metreOptions = options(METRE_STEPS, text.metreStep);
const degreeOptions = options(DEGREE_STEPS, text.degreeStep);

interface SnapFieldsProps {
  isOn: boolean;
  steps: SnapSteps;
  onToggle: () => void;
  onChange: (steps: SnapSteps) => void;
}

/** Whether things snap to a grid and to round angles while they are dragged, and how large the steps are. */
export function SnapFields({ isOn, steps, onToggle, onChange }: SnapFieldsProps) {
  return (
    <fieldset>
      <legend>{text.snapTitle}</legend>
      <CheckboxField checked={isOn} onChange={onToggle}>
        {text.snap}
      </CheckboxField>
      {isOn && (
        <div className="workshop-fields">
          <SelectField
            label={text.metreSteps}
            options={metreOptions}
            value={String(steps.metres)}
            onChange={(metres) => onChange({ ...steps, metres: Number(metres) })}
          />
          <SelectField
            label={text.degreeSteps}
            options={degreeOptions}
            value={String(steps.degrees)}
            onChange={(degrees) => onChange({ ...steps, degrees: Number(degrees) })}
          />
        </div>
      )}
      <p>{text.snapHint}</p>
    </fieldset>
  );
}
