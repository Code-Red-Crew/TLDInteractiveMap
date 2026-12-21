import { MapImageState } from '../../enums/MapImageState';
import { text } from '../../text_resources';
import { ContourSpinner } from '../ui/ContourSpinner';

interface MapLoadingProps {
  image: MapImageState;
  /** Sharper parts of the map are on their way. */
  areTilesLoading: boolean;
}

/**
 * Says that the map is still loading: in the middle while there is no map at all, and in a corner while only
 * its details are missing. CSS holds it back for a moment, so quick loads do not flash.
 */
export function MapLoading({ image, areTilesLoading }: MapLoadingProps) {
  return (
    <>
      <div role="status" className="map-loading">
        {image === MapImageState.Loading && (
          <p className="page-loading">
            <ContourSpinner />
            {text.map.loading}
          </p>
        )}
        {image === MapImageState.Failed && <p className="page-loading">{text.map.loadFailed}</p>}
      </div>
      {/* Not announced: it comes and goes with every move of the map. */}
      {image === MapImageState.Ready && areTilesLoading && (
        <p className="tiles-loading">
          <ContourSpinner />
          {text.map.loadingDetails}
        </p>
      )}
    </>
  );
}
