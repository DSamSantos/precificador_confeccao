import { useEffect } from 'preact/hooks';
import { useTheme } from '@hooks/useTheme';
import { useStore, actions } from '@hooks/useStore';
import AppShell from '@components/layout/AppShell';
import Router from './router';

export default function App() {
  const { dbReady, hydrated, dbError } = useStore();
  const { actions } = useStore();

  // Initialize providers
  useTheme(); // Sets up theme switcher + localStorage persistence
  useStore(); // Initializes signals store + IndexedDB

  // Seed database only after full hydration
  useEffect(() => {
    if (hydrated.value) {
      actions.seedIfEmpty()
        .then(() => {
          if (typeof window !== 'undefined') window.__seedDone = true;
        })
        .catch(e => console.error('[App] Seed failed:', e));
    }
  }, [hydrated.value]);

  // Antes da hidratação completa, mostra loading ou erro
  if (dbError.value) {
    return (
      <AppShell>
        <div className="screen" style={{ padding: 20, textAlign: 'center', color: '#c00' }}>
          <h2>Erro ao carregar dados</h2>
          <p>Não foi possível abrir o banco de dados local.</p>
          <p style={{ fontSize: 12, opacity: 0.7 }}>{String(dbError.value)}</p>
          <button onClick={() => window.location.reload()} style={{ marginTop: 12 }}>Tentar novamente</button>
        </div>
      </AppShell>
    );
  }

  if (!hydrated.value) {
    return (
      <AppShell>
        <div className="screen" style={{ padding: 20, textAlign: 'center' }}>
          <p>Carregando seus dados…</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Router />
    </AppShell>
  );
}