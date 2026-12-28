import { MAX_DRAWING_NAME_LENGTH } from '../../constants/drawings';
import { MAX_ROUTE_POINTS, MIN_ROUTE_POINTS } from '../../constants/routes';
import type { Route } from '../../data/progress';
import { workshopText as text } from '../../text_resources/workshop';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';

interface RoutePanelProps {
  routes: readonly Route[];
  open: Route | undefined;
  /** A press on the map adds a point to the open route. */
  isAdding: boolean;
  /** A point of the open route is chosen. */
  hasPoint: boolean;
  onOpen: (routeId: string) => void;
  onNew: () => void;
  onRename: (name: string) => void;
  onToggleAdding: () => void;
  onRemovePoint: () => void;
  onRemove: () => void;
}

/** The player's routes in the region, and what can be done with the open one. */
export function RoutePanel({
  routes,
  open,
  isAdding,
  hasPoint,
  onOpen,
  onNew,
  onRename,
  onToggleAdding,
  onRemovePoint,
  onRemove,
}: RoutePanelProps) {
  return (
    <>
      <p>{text.routesHint}</p>
      {routes.length === 0 && <p>{text.noRoutes}</p>}
      <ul className="workshop-changes" aria-label={text.routes}>
        {routes.map(({ id, name, points }) => (
          <li key={id}>
            <button type="button" aria-pressed={id === open?.id} onClick={() => onOpen(id)}>
              {name}
              <small>{text.linePoints(points.length)}</small>
            </button>
          </li>
        ))}
      </ul>
      <Button onClick={onNew}>{text.newRoute}</Button>
      {open && (
        <div className="workshop-form">
          <TextField
            label={text.routeName}
            value={open.name}
            maxLength={MAX_DRAWING_NAME_LENGTH}
            onChange={onRename}
          />
          {open.points.length < MIN_ROUTE_POINTS && <p role="status">{text.shortRoute}</p>}
          <Button disabled={open.points.length >= MAX_ROUTE_POINTS} onClick={onToggleAdding}>
            {isAdding ? text.stopAdding : text.addPoints}
          </Button>
          <Button disabled={!hasPoint} onClick={onRemovePoint}>
            {text.removePoint}
          </Button>
          <Button onClick={onRemove}>{text.removeRoute}</Button>
        </div>
      )}
    </>
  );
}
