import { Marker, Polyline, Tooltip } from 'react-leaflet';
import { DRAWING_COLOR_VALUES, DRAWING_TOUCH_WEIGHT } from '../../constants/drawings';
import { ROUTE_DASHES, ROUTE_WEIGHT } from '../../constants/routes';
import type { Route } from '../../data/progress';
import type { Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { routeEndIcon } from './routeEndIcon';

interface RouteLineProps {
  route: Route;
  image: Size;
  /** Leave out while the map is used for something else. */
  onSelect?: () => void;
}

/** A dashed pencil line, crossed out at both ends. */
export function RouteLine({ route, image, onSelect }: RouteLineProps) {
  const positions = route.points.map((point) => toLatLng(point, image));
  const ends = [positions[0], positions[positions.length - 1]];

  return (
    <>
      <Polyline
        className="route"
        positions={positions}
        interactive={false}
        pathOptions={{
          color: DRAWING_COLOR_VALUES[route.color],
          weight: ROUTE_WEIGHT,
          dashArray: ROUTE_DASHES,
        }}
      />
      {ends.map(
        (position, index) =>
          position && (
            <Marker
              // The start and the end; they never swap.
              key={index}
              position={position}
              icon={routeEndIcon(route.color)}
              interactive={false}
              keyboard={false}
              pane="routes"
            />
          ),
      )}
      {onSelect && (
        // The visible line is too thin to tap, so a wide invisible one lies on top.
        <Polyline
          className="drawing-touch"
          positions={positions}
          bubblingMouseEvents={false}
          pathOptions={{ opacity: 0, weight: DRAWING_TOUCH_WEIGHT }}
          eventHandlers={{ click: onSelect }}
        >
          <Tooltip sticky className="drawing-name">
            <span>{route.name}</span>
          </Tooltip>
        </Polyline>
      )}
    </>
  );
}
