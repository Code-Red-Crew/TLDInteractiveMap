import type { MarkerLayout } from '../../data/schema';
import type { SurvivalMode } from '../../enums/SurvivalMode';
import { text } from '../../text_resources';
import { layoutChances } from '../../utils/layoutChances';

interface LayoutListProps {
  layouts: readonly MarkerLayout[];
  /** The player's difficulty, if they chose one. */
  mode: SurvivalMode | undefined;
  /** Gets the id of the layout's interior. */
  onOpen: (interiorId: string) => void;
}

/** The insides that a building can have, on its card. Each opens its plan. */
export function LayoutList({ layouts, mode, onOpen }: LayoutListProps) {
  const modeNames = (modes: readonly SurvivalMode[]) => modes.map((one) => text.modes[one]);

  return (
    <section className="layout-list">
      <h3>{text.interior.layouts}</h3>
      <p>{text.interior.layoutsHint}</p>
      <ul aria-label={text.interior.layouts}>
        {layoutChances(layouts, mode).map(({ layout, percents, onlyIn }) => (
          <li key={layout.interior}>
            <button type="button" onClick={() => onOpen(layout.interior)}>
              {layout.name}
              <small>
                {text.interior.layoutChance(
                  percents.map(({ count, modes }) => ({ count, modes: modeNames(modes) })),
                  modeNames(onlyIn),
                )}
              </small>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
