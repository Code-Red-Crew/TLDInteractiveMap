import type { LootList } from '../../data/lootSchema';
import type { SurvivalMode } from '../../enums/SurvivalMode';
import { text } from '../../text_resources';
import { lootChances } from '../../utils/lootChances';

interface LootTableProps {
  loot: LootList;
  /** Modes the container is in. None: every mode. */
  modes: readonly SurvivalMode[] | undefined;
  /** The player's difficulty. Without one, each chance is a range over all of them. */
  mode: SurvivalMode | undefined;
}

/** What a container can hold by chance, on its card. */
export function LootTable({ loot, modes, mode }: LootTableProps) {
  const { empty, items } = lootChances(loot, mode ? [mode] : modes);

  return (
    <section className="loot" aria-label={text.loot.title}>
      <h3>{text.loot.title}</h3>
      <p>{text.loot.count(items.length)}</p>
      {/* It scrolls, so the keyboard must be able to reach it. */}
      <ul tabIndex={0} aria-label={text.loot.title}>
        {items.map(({ name, min, max }, index) => (
          // Two items can have the same name in some languages.
          <li key={index}>
            <span>{name}</span>
            <span className="leader" />
            <span className="count">{text.loot.percent(min, max)}</span>
          </li>
        ))}
      </ul>
      {empty.max > 0 && <p>{text.loot.empty(text.loot.percent(empty.min, empty.max))}</p>}
      <p>
        {text.loot.hint(loot.expansion && text.expansions[loot.expansion])}
        {!mode && ` ${text.loot.chooseMode}`}
      </p>
    </section>
  );
}
