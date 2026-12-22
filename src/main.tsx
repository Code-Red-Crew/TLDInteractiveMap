import 'leaflet/dist/leaflet.css';
import './styles/global.css';
import './styles/interiors.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { UpdateNotice } from './components/app/UpdateNotice';
import { WelcomeDialog } from './components/app/WelcomeDialog';
import { regions } from './data/regions';
import { regionPageSearch } from './utils/selection';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

// From the page of a region to the usual address, so links that players copy stay the same.
const regionSearch = regionPageSearch(window.location, regions);
if (regionSearch) {
  const address = import.meta.env.BASE_URL + regionSearch + window.location.hash;
  window.history.replaceState(null, '', address);
}

createRoot(root).render(
  <StrictMode>
    <App />
    <UpdateNotice />
    <WelcomeDialog />
  </StrictMode>,
);
