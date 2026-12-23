import { render } from 'preact';
import App from './App';
import '@styles/main.css';

// Render app (client-side only)
render(<App />, document.getElementById('app'));

// Dev mode indicator
if (import.meta.env.DEV) {
  console.log('[Dev] Furrow theme active. Use ?dev=1 to bypass SW cache.');
}