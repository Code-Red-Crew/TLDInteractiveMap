import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { WelcomeDialog } from './components/app/WelcomeDialog';
import { regions } from './data/regions';
import { updateOfflineMaps } from './hooks/useOfflineMaps';
import { regionPageSearch } from './utils/selection';

/** Apart from `main.tsx`, because all of this reads the texts of the player's language when it is imported. */
export function startApp(root: HTMLElement) {
  // From the page of a region to the usual address, so links that players copy stay the same.
  const regionSearch = regionPageSearch(window.location, regions);
  if (regionSearch) {
    const address = import.meta.env.BASE_URL + regionSearch + window.location.hash;
    window.history.replaceState(null, '', address);
  }

  createRoot(root).render(
    <StrictMode>
      <App />
      <WelcomeDialog />
    </StrictMode>,
  );

  updateOfflineMaps(regions).catch((error: unknown) => console.error(error));
}
