import { useState } from 'react';
import * as z from 'zod';
import { INSIDES_OPEN_KEY } from '../../constants/workshop';
import type { Route } from '../../data/progress';
import { EditedFile } from '../../enums/EditedFile';
import { useSessionState } from '../../hooks/useSessionState';
import { workshopText as text } from '../../text_resources/workshop';
import { Button } from '../ui/Button';
import { InsidePanel } from './InsidePanel';
import { WorkshopDialog } from './WorkshopDialog';
import '../../styles/workshop.css';

export interface RouteStore {
  routes: readonly Route[];
  save: (route: Route) => void;
  remove: (routeId: string) => void;
}

interface WorkshopProps {
  region: { id: string; name: string };
  /** The open building and its floor. */
  inside: { interiorId: string; floorId: string; name: string } | undefined;
  /** The player's routes in the region. */
  routeStore: RouteStore;
}

/** Developer tool to move, turn, add and remove what is on the open map or floor, and to edit routes. */
export function Workshop({ region, inside, routeStore }: WorkshopProps) {
  const [isOpen, setOpen] = useState(false);
  const [isListOpen, setListOpen] = useSessionState(INSIDES_OPEN_KEY, z.boolean(), false);

  return (
    <div className="workshop-entry">
      <Button onClick={() => setOpen(true)}>{text.open}</Button>
      <Button onClick={() => setListOpen(!isListOpen)}>{text.insides.title}</Button>
      {isListOpen && <InsidePanel onClose={() => setListOpen(false)} />}
      {isOpen && (
        <WorkshopDialog
          kind={inside ? EditedFile.Interiors : EditedFile.Regions}
          id={inside?.interiorId ?? region.id}
          name={inside?.name ?? region.name}
          floorId={inside?.floorId}
          routeStore={inside ? undefined : routeStore}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
