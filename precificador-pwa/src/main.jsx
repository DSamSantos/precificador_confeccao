import { render } from 'preact';
import { Workbox } from 'workbox-window';
import App from './App';
import '@styles/main.css';

// Render app (client-side only)
render(<App />, document.getElementById('app'));

// Register Service Worker (production only)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const wb = new Workbox('/sw.js');
  wb.addEventListener('installed', (event) => {
    if (!event.isUpdate) {
      console.log('[SW] Installed and ready for offline use');
    } else {
      console.log('[SW] Update available, reload to refresh');
      if (confirm('Nova versão disponível. Recarregar?')) {
        window.location.reload();
      }
    }
  });
  wb.register().catch(console.error);
}

// Dev mode indicator
if (import.meta.env.DEV) {
  console.log('[Dev] Furrow theme active. Use ?dev=1 to bypass SW cache.');
}