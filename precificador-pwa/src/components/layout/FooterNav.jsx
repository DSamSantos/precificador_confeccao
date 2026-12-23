import { Component } from 'preact';
import { useStore } from '@hooks/useStore';

const NAV_ITEMS = [
  { path: '/', label: 'Início', icon: HomeIcon },
  { path: '/precificar', label: 'Precificar', icon: CalculatorIcon },
  { path: '/cadastrar', label: 'Cadastrar', icon: DatabaseIcon },
  { path: '/historico', label: 'Histórico', icon: HistoryIcon }
];

function HomeIcon({ className }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function CalculatorIcon({ className }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 9h6M9 12h6M9 15h6" />
    </svg>
  );
}

function DatabaseIcon({ className }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14c0 1.66 7.33 3 9 3s9-1.34 9-3V5" />
    </svg>
  );
}

function HistoryIcon({ className }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export default function FooterNav() {
  const { entities } = useStore();
  const currentPath = window.location.hash.slice(1) || '/';

  return (
    <footer class="app-footer no-print" role="navigation" aria-label="Navegação principal">
      <nav class="flex">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <a
            key={path}
            href={`#${path}`}
            class={`btn btn-ghost btn-sm flex-1 ${currentPath === path ? 'active' : ''}`}
            aria-current={currentPath === path ? 'page' : undefined}
            aria-label={label}
          >
            <Icon className="inline-block mb-1" />
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </footer>
  );
}