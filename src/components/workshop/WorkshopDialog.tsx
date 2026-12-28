import { useCallback, useEffect, useRef, useState } from 'react';
import { loadInteriorSource, loadRegionSource } from '../../data/workshopSource';
import { EditedFile } from '../../enums/EditedFile';
import { LoadState } from '../../enums/LoadState';
import { useLoaded } from '../../hooks/useLoaded';
import { workshopText as text } from '../../text_resources/workshop';
import { Button } from '../ui/Button';
import type { RouteStore } from './Workshop';
import { WorkshopEditor } from './WorkshopEditor';

const loaders = {
  [EditedFile.Regions]: loadRegionSource,
  [EditedFile.Interiors]: loadInteriorSource,
};

interface WorkshopDialogProps {
  kind: EditedFile;
  /** Of the region or interior. */
  id: string;
  name: string;
  /** The floor that is shown first. */
  floorId: string | undefined;
  /** Left out where there are no routes. */
  routeStore: RouteStore | undefined;
  onClose: () => void;
}

/** The workshop over the whole page, with the files of one region or building. */
export function WorkshopDialog({
  kind,
  id,
  name,
  floorId,
  routeStore,
  onClose,
}: WorkshopDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const load = useCallback((source: string) => loaders[kind](kind, source), [kind]);
  const { loaded: source, state } = useLoaded(id, load);
  // The page shows the map as it was before, and only reads the files again when it is loaded.
  const [hasSaved, setHasSaved] = useState(false);

  useEffect(() => dialog.current?.showModal(), []);

  const close = () => {
    if (hasSaved) window.location.reload();
    else onClose();
  };

  return (
    <dialog
      ref={dialog}
      className="workshop"
      aria-label={text.title(name)}
      // Escape lets go of things here. The button closes the workshop, after asking about unsaved changes.
      onCancel={(event) => event.preventDefault()}
    >
      {source ? (
        <WorkshopEditor
          kind={kind}
          id={id}
          name={name}
          source={source}
          firstFloorId={floorId}
          routeStore={routeStore}
          onSaved={() => setHasSaved(true)}
          onClose={close}
        />
      ) : (
        <div className="workshop-message">
          <p role="status">{state === LoadState.Failed ? text.failed : text.loading}</p>
          <Button onClick={onClose}>{text.close}</Button>
        </div>
      )}
    </dialog>
  );
}
