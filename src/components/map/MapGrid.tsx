import { useMemo } from 'react';
import { Polyline } from 'react-leaflet';
import { GRID_TICK_STYLE, LABEL_PANE } from '../../constants/labels';
import type { Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { mapGrid } from '../../utils/mapGrid';
import { MapLabel } from './MapLabel';

interface MapGridProps {
  image: Size;
}

/** Letters and numbers around the map, so that players can tell each other where something is. */
export function MapGrid({ image }: MapGridProps) {
  const { labels, ticks } = useMemo(() => mapGrid(image), [image]);

  return (
    <>
      <Polyline
        positions={ticks.map((ends) => ends.map((end) => toLatLng(end, image)))}
        pathOptions={GRID_TICK_STYLE}
        pane={LABEL_PANE.name}
        interactive={false}
      />
      {labels.map(({ text, side, x, y }) => (
        <MapLabel
          key={`${side}/${text}`}
          className={`grid-label is-${side}`}
          position={{ x, y }}
          image={image}
          text={text}
        />
      ))}
    </>
  );
}
