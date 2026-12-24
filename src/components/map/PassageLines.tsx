import { Polyline } from 'react-leaflet';
import { PASSAGE_STYLE } from '../../constants/passages';
import type { Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import type { Passage } from '../../utils/passages';

interface PassageLinesProps {
  passages: readonly Passage[];
  image: Size;
}

/** Dotted lines between the entrances of one cave or mine: straight, not the way that the tunnel takes. */
export function PassageLines({ passages, image }: PassageLinesProps) {
  return passages.map(([from, to]) => (
    <Polyline
      key={`${from.id}/${to.id}`}
      className="passage"
      positions={[toLatLng(from, image), toLatLng(to, image)]}
      interactive={false}
      pathOptions={PASSAGE_STYLE}
    />
  ));
}
