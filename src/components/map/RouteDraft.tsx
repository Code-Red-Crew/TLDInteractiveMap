import { CircleMarker, Polyline } from 'react-leaflet';
import { DRAWING_COLOR_VALUES } from '../../constants/drawings';
import { ROUTE_POINT_RADIUS, ROUTE_WEIGHT } from '../../constants/routes';
import { DrawingColor } from '../../enums/DrawingColor';
import type { Point, Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';

interface RouteDraftProps {
  points: readonly Point[];
  image: Size;
}

/** The route while it is being drawn, with a dot for each point. */
export function RouteDraft({ points, image }: RouteDraftProps) {
  const positions = points.map((point) => toLatLng(point, image));
  const color = DRAWING_COLOR_VALUES[DrawingColor.Red];

  return (
    <>
      <Polyline
        positions={positions}
        interactive={false}
        pathOptions={{ color, weight: ROUTE_WEIGHT }}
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
