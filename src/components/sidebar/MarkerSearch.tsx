import { useState } from 'react';
import type { Interior } from '../../data/interiorSchema';
import type { Region } from '../../data/schema';
import { text } from '../../text_resources';
import { indoorId } from '../../utils/interiors';
import { searchMarkers } from '../../utils/searchMarkers';
import type { IndoorSpot } from '../../utils/selection';
import { SearchField } from '../ui/SearchField';

interface MarkerSearchProps {
  regions: readonly Region[];
  interiors: ReadonlyMap<string, Interior>;
  onSelect: (regionId: string, markerId: string, spot?: IndoorSpot) => void;
}

export function MarkerSearch({ regions, interiors, onSelect }: MarkerSearchProps) {
  const [query, setQuery] = useState('');
  // Marker ids are unique only within their region or building.
  const results = searchMarkers(regions, interiors, query).map((result) => {
    const { region, marker, inside } = result;
    const id = inside ? indoorId(inside.building.id, marker.id) : marker.id;
    return { ...result, id: `${region.id}/${id}` };
  });

  const select = (id: string) => {
    const result = results.find((r) => r.id === id);
    if (!result) return;
    const { region, marker, inside } = result;
    if (inside) {
      onSelect(region.id, inside.building.id, { floorId: inside.floorId, itemId: marker.id });
    } else {
      onSelect(region.id, marker.id);
    }
  };

  return (
    <SearchField
      label={text.search.label}
      query={query}
      onQueryChange={setQuery}
      options={results.map(({ id, region, marker, inside }) => ({
        id,
        name: marker.name,
        detail: inside
          ? text.search.indoorDetail(text.types[marker.type], inside.building.name, region.name)
          : text.search.resultDetail(text.types[marker.type], region.name),
      }))}
      emptyMessage={text.search.noResults}
      onSelect={select}
    />
  );
}
