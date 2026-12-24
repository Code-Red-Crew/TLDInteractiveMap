import { MAP_SAMPLES } from '../../constants/mapKey';
import { MapFeature } from '../../enums/MapFeature';
import { text } from '../../text_resources';

/** Legend key of what is drawn on the map besides the markers. */
export function MapKey({ showHeights }: { showHeights: boolean }) {
  const features = Object.values(MapFeature).filter(
    (feature) => showHeights || feature !== MapFeature.Height,
  );
  return (
    <div className="legend-key">
      <p>{text.sidebar.mapKey}</p>
      <ul>
        {features.map((feature) => (
          <li key={feature}>
            <svg className="map-sample" viewBox="0 0 36 24" fill="none" aria-hidden="true">
              {MAP_SAMPLES[feature].map(({ path, fill, stroke, width, dash, isRound }, index) => (
                <path
                  key={index}
                  d={path}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={width}
                  strokeDasharray={dash}
                  strokeLinecap={isRound ? 'round' : undefined}
                />
              ))}
            </svg>
            {text.sidebar.mapKeySamples[feature]}
          </li>
        ))}
      </ul>
    </div>
  );
}
