import type { Fact } from '../data/factSchema';
import { FactKind } from '../enums/FactKind';
import { text } from '../text_resources';
import type { SimpleFact, SimpleFactKind, SimpleFactTexts } from '../types/factTexts';

function sentence<K extends SimpleFactKind>(fact: SimpleFact<K>): string {
  const texts: SimpleFactTexts = text.facts;
  return texts[fact.kind](fact);
}

/** What the map tells about a marker, in the player's language. Undefined when there is nothing to tell. */
export function factText(facts: readonly Fact[] = []): string | undefined {
  const sentences = facts.map((fact) =>
    fact.kind === FactKind.Part
      ? text.facts[FactKind.Part](fact.name, factText(fact.facts) ?? '')
      : sentence(fact),
  );
  return sentences.length > 0 ? sentences.join(' ') : undefined;
}
