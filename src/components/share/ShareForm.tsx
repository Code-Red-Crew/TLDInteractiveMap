import { MAX_SHARE_LENGTH, SHARE_VERSION } from '../../constants/share';
import type { Area, Route } from '../../data/progress';
import type { Marker } from '../../data/schema';
import { useShareLink } from '../../hooks/useShareLink';
import { useToggleSet } from '../../hooks/useToggleSet';
import { text } from '../../text_resources';
import { CheckboxField } from '../ui/CheckboxField';
import { CopyButton } from '../ui/CopyButton';

interface ShareFormProps {
  regionId: string;
  markers: readonly Marker[];
  routes: readonly Route[];
  areas: readonly Area[];
}

/** Lets the player choose what to share and copy the link. */
export function ShareForm({ regionId, markers, routes, areas }: ShareFormProps) {
  const groups = [
    { title: text.share.markers, items: markers },
    { title: text.routes.title, items: routes },
    { title: text.areas.title, items: areas },
  ];
  const allIds = groups.flatMap(({ items }) => items.map(({ id }) => id));
  const { selected, toggle } = useToggleSet(allIds);
  const isSelected = ({ id }: { id: string }) => selected.has(id);

  const link = useShareLink({
    version: SHARE_VERSION,
    regionId,
    markers: markers.filter(isSelected),
    routes: routes.filter(isSelected),
    areas: areas.filter(isSelected),
  });
  const isTooLong = link !== undefined && link.length > MAX_SHARE_LENGTH;

  return (
    <div className="dialog-form">
      <p>{text.share.hint}</p>
      {groups.map(
        ({ title, items }) =>
          items.length > 0 && (
            <fieldset key={title}>
              <legend>{title}</legend>
              {items.map(({ id, name }) => (
                <CheckboxField key={id} checked={selected.has(id)} onChange={() => toggle([id])}>
                  {name}
                </CheckboxField>
              ))}
            </fieldset>
          ),
      )}
      {isTooLong && <p role="status">{text.share.tooLong}</p>}
      <CopyButton
        isPrimary
        value={link ?? ''}
        label={text.share.copy}
        copiedMessage={text.share.copied}
        failedMessage={text.share.copyFailed}
        disabled={!link || isTooLong || selected.size === 0}
      />
    </div>
  );
}
