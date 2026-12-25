/** What a fact about a marker says. The values are used in the region and interior files. */
export enum FactKind {
  /** A sentence that never changes. */
  Note = 'note',
  Gives = 'gives',
  SomeOf = 'some-of',
  Holds = 'holds',
  Scatter = 'scatter',
  Spots = 'spots',
  Pile = 'pile',
  Part = 'part',
  Animals = 'animals',
  Territory = 'territory',
  Storm = 'storm',
  Repair = 'repair',
  Climb = 'climb',
  Caches = 'caches',
  Start = 'start',
}
