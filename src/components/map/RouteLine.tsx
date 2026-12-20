import { Polyline, Tooltip } from 'react-leaflet';
import { DRAWING_COLOR_VALUES, DRAWING_TOUCH_WEIGHT } from '../../constants/drawings';
import { ROUTE_WEIGHT } from '../../constants/routes';
import type { Route } from '../../data/progress';
import type { Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';

interface RouteLineProps {
  route: Route;
  image: Size;
  /** Leave out while the map is used for something else. */
  onSelect?: () => void;
}

export function RouteLine({ route, image, onSelect }: RouteLineProps) {
  const positions = route.points.map((point) => toLatLng(point, image));

  return (
    <>
      <Polyline
        className="route"
        positions={positions}
        interactive={false}
        pathOptions={{ color: DRAWING_COLOR_VALUES[route.color], weight: ROUTE_WEIGHT }}
      />
      {onSelect && (
        // The visible line is too thin to tap, so a wide invisible one lies on top.
        <Polyline
          className="drawing-touch"
          positions={positions}
          bubblingMouseEvents={false}
          pathOptions={{ opacity: 0, weight: DRAWING_TOUCH_WEIGHT }}
          eventHandlers={{ click: onSelect }}
        >
          <Tooltip sticky>{route.name}</Tooltip>
        </Polyline>
      )}
    </>
  );
}
