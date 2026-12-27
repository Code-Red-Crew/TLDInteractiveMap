import 'leaflet/dist/leaflet.css';
import './styles/global.css';
import './styles/interiors.css';
import './styles/world.css';
import { ANALYTICS_SCRIPT_URL, ANALYTICS_TOKEN } from './constants/analytics';
import { DEFAULT_LOCALE } from './constants/locale';
import { receiveMovedData } from './hooks/useMovedData';
import { savedSettings } from './hooks/useSettings';
import { loadLocale, locale } from './text_resources';
import { analyticsSettings } from './utils/analytics';
import { preferredLocale } from './utils/preferredLocale';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

await receiveMovedData();

const analytics = analyticsSettings(window.location.href, ANALYTICS_TOKEN);
if (analytics) {
  const script = document.createElement('script');
  script.src = ANALYTICS_SCRIPT_URL;
  script.type = 'module';
  script.dataset.cfBeacon = analytics;
  document.head.append(script);
}

try {
  await loadLocale(
    savedSettings().locale ?? preferredLocale(navigator.languages) ?? DEFAULT_LOCALE,
  );
} catch (error) {
  // The map in English is better than none.
  console.error(error);
}
document.documentElement.lang = locale;

const { startApp } = await import('./startApp');
startApp(root);
