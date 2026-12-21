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
  iconSize: IconSize;
  /** The marker whose popup is open. */
  selectedId: string | undefined;
  /** Degrees the map is turned clockwise. The markers stay upright. */
  rotation: number;
  onSelect: (marker: Marker) => void;
}

/** The markers of the map. `MarkerLayer` draws them; this gives it what to show. */
export function MarkerCanvas({
  image,
  markers,
  foundIds,
  iconSize,
  selectedId,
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
    () => drawnMarkers(markers, { iconSize, foundIds, selectedId }),
    [markers, iconSize, foundIds, selectedId],
  );

  useEffect(() => layer.setRotation(rotation), [layer, rotation]);
  useEffect(() => {
    layer.addTo(map);
    return () => {
      layer.remove();
    };
  }, [layer, map]);
  useEffect(() => layer.setMarkers(drawn), [layer, drawn]);
  useEffect(() => layer.setSelectHandler(onSelect), [layer, onSelect]);

  return null;
}
