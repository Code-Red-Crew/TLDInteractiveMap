import { CircleMarker, Polyline } from 'react-leaflet';
import { DRAWING_COLOR_VALUES } from '../../constants/drawings';
import {
  ROUTE_DASHES,
  ROUTE_DEFAULT_COLOR,
  ROUTE_POINT_RADIUS,
  ROUTE_WEIGHT,
} from '../../constants/routes';
import type { Point, Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';

interface RouteDraftProps {
  points: readonly Point[];
  image: Size;
}

/** The route while it is being drawn, with a dot for each point. */
export function RouteDraft({ points, image }: RouteDraftProps) {
  const positions = points.map((point) => toLatLng(point, image));
  const color = DRAWING_COLOR_VALUES[ROUTE_DEFAULT_COLOR];

  return (
    <>
      <Polyline
        positions={positions}
        interactive={false}
        className="route-draft"
        pathOptions={{ color, weight: ROUTE_WEIGHT, dashArray: ROUTE_DASHES }}
      />
      {positions.map((position, index) => (
        <CircleMarker
          // Points have no id, and change only at the end of the list.
          key={index}
          className="route-point"
          center={position}
          radius={ROUTE_POINT_RADIUS}
          interactive={false}
          pathOptions={{ color, fillOpacity: 1 }}
        />
      ))}
    </>
  );
}
