import { text } from '../../text_resources';

interface BurntNoteProps {
  /** As the map shows it now. */
  isBurnt: boolean;
  /** In how many versions of its place it has burnt down, of how many. */
  burntIn: number;
  of: number;
  onToggle: () => void;
}

/** Under the card of a building that has burnt down in some runs: how the map shows it, and a button to change that. */
export function BurntNote({ isBurnt, burntIn, of, onToggle }: BurntNoteProps) {
  return (
    <div className="burnt-note">
      <p>{text.terrain.burntIn(burntIn, of)}</p>
      <button type="button" className="text-button" onClick={onToggle}>
        {isBurnt ? text.terrain.showStanding : text.terrain.showBurnt}
      </button>
    </div>
  );
}
