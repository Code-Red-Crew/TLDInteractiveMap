import { ROUTE_COLOR_VALUES } from '../../constants/routes';
import type { Route } from '../../data/progress';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';
import { ColorSwatch } from '../ui/ColorSwatch';

interface RouteListProps {
  routes: readonly Route[];
  visible: boolean;
  onToggleVisible: () => void;
  onEdit: (routeId: string) => void;
}

/** The routes of the region. Also the way to edit them without a mouse or touch screen. */
export function RouteList({ routes, visible, onToggleVisible, onEdit }: RouteListProps) {
  if (routes.length === 0) return null;

  return (
    <fieldset className="route-list">
      <legend>{text.routes.title}</legend>
      <CheckboxField checked={visible} onChange={onToggleVisible}>
        {text.routes.show}
      </CheckboxField>
      <ul>
        {routes.map(({ id, name, color }) => (
          <li key={id}>
            <ColorSwatch color={ROUTE_COLOR_VALUES[color]} />
            <span>{name}</span>
            <Button label={text.routes.editNamed(name)} onClick={() => onEdit(id)}>
              {text.routes.edit}
            </Button>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
