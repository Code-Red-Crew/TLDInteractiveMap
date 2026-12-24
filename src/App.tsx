import { RegionScreen } from './components/app/RegionScreen';
import { WorldScreen } from './components/app/WorldScreen';
import { ReceivedShareDialog } from './components/share/ReceivedShareDialog';
import { regions } from './data/regions';
import { selectionActions } from './hooks/selectionActions';
import { useDocumentTitle } from './hooks/useDocumentTitle';
import { useProgress } from './hooks/useProgress';
import { useUrlSearch } from './hooks/useUrlSearch';
import { pagesText } from './text_resources/pages';
import { findRegion } from './utils/selection';

/** The region that the address names, or else the world map. */
export function App() {
  const region = findRegion(useUrlSearch(), regions);
  const { run, addShare } = useProgress();
  useDocumentTitle(
    (region ? pagesText.region(region.name, region.markerCount) : pagesText.home).title,
  );

  return (
    <>
      {region ? <RegionScreen summary={region} /> : <WorldScreen />}
      <ReceivedShareDialog
        regions={regions}
        runName={run.name}
        onAdd={(share, inAllRuns) => {
          addShare(share, inAllRuns);
          selectionActions.select(share.regionId);
        }}
      />
    </>
  );
}
