import { useEffect, useMemo, useState } from 'react';
import type { WorkshopSource } from '../../data/workshopSource';
import type { EditedFile } from '../../enums/EditedFile';
import { LoadState } from '../../enums/LoadState';
import { MIN_ROUTE_POINTS } from '../../constants/routes';
import type { Edit } from '../../data/editsSchema';
import type { Route } from '../../data/progress';
import { keepView, keptView } from '../../data/keptViews';
import { saveEdits, savePictures } from '../../data/workshopSource';
import { useHistory } from '../../hooks/useHistory';
import { useLoaded } from '../../hooks/useLoaded';
import { text as siteText } from '../../text_resources';
import { workshopText as text } from '../../text_resources/workshop';
import { pageView, viewOver } from '../../utils/pageView';
import { editedTrails, isTrailEdit } from '../../utils/trails';
import { Button } from '../ui/Button';
import { SelectField } from '../ui/SelectField';
import type { RouteStore } from './Workshop';
import { WorkshopTable } from './WorkshopTable';

/** Everything that can be undone and saved. */
export interface WorkshopState {
  edits: readonly Edit[];
  routes: readonly Route[];
}

interface WorkshopEditorProps {
  kind: EditedFile;
  id: string;
  name: string;
  source: WorkshopSource;
  firstFloorId: string | undefined;
  routeStore: RouteStore | undefined;
  /** The files of the project are not as the page has read them any more. */
  onSaved: () => void;
  onClose: () => void;
}

/** Keeps the changes to a region or to all floors of a building: undo, redo and saving. */
export function WorkshopEditor({
  kind,
  id,
  name,
  source,
  firstFloorId,
  routeStore,
  onSaved,
  onClose,
}: WorkshopEditorProps) {
  const [firstState] = useState((): WorkshopState => ({
    edits: source.edits,
    routes: routeStore?.routes ?? [],
  }));
  const history = useHistory(firstState);
  const { value, saved, isChanged, markSaved } = history;
  const [floorId, setFloorId] = useState(firstFloorId ?? source.floors[0]?.id);
  // The page lies under the workshop and does not move meanwhile. It shows only one of the floors.
  const [page] = useState(pageView);
  const pageHere = floorId === firstFloorId ? page : undefined;
  const placeKey = [kind, id, floorId].join('/');
  const { loaded: place, state } = useLoaded(floorId ?? '', source.open);
  const [message, setMessage] = useState('');
  /** The trail edits that the pictures show, once this was open for them. */
  const [drawnTrails, setDrawnTrails] = useState<readonly Edit[] | undefined>(
    source.hasOldPictures ? [] : undefined,
  );
  const [isSaving, setSaving] = useState(false);

  useEffect(() => {
    if (!isChanged) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isChanged]);

  const trailEdits = value.edits.filter(isTrailEdit);
  const needsPictures =
    source.pictures !== undefined &&
    JSON.stringify(trailEdits) !== JSON.stringify(drawnTrails ?? saved.edits.filter(isTrailEdit));

  const saveRoutes = () => {
    if (!routeStore) return;
    for (const route of value.routes) {
      const isNew = !saved.routes.includes(route);
      if (isNew && route.points.length >= MIN_ROUTE_POINTS) routeStore.save(route);
    }
    const ids = new Set(value.routes.map((route) => route.id));
    saved.routes
      .filter((route) => !ids.has(route.id))
      .forEach((route) => routeStore.remove(route.id));
  };

  const save = async () => {
    if (isSaving) return;
    setSaving(true);
    try {
      if (value.edits !== saved.edits) {
        await saveEdits(kind, id, value.edits);
        onSaved();
      }
      if (source.pictures && needsPictures) {
        // Until they are drawn, saving again draws them.
        setDrawnTrails([]);
        if (trailEdits.length > 0) {
          setMessage(text.drawing);
          await savePictures(id, source.pictures, editedTrails(source.trails, value.edits));
        }
        setDrawnTrails(trailEdits);
        onSaved();
      }
      saveRoutes();
      markSaved(value);
      setMessage(text.saved);
    } catch (error) {
      console.error(error);
      setMessage(text.saveFailed(error instanceof Error ? error.message : String(error)));
    } finally {
      setSaving(false);
    }
  };

  const floorNames = useMemo(
    () =>
      source.floors.map((floor) => ({ id: floor.id, name: siteText.interior.kinds[floor.kind] })),
    [source],
  );

  return (
    <div
      className="workshop-page"
      onKeyDownCapture={(event) => {
        if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
        // By the place of the key: on a Ukrainian keyboard they have other letters.
        const actions: Partial<Record<string, () => void>> = {
          KeyS: () => void save(),
          KeyZ: event.shiftKey ? history.redo : history.undo,
          KeyY: history.redo,
        };
        const action = actions[event.code];
        // A field has its own undo.
        const isTyping = event.target instanceof HTMLInputElement && event.code !== 'KeyS';
        if (!action || isTyping) return;
        event.preventDefault();
        event.stopPropagation();
        action();
      }}
    >
      <header>
        <h2>{text.title(name)}</h2>
        {floorNames.length > 1 && floorId !== undefined && (
          <SelectField
            label={text.floor}
            options={floorNames}
            value={floorId}
            onChange={setFloorId}
          />
        )}
        <span role="status">{isSaving || !isChanged ? message : text.unsaved}</span>
        <Button disabled={!history.canUndo} onClick={history.undo}>
          {text.undo}
        </Button>
        <Button disabled={!history.canRedo} onClick={history.redo}>
          {text.redo}
        </Button>
        <Button
          isPrimary
          disabled={!(isChanged || needsPictures) || isSaving}
          onClick={() => void save()}
        >
          {text.save}
        </Button>
        <Button
          onClick={() => {
            if (!isChanged || window.confirm(text.confirmClose)) onClose();
          }}
        >
          {text.close}
        </Button>
      </header>
      {/* A failed save is not hidden by the note that something is unsaved. */}
      {isChanged && !isSaving && message !== '' && message !== text.saved && (
        <p role="alert">{message}</p>
      )}
      {place ? (
        <WorkshopTable
          key={floorId ?? ''}
          place={place}
          floorId={floorId}
          floorIds={source.floors.map((floor) => floor.id)}
          markerIds={source.markerIds}
          trails={source.trails}
          pictures={source.pictures}
          state={value}
          hasRoutes={routeStore !== undefined}
          startAt={(land, screen) =>
            keptView(placeKey, pageHere) ?? (pageHere && viewOver(pageHere, land, screen))
          }
          onLeave={(view, isPageLeaving) => keepView(placeKey, view, pageHere, isPageLeaving)}
          onChange={(change) => {
            setMessage('');
            history.change(change);
          }}
        />
      ) : (
        <p role="status" className="workshop-message">
          {state === LoadState.Failed ? text.failed : text.loading}
        </p>
      )}
    </div>
  );
}
