import type { EditLayer } from '../../enums/EditLayer';
import { workshopText as text } from '../../text_resources/workshop';
import { CheckboxField } from '../ui/CheckboxField';

interface LayerListProps {
  /** How many things each layer has. */
  counts: ReadonlyMap<EditLayer, number>;
  hidden: ReadonlySet<EditLayer>;
  onToggle: (layer: EditLayer) => void;
}

/** Switches for what the workshop shows. What is hidden cannot be chosen by accident. */
export function LayerList({ counts, hidden, onToggle }: LayerListProps) {
  return (
    <fieldset>
      <legend>{text.layersTitle}</legend>
      {[...counts].map(([layer, count]) => (
        <CheckboxField key={layer} checked={!hidden.has(layer)} onChange={() => onToggle(layer)}>
          {text.layerCount(text.layers[layer], count)}
        </CheckboxField>
      ))}
    </fieldset>
  );
}
