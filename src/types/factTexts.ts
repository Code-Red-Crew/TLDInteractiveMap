import type { FactOf } from '../data/factSchema';
import type { FactKind } from '../enums/FactKind';

export type SimpleFactKind = Exclude<FactKind, FactKind.Part>;
type FactsByKind = { [K in SimpleFactKind]: Omit<FactOf<K>, 'kind'> };

/** A fact of one kind, or of any. Written like this, the compiler knows that a fact fits the words for its kind. */
export type SimpleFact<K extends SimpleFactKind = SimpleFactKind> = {
  [P in K]: { kind: P } & FactsByKind[P];
}[K];

export type SimpleFactTexts = {
  readonly [K in SimpleFactKind]: (fact: SimpleFact<K>) => string;
};

/** The words of a language for each kind of fact. */
export type FactTexts = SimpleFactTexts & {
  readonly [FactKind.Part]: (name: string, facts: string) => string;
};
