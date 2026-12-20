import { useState } from 'react';
import type { Region } from '../../data/schema';
import { text } from '../../text_resources';
import { searchMarkers } from '../../utils/searchMarkers';
import { SearchField } from '../ui/SearchField';

interface MarkerSearchProps {
  regions: readonly Region[];
  onSelect: (regionId: string, markerId: string) => void;
}

export function MarkerSearch({ regions, onSelect }: MarkerSearchProps) {
  const [query, setQuery] = useState('');
  // Marker ids are unique only within their region.
  const results = searchMarkers(regions, query).map((result) => ({
    ...result,
    id: `${result.region.id}/${result.marker.id}`,
  }));

  const select = (id: string) => {
    const result = results.find((r) => r.id === id);
    if (result) onSelect(result.region.id, result.marker.id);
  };

  return (
    <SearchField
      label={text.search.label}
      query={query}
      onQueryChange={setQuery}
      options={results.map(({ id, region, marker }) => ({
        id,
        name: marker.name,
        detail: text.search.resultDetail(text.types[marker.type], region.name),
      }))}
      emptyMessage={text.search.noResults}
      onSelect={select}
    />
  );
}
