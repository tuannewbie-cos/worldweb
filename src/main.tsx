import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { saveManager } from '@/services/save';
import './index.css';

// Synchronously hydrate all stores from SaveManager before first 3D frame mounts
saveManager.initialize();

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found');
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
