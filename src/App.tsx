import { RegionScreen } from './components/app/RegionScreen';
import { WorldScreen } from './components/app/WorldScreen';
import { ReceivedShareDialog } from './components/share/ReceivedShareDialog';
import { regions } from './data/regions';
import { selectionActions } from './hooks/selectionActions';
import { useDocumentTitle } from './hooks/useDocumentTitle';
import { useProgress } from './hooks/useProgress';
import { useUrlSearch } from './hooks/useUrlSearch';
import { text } from './text_resources';
import { findRegion } from './utils/selection';

/** The region that the address names, or else the world map. */
export function App() {
  const region = findRegion(useUrlSearch(), regions);
  const { run, addShare } = useProgress();
  useDocumentTitle(
    (region ? text.pages.region(region.name, region.markerCount) : text.pages.home).title,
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
