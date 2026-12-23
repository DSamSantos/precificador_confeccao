import { useEffect, useState } from 'preact/hooks';
import { useTheme } from '@hooks/useTheme';

// Import screen components directly
import HomeScreen from '@components/screens/HomeScreen';
import PricingWizard from '@components/screens/PricingWizard';
import CadastrosScreen from '@components/screens/CadastrosScreen';
import HistoricoScreen from '@components/screens/HistoricoScreen';
import ConfigScreen from '@components/screens/ConfigScreen';

const routes = [
  { path: '/', component: HomeScreen, title: 'Início' },
  { path: '/precificar', component: PricingWizard, title: 'Precificar' },
  { path: '/cadastrar', component: CadastrosScreen, title: 'Cadastrar' },
  { path: '/historico', component: HistoricoScreen, title: 'Histórico' },
  { path: '/config', component: ConfigScreen, title: 'Configurações' }
];

// Hash-based URL state - normalize hash to always have leading slash
function getHashPath() {
  const hash = window.location.hash.slice(1);
  if (!hash) return '/';
  return hash.startsWith('/') ? hash : '/' + hash;
}

export default function Router() {
  useTheme();
  const [currentPath, setCurrentPath] = useState(getHashPath);

  useEffect(() => {
    const onHashChange = () => setCurrentPath(getHashPath());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const route = routes.find(r => r.path === currentPath) || routes[0];

  return <route.component title={route.title} active={true} />;
}

export { routes };
