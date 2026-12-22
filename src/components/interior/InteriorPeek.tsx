import type { Interior } from '../../data/interiorSchema';
import { text } from '../../text_resources';
import { markerCount } from '../../utils/interiors';

interface InteriorPeekProps {
  interior: Interior;
  onLookInside: () => void;
}

/** Small plans of a building's floors on its card, which open the building. */
export function InteriorPeek({ interior, onLookInside }: InteriorPeekProps) {
  const { floors } = interior;

  return (
    <button type="button" className="interior-peek" onClick={onLookInside}>
      <span className="interior-peek-plans">
        {floors.map(({ id, plan }) => (
          <img
            key={id}
            src={import.meta.env.BASE_URL + plan.src}
            width={plan.width}
            height={plan.height}
            alt=""
          />
        ))}
      </span>
      <span className="interior-peek-label">{text.interior.lookInside}</span>
      <small>{text.interior.contents(markerCount(interior), floors.length)}</small>
    </button>
  );
}
