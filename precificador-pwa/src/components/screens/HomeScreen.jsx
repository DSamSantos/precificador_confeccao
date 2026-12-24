import { Component } from 'preact';
import { useStore } from '@hooks/useStore';
import { Card, Button, Chip, ReceiptCard, EntryCard, NotebookCard, CardHeader } from '@components/common';
import { currencyRenderer } from '@components/common';
import { parseLocalDate, formatDateBR } from '@lib/dates';

function CalculatorIcon({ className }) {
  return <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 9h6M9 12h6M9 15h6" /></svg>;
}

function DatabaseIcon({ className }) {
  return <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14c0 1.66 7.33 3 9 3s9-1.34 9-3V5" /></svg>;
}

function HistoryIcon({ className }) {
  return <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>;
}

/**
 * Retorna a data mais recente de um array de compras, usando helper de data local.
 * Evita Math.max em strings ISO que produz Invalid Date.
 */
function ultimaDataCompra(compras) {
  if (!compras || compras.length === 0) return null;
  const timestamps = compras.map(c => parseLocalDate(c.data)).filter(t => !isNaN(t));
  if (timestamps.length === 0) return null;
  return new Date(Math.max(...timestamps));
}

export default function HomeScreen(props) {
  const { entities, selectors, actions } = useStore();
  const lastPricing = selectors.precificacoesRecentes.value[0];

  const quickActions = [
    { label: 'Precificar', icon: <CalculatorIcon />, onClick: () => location.hash = '#/precificar' },
    { label: 'Cadastrar', icon: <DatabaseIcon />, onClick: () => location.hash = '#/cadastrar' },
    { label: 'Histórico', icon: <HistoryIcon />, onClick: () => location.hash = '#/historico' }
  ];

  const ultimaCompra = ultimaDataCompra(entities.compras.value);

  return (
    <div className={`screen ${props.active ? 'active' : ''}`} id="screen-inicio" aria-labelledby="inicio-label">
      {/* Hero with ReceiptCard */}
      <ReceiptCard className="mb-6" style={{ padding: 'var(--space-5)' }}>
        <div className="flex items-center gap-4 min-w-0">
          <img src={`${import.meta.env.BASE_URL}logo.jpg`} alt="Precificador da Danielle" width="48" height="48" className="h-12 w-12 rounded-lg object-contain flex-shrink-0" aria-hidden="true" fetchpriority="high" />
          <div className="flex-1 min-w-0">
            <p className="syllable-safe text-body text-secondary mt-1">Olá, Danielle! Vamos precificar sua peça hoje?</p>
          </div>
        </div>
        <Button className="btn-primary btn-lg btn-full mt-4" onClick={() => location.hash = '#/precificar'} style={{ minHeight: '56px' }}>
          Nova Peça
        </Button>
      </ReceiptCard>

      {/* Última peça precificada */}
      {lastPricing && (
        <EntryCard open className="mb-6" style={{ borderColor: 'var(--color-accent)' }}>
          <CardHeader
            title="Última Peça Precificada"
            subtitle={`${lastPricing.tipo} · ${lastPricing.tamanho} · ${lastPricing.quantidade} un`}
          />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-caption text-secondary">Preço Sugerido</p>
              <p className="text-title-md font-bold text-brand">{currencyRenderer(lastPricing.precoSugerido)}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => location.hash = '#/historico'}>Ver histórico</Button>
          </div>
        </EntryCard>
      )}

      {/* Ações rápidas */}
      <div className="grid grid-cols-3 gap-3 mb-6" id="acoes-rapidas" role="group" aria-label="Ações rápidas">
        {quickActions.map((action, i) => (
          <button
            key={action.label}
            type="button"
            className="choice-card choice-card--tipo"
            onClick={action.onClick}
          >
            <div className="flex flex-col items-center gap-2">
              <span className="text-2xl" aria-hidden="true">{action.icon}</span>
              <span className="text-label font-semibold">{action.label}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Resumo rápido — NotebookCard with ruled grid */}
      <NotebookCard className="mb-6" ruled>
        <CardHeader title="Resumo Rápido" />
        <div className="grid grid-cols-2 gap-3 ruled-pad">
          <div className="flex flex-col items-center p-3 bg-brand-light rounded-full">
            <p className="text-caption text-secondary mb-1">Insumos</p>
            <p className="text-title-md font-bold text-brand">{selectors.insumosAtivos.value.length}</p>
            <p className="text-overline text-tertiary">cadastrados</p>
          </div>
          <div className="flex flex-col items-center p-3 bg-success-100 rounded-full">
            <p className="text-caption text-secondary mb-1">Tipos</p>
            <p className="text-title-md font-bold text-success">{selectors.tiposList.value.length}</p>
            <p className="text-overline text-tertiary">de roupa</p>
          </div>
          <div className="flex flex-col items-center p-3 bg-warning-50 rounded-full">
            <p className="text-caption text-secondary mb-1">Última compra</p>
            <p className="text-title-md font-bold text-warning kpi-date">{ultimaCompra ? formatDateBR(ultimaCompra.getTime()) : '—'}</p>
            <p className="text-overline text-tertiary">registrada</p>
          </div>
          <div className="flex flex-col items-center p-3 bg-info-50 rounded-full">
            <p className="text-caption text-secondary mb-1">Peças</p>
            <p className="text-title-md font-bold text-brand">{selectors.precificacoesRecentes.value.length}</p>
            <p className="text-overline text-tertiary">precificadas</p>
          </div>
        </div>
      </NotebookCard>

      {/* Dica */}
      <p className="text-caption text-secondary text-center px-4">
        Dica: Comece cadastrando suas compras de tecidos e linhas em <strong>Cadastrar → Compras</strong>.
      </p>

      {/* Estado vazio — separado: sem peças precificadas (não sem cadastros) */}
      {!lastPricing && (
        <EntryCard className="text-center" style={{ padding: 'var(--space-8)' }}>
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-4 mx-auto" style={{ color: 'var(--color-accent-soft)' }}>
            <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
            <path d="M12 6v6l4 2" />
            <circle cx="8" cy="14" r="1" />
            <circle cx="16" cy="14" r="1" />
          </svg>
          <h3 className="text-title-sm text-secondary mb-2">Nenhuma peça precificada ainda</h3>
          <p className="text-body text-secondary mb-4">Comece precificando sua primeira peça. Os preços aparecerão aqui automaticamente.</p>
          <Button className="btn-primary btn-lg" onClick={() => location.hash = '#/precificar'} style={{ minHeight: '56px' }}>Precificar Minha Primeira Peça</Button>
        </EntryCard>
      )}
    </div>
  );
}
