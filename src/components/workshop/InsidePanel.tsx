import { useEffect, useRef } from 'react';
import * as z from 'zod';
import { ALL_OPTION, INSIDES_KEY } from '../../constants/workshop';
import type { ListedInside } from '../../data/insideListSchema';
import { loadInsides } from '../../data/workshopSource';
import { InsideKind } from '../../enums/InsideKind';
import { LoadState } from '../../enums/LoadState';
import { MarkerType } from '../../enums/MarkerType';
import { selectionActions } from '../../hooks/selectionActions';
import { useLoaded } from '../../hooks/useLoaded';
import { useUrlSearch } from '../../hooks/useUrlSearch';
import { useSessionState } from '../../hooks/useSessionState';
import { text as siteText } from '../../text_resources';
import { workshopText } from '../../text_resources/workshop';
import { filteredInsides, openedInside } from '../../utils/insideList';
import { Button } from '../ui/Button';
import { SelectField } from '../ui/SelectField';
import { TextField } from '../ui/TextField';

const text = workshopText.insides;

const filterSchema = z.object({
  query: z.string(),
  kind: z.enum(InsideKind),
  type: z.enum(MarkerType).optional(),
  regionId: z.string().optional(),
});
const load = () => loadInsides();

interface InsidePanelProps {
  onClose: () => void;
}

/** A list of every inside of all maps, beside the page that shows the chosen one. */
export function InsidePanel({ onClose }: InsidePanelProps) {
  const { loaded: insides, state } = useLoaded(INSIDES_KEY, load);
  const [filter, setFilter] = useSessionState<z.infer<typeof filterSchema>>(
    INSIDES_KEY,
    filterSchema,
    { query: '', kind: InsideKind.All },
  );
  const openLine = useRef<HTMLLIElement>(null);
  const shown = filteredInsides(insides ?? [], {
    ...filter,
    type: filter.type,
    regionId: filter.regionId,
  });
  // The address changes at once, while the page may still load the map of the chosen one.
  const search = useUrlSearch();
  const opened = openedInside(insides ?? [], search);
  const openId = opened?.inside.id;
  const openIndex = shown.findIndex(({ id }) => id === openId);

  useEffect(() => {
    openLine.current?.scrollIntoView({ block: 'nearest' });
  }, [openId, insides]);

  const open = ({ id, floorId, places }: ListedInside) => {
    // Another click on the open one goes to the next marker that has it.
    const place = places[opened && id === openId ? (opened.place + 1) % places.length : 0];
    if (!place) return;
    const { regionId, markerId, layoutId } = place;
    selectionActions.select(regionId, markerId, { floorId, layoutId });
  };
  const step = (by: number) => {
    const next = shown[openIndex < 0 ? 0 : openIndex + by];
    if (next) open(next);
  };

  const types = [...new Set(insides?.map(({ type }) => type))];
  const regions = new Map(
    insides?.flatMap(({ places }) => places.map((place) => [place.regionId, place.regionName])),
  );
  const byName = <T extends { name: string }>(options: T[]) =>
    options.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <aside className="inside-panel" aria-label={text.title}>
      <header>
        <h2>{text.title}</h2>
        <Button onClick={onClose}>{workshopText.close}</Button>
      </header>
      <TextField
        label={text.search}
        value={filter.query}
        onChange={(query) => setFilter({ ...filter, query })}
      />
      <div className="inside-choices">
        <SelectField
          label={text.kind}
          options={Object.values(InsideKind).map((id) => ({ id, name: text.kinds[id] }))}
          value={filter.kind}
          onChange={(kind) => setFilter({ ...filter, kind })}
        />
        <SelectField<MarkerType | typeof ALL_OPTION>
          label={text.type}
          options={[
            { id: ALL_OPTION, name: text.allTypes },
            ...byName(types.map((id) => ({ id, name: siteText.types[id] }))),
          ]}
          value={filter.type ?? ALL_OPTION}
          onChange={(type) =>
            setFilter({ ...filter, type: type === ALL_OPTION ? undefined : type })
          }
        />
      </div>
      <SelectField
        label={text.region}
        options={[
          { id: ALL_OPTION, name: text.allRegions },
          ...byName([...regions].map(([id, name]) => ({ id, name }))),
        ]}
        value={filter.regionId ?? ALL_OPTION}
        onChange={(id) => setFilter({ ...filter, regionId: id === ALL_OPTION ? undefined : id })}
      />
      <div className="inside-steps">
        <Button onClick={() => step(-1)} disabled={openIndex <= 0}>
          {text.previous}
        </Button>
        <Button onClick={() => step(1)} disabled={openIndex === shown.length - 1}>
          {text.next}
        </Button>
        <p role="status">
          {insides
            ? text.count(shown.length, insides.length)
            : state === LoadState.Failed
              ? text.failed
              : text.loading}
        </p>
      </div>
      <ul>
        {shown.map((inside) => {
          const { id, name, type, places, floors, markers, has3D } = inside;
          const isOpen = id === openId;
          return (
            <li key={id} ref={isOpen ? openLine : undefined}>
              <button type="button" aria-current={isOpen || undefined} onClick={() => open(inside)}>
                <strong>{name}</strong>
                <span>{text.where(places[0]?.regionName ?? '', places.length - 1)}</span>
                <span>{text.about(siteText.types[type], floors, markers, has3D)}</span>
                <small>{id}</small>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
