import { useState } from 'react';
import { SURVIVAL_MODES } from '../../constants/modes';
import type { Marker } from '../../data/schema';
import { text as siteText } from '../../text_resources';
import { workshopText as text } from '../../text_resources/workshop';
import { formOf, markerOfForm, type MarkerForm } from '../../utils/markerForm';
import { toggled } from '../../utils/toggled';
import { TypeSelect } from '../editor/TypeSelect';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';
import { TextAreaField } from '../ui/TextAreaField';
import { TextField } from '../ui/TextField';

interface MarkerFieldsProps {
  marker: Marker;
  onSave: (marker: Marker) => void;
}

/** Everything that a marker says. Render it with a `key` of the marker, so that another one starts anew. */
export function MarkerFields({ marker, onSave }: MarkerFieldsProps) {
  const [form, setForm] = useState(() => formOf(marker));
  const change = (part: Partial<MarkerForm>) => setForm({ ...form, ...part });
  const result = markerOfForm(marker, form);

  return (
    <div className="workshop-form">
      <TextField label={text.markerName} value={form.name} onChange={(name) => change({ name })} />
      <TypeSelect value={form.type} onChange={(type) => change({ type })} />
      <TextField
        label={text.markerDescription}
        value={form.description}
        onChange={(description) => change({ description })}
      />
      <fieldset>
        <legend>{text.markerModes}</legend>
        {SURVIVAL_MODES.map((mode) => (
          <CheckboxField
            key={mode}
            checked={form.modes.has(mode)}
            onChange={() => change({ modes: toggled(form.modes, [mode]) })}
          >
            {siteText.modes[mode]}
          </CheckboxField>
        ))}
      </fieldset>
      <TextAreaField
        label={text.markerMore}
        value={form.more}
        onChange={(more) => change({ more })}
      />
      {'problems' in result ? (
        <ul className="workshop-problems" role="alert">
          {result.problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      ) : (
        <Button isPrimary onClick={() => onSave(result.marker)}>
          {text.applyMarker}
        </Button>
      )}
    </div>
  );
}
