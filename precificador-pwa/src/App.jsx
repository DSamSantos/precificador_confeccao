import { useEffect } from 'preact/hooks';
import { useTheme } from '@hooks/useTheme';
import { useStore, actions } from '@hooks/useStore';
import AppShell from '@components/layout/AppShell';
import Router from './router';

export default function App() {
  const { dbReady } = useStore();
  
  // Initialize providers
  useTheme(); // Sets up theme switcher + localStorage persistence
  useStore(); // Initializes signals store + IndexedDB

  // Seed database if empty after hydration
  useEffect(() => {
    if (dbReady.value) {
      actions.seedIfEmpty()
        .then(() => {
          if (typeof window !== 'undefined') window.__seedDone = true;
        })
        .catch(e => console.error('[App] Seed failed:', e));
    }
  }, [dbReady.value]);

  return (
    <AppShell>
      <Router />
    </AppShell>
  );
}