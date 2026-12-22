import 'leaflet/dist/leaflet.css';
import './styles/global.css';
import './styles/interiors.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ANALYTICS_SCRIPT_URL, ANALYTICS_TOKEN } from './constants/analytics';
import { UpdateNotice } from './components/app/UpdateNotice';
import { WelcomeDialog } from './components/app/WelcomeDialog';
import { regions } from './data/regions';
import { analyticsSettings } from './utils/analytics';
import { regionPageSearch } from './utils/selection';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

// From the page of a region to the usual address, so links that players copy stay the same.
const regionSearch = regionPageSearch(window.location, regions);
if (regionSearch) {
  const address = import.meta.env.BASE_URL + regionSearch + window.location.hash;
  window.history.replaceState(null, '', address);
}

const analytics = analyticsSettings(window.location.href, ANALYTICS_TOKEN);
if (analytics) {
  const script = document.createElement('script');
  script.src = ANALYTICS_SCRIPT_URL;
  script.type = 'module';
  script.dataset.cfBeacon = analytics;
  document.head.append(script);
}

createRoot(root).render(
  <StrictMode>
    <App />
    <UpdateNotice />
    <WelcomeDialog />
  </StrictMode>,
);
