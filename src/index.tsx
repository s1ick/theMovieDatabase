import React from 'react';
import ReactDOM from 'react-dom/client';
import { demo } from './config';
import { registerServiceWorker } from './serviceWorkerRegistration';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root')!);
const entry = demo ? import('./App') : import('./Account');
entry
  .then(({ default: Application }) => {
    root.render(
      <React.StrictMode>
        <Application />
      </React.StrictMode>,
    );
  })
  .catch(() => root.render(<p role="alert">Could not load the application. Please refresh.</p>));

if (process.env.NODE_ENV === 'production') registerServiceWorker();
