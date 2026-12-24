import { useEffect, useMemo, useState } from 'react';
import { useMap } from 'react-leaflet';
import type { Marker } from '../../data/schema';
import type { IconSize } from '../../enums/IconSize';
import { text } from '../../text_resources';
import type { Size } from '../../types/geometry';
import { drawnMarkers } from '../../utils/drawnMarkers';
import { MarkerLayer } from './MarkerLayer';

interface MarkerCanvasProps {
  image: Size;
  markers: readonly Marker[];
  foundIds: ReadonlySet<string>;
  /** Containers to mark as empty. */
  emptyIds?: ReadonlySet<string>;
  iconSize: IconSize;
  /** Markers of one type that lie close together are one, until the map is zoomed in. */
  isGrouped: boolean;
  /** The marker whose popup is open. */
  selectedId: string | undefined;
  /** The other markers are faded. Undefined: none is. */
  highlightedIds: ReadonlySet<string> | undefined;
  /** Degrees the map is turned clockwise. The markers stay upright. */
  rotation: number;
  onSelect: (marker: Marker) => void;
}

/** The markers of the map. `MarkerLayer` draws them; this gives it what to show. */
export function MarkerCanvas({
  image,
  markers,
  foundIds,
  emptyIds,
  iconSize,
  isGrouped,
  selectedId,
  highlightedIds,
  rotation,
  onSelect,
}: MarkerCanvasProps) {
  const map = useMap();
  const [layer] = useState(
    () =>
      new MarkerLayer(image, {
        keyboardHint: text.map.markerKeys,
        count: text.map.markerCount,
      }),
  );
  const drawn = useMemo(
    () => drawnMarkers(markers, { iconSize, foundIds, emptyIds, selectedId, highlightedIds }),
    [markers, iconSize, foundIds, emptyIds, selectedId, highlightedIds],
  );

  useEffect(() => layer.setRotation(rotation), [layer, rotation]);
  useEffect(() => {
    layer.addTo(map);
    return () => {
      layer.remove();
    };
  }, [layer, map]);
  useEffect(() => layer.setMarkers(drawn, isGrouped), [layer, drawn, isGrouped]);
  useEffect(() => layer.setSelectHandler(onSelect), [layer, onSelect]);

  return null;
}
