import { useLayoutEffect, useState } from 'react';
import { useMap, useMapEvents } from 'react-leaflet';
import { LABEL_PANE } from '../../constants/labels';
import type { Place } from '../../data/schema';
import type { Size } from '../../types/geometry';
import { placeNameSize, placesWithRoom } from '../../utils/placeNames';
import { MapLabel } from './MapLabel';

interface PlaceNamesProps {
  places: readonly Place[];
  image: Size;
  /** Degrees the map is turned clockwise. */
  rotation: number;
}

/** The names of places, in pencil. Zoomed in they are larger, and those that had no room appear. */
export function PlaceNames({ places, image, rotation }: PlaceNamesProps) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  // Not at every step of a zoom: names would flicker on the way.
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });

  useLayoutEffect(() => {
    map
      .getPane(LABEL_PANE.name)
      ?.style.setProperty('--place-name-size', `${placeNameSize(zoom)}px`);
  }, [map, zoom]);

  return placesWithRoom(places, zoom, rotation).map(({ name, x, y }) => (
    <MapLabel
      key={`${name}/${x}/${y}`}
      className="place-name"
      position={{ x, y }}
      image={image}
      text={name}
    />
  ));
}
