import { useState } from 'react';
import type { LoadState } from '../../enums/LoadState';
import { SearchResultKind } from '../../enums/SearchResultKind';
import { text } from '../../text_resources';
import type { ModeFilter } from '../../types/filters';
import { mayBeMissing } from '../../utils/markers';
import type { OwnedExpansions } from '../../utils/ownedExpansions';
import { resultId, searchMap, type Searchable, type SearchResult } from '../../utils/searchMap';
import { SearchField } from '../ui/SearchField';

export interface MarkerSearchProps {
  searchable: Searchable;
  mode: ModeFilter;
  /** Also find what only these expansions have. */
  owned: OwnedExpansions;
  openRegionId: string;
  /** Of what there is to search. */
  state: LoadState;
  /** The player is about to search. */
  onStart: () => void;
  onSelect: (result: SearchResult) => void;
}

function describe(result: SearchResult): { name: string; detail: string } {
  const { region } = result;
  switch (result.kind) {
    case SearchResultKind.Place:
      return {
        name: result.place.name,
        detail: text.search.resultDetail(text.search.place, region.name),
      };
    case SearchResultKind.Item:
      return {
        name: result.item,
        detail: text.search.itemDetail(result.containerCount, region.name),
      };
    case SearchResultKind.Container: {
      const { marker, inside, item } = result;
      return {
        name: marker.name,
        detail: text.search.containerDetail(
          item.name,
          marker.holds ? text.search.inSave : text.loot.percent(item.min, item.max),
          [...(inside ? [text.search.inside(inside.building.name)] : []), region.name],
          mayBeMissing(marker),
        ),
      };
    }
    case SearchResultKind.Marker: {
      const { marker, inside } = result;
      const type = text.types[marker.type];
      return {
        name: marker.name,
        detail: inside
          ? text.search.indoorDetail(type, inside.building.name, region.name)
          : text.search.resultDetail(type, region.name),
      };
    }
  }
}

export function MarkerSearch({
  searchable,
  mode,
  owned,
  openRegionId,
  state,
  onStart,
  onSelect,
}: MarkerSearchProps) {
  const [query, setQuery] = useState('');
  const results = searchMap(searchable, query, { mode, owned, openRegionId });

  return (
    <SearchField
      label={text.search.label}
      query={query}
      onQueryChange={setQuery}
      options={results.map((result) => ({ id: resultId(result), ...describe(result) }))}
      emptyMessage={text.search.empty[state]}
      onSelect={(id) => {
        const result = results.find((one) => resultId(one) === id);
        if (result) onSelect(result);
      }}
      onFocus={onStart}
    />
  );
}
