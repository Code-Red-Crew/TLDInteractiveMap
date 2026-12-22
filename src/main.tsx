import 'leaflet/dist/leaflet.css';
import './styles/global.css';
import './styles/interiors.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { UpdateNotice } from './components/app/UpdateNotice';
import { WelcomeDialog } from './components/app/WelcomeDialog';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <App />
    <UpdateNotice />
    <WelcomeDialog />
  </StrictMode>,
);
