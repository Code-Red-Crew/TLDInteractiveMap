import { text } from '../../text_resources';
import { ContourSpinner } from '../ui/ContourSpinner';

/** Takes the place of a 3D picture while its code is still on its way. */
export function SceneLoading() {
  return (
    <div className="terrain">
      <div role="status" className="map-loading">
        <p className="page-loading">
          <ContourSpinner />
          {text.terrain.loading}
        </p>
      </div>
    </div>
  );
}
