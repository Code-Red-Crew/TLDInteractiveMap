import type { LayerAbilities } from '../../constants/workshop';
import type { Placement } from '../../data/editsSchema';
import { workshopText as text } from '../../text_resources/workshop';
import { Button } from '../ui/Button';
import { NumberField } from '../ui/NumberField';

interface PlacementFieldsProps {
  placement: Placement;
  abilities: LayerAbilities;
  metresPerPixel: number;
  /** Metres. The height of the ground at the spot. Left out for what need not stand on it. */
  ground?: number;
  onChange: (placement: Placement) => void;
}

/** Exact numbers for where the chosen thing stands. */
export function PlacementFields({
  placement,
  abilities,
  metresPerPixel,
  ground,
  onChange,
}: PlacementFieldsProps) {
  const { x, y, height, turn, scale } = placement;
  return (
    <div className="workshop-fields">
      <NumberField
        label={text.x}
        value={x}
        onChange={(value) => onChange({ ...placement, x: value })}
      />
      <NumberField
        label={text.y}
        value={y}
        onChange={(value) => onChange({ ...placement, y: value })}
      />
      {abilities.lift && height !== undefined && (
        <NumberField
          label={text.height}
          value={height}
          step={0.1}
          onChange={(value) => onChange({ ...placement, height: value })}
        />
      )}
      {abilities.turn && turn !== undefined && (
        <NumberField
          label={text.turn}
          value={turn}
          onChange={(value) => onChange({ ...placement, turn: value })}
        />
      )}
      {abilities.scale && scale !== undefined && (
        <NumberField
          label={text.scale}
          value={scale}
          step={0.05}
          onChange={(value) => onChange({ ...placement, scale: value })}
        />
      )}
      <p>{text.inMetres((x * metresPerPixel).toFixed(1), (y * metresPerPixel).toFixed(1))}</p>
      {ground !== undefined && height !== undefined && (
        <>
          <p>{text.overGround((height - ground).toFixed(2))}</p>
          <Button onClick={() => onChange({ ...placement, height: ground })}>
            {text.toGround}
          </Button>
        </>
      )}
    </div>
  );
}
