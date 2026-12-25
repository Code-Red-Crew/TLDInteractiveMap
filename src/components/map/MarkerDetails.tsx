import type { ReactNode } from 'react';
import { TYPE_GROUPS } from '../../constants/markers';
import type { Marker } from '../../data/schema';
import { RandomKind } from '../../enums/RandomKind';
import type { SurvivalMode } from '../../enums/SurvivalMode';
import { text } from '../../text_resources';
import { factText } from '../../utils/factText';
import { chanceCounts, randomCounts, type RandomCount } from '../../utils/randomCounts';
import { CheckboxField } from '../ui/CheckboxField';
import { CloseButton } from '../ui/CloseButton';
import { CopyButton } from '../ui/CopyButton';

interface MarkerDetailsProps {
  marker: Marker;
  /** The player added it. */
  isOwn: boolean;
  note: string | undefined;
  /** What the player's save says about it. */
  saveText?: string;
  isFound: boolean;
  onToggleFound: () => void;
  onEdit: () => void;
  /** Makes the other markers of its random group stand out. Left out when there are none. */
  onShowGroup?: () => void;
  onHideType: () => void;
  /** Tells the makers of the map that the marker is wrong. */
  onReport: () => void;
  onClose: () => void;
  /** What it can hold by chance. A long list, so it comes after what the player can do. */
  loot?: ReactNode;
  /** More about the marker, shown under its texts. */
  children?: ReactNode;
}

/** Index card of a marker: what it is, the player's note, and what they can do with it. */
export function MarkerDetails({
  marker: { name, type, description, facts, modes, expansion, random, chance, climb },
  isOwn,
  note,
  saveText,
  isFound,
  onToggleFound,
  onEdit,
  onShowGroup,
  onHideType,
  onReport,
  onClose,
  loot,
  children,
}: MarkerDetailsProps) {
  const modeNames = (list: readonly SurvivalMode[]) => list.map((mode) => text.modes[mode]);
  const withNames = (numbers: readonly RandomCount[]) =>
    numbers.map(({ count, modes: inModes }) => ({ count, modes: modeNames(inModes) }));
  const group = random && randomCounts(random, modes);
  const counts = group && withNames(group.counts);
  const about = description ?? factText(facts);
  const percents = chance === undefined ? undefined : chanceCounts(chance, modes);

  return (
    <div className="marker-details">
      <header>
        <p>{text.marker.kind(text.groups[TYPE_GROUPS[type]], text.types[type])}</p>
        <CloseButton label={text.marker.close} onClick={onClose} />
      </header>
      <strong>{name}</strong>
      {saveText && <p className="marker-text save-text">{saveText}</p>}
      {about && <p className="marker-text">{about}</p>}
      {climb && <p>{text.marker.climb(climb.height, climb.ledges ?? 0)}</p>}
      {climb && !climb.hasRope && <p>{text.marker.bringRope}</p>}
      {percents && <p>{text.marker.chance(withNames(percents))}</p>}
      {expansion && <p>{text.marker.onlyWithExpansion(text.expansions[expansion])}</p>}
      {modes && <p>{text.marker.onlyInModes(modes.map((mode) => text.modes[mode]))}</p>}
      {random && group && counts && (
        <p>
          {random.kind === RandomKind.Layouts
            ? text.marker.randomLayouts(counts, random.of, random.in, modeNames(group.unknown))
            : text.marker.randomSpots(counts, random.of, modeNames(group.unknown))}
        </p>
      )}
      {onShowGroup && (
        <button type="button" className="text-button group-button" onClick={onShowGroup}>
          {text.marker.showGroup}
        </button>
      )}
      {children}
      {note && <p className="marker-text marker-note">{text.marker.note(note)}</p>}
      <button type="button" className="note-button" onClick={onEdit}>
        {isOwn ? text.marker.edit : note ? text.marker.editNote : text.marker.addNote}
      </button>
      <div className="found-row">
        <CheckboxField checked={isFound} onChange={onToggleFound}>
          {text.marker.found}
        </CheckboxField>
        {isFound && (
          <span className="found-stamp" aria-hidden="true">
            {text.marker.found}
          </span>
        )}
      </div>
      {loot}
      <div className="marker-links">
        {/* Nobody else has the player's own markers, so a link to one would not work. */}
        {!isOwn && (
          <CopyButton
            // The address always points to the open marker.
            value={window.location.href}
            label={text.marker.copyLink}
            copiedMessage={text.marker.linkCopied}
            failedMessage={text.marker.linkCopyFailed}
          />
        )}
        <button type="button" className="text-button" onClick={onHideType}>
          {text.marker.hideType}
        </button>
        {!isOwn && (
          <button type="button" className="text-button" onClick={onReport}>
            {text.feedback.report}
          </button>
        )}
      </div>
    </div>
  );
}
