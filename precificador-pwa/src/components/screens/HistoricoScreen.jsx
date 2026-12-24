import { useState, useMemo } from 'preact/hooks';
import { useStore } from '@hooks/useStore';
import { usePricing } from '@hooks/usePricing';
import { useToast } from '@hooks/useToast';
import {
  NotebookCard,
  CardHeader,
  Button,
  Chip,
  DataTable,
  Card,
  SelectField
} from '@components/common';
import { currencyRenderer, dateRenderer } from '@components/common';
import { filterPrecificacoes, sortPrecificacoes, generateCSV, formatDate } from '@lib/historico';
import { toLocalDateISO } from '@lib/dates';

const FILTERS = [
  { value: 'todos', label: 'Todos' },
  { value: 'mes', label: 'Este Mês' },
  { value: 'tipo', label: 'Por Tipo' },
  { value: 'faixa', label: 'Faixa de Preço' }
];

export default function HistoricoScreen(props) {
  const { entities, selectors, actions } = useStore();
  const { savePricing, resetWizard, formDataSignal, stepSignal } = usePricing();
  const { success, error } = useToast();
  const [filter, setFilter] = useState('todos');
  const [filterDetails, setFilterDetails] = useState({ tipo: '', faixa: '' });
  const [editingId, setEditingId] = useState(null);
  const [duplicatingId, setDuplicatingId] = useState(null);

  const allPrecificacoes = selectors.precificacoesRecentes.value;

  const filteredPricings = useMemo(() => {
    return filterPrecificacoes(allPrecificacoes, { filtro: filter, detalhe: filterDetails });
  }, [filter, filterDetails, allPrecificacoes]);

  const hasActiveFilter = filter !== 'todos' || filterDetails.tipo || filterDetails.faixa;
  const isEmptyReal = allPrecificacoes.length === 0;
  const isEmptyFiltered = !isEmptyReal && filteredPricings.length === 0;

  const exportCSV = () => {
    const csv = generateCSV(filteredPricings);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `historico-precos-${toLocalDateISO()}.csv`;
    link.click();
    success('CSV exportado');
  };

  const handleEdit = (p) => {
    // Reabre o wizard com o registro e materiais pré-preenchidos
    setEditingId(p.id);
    resetWizard();
    // Preencher o formulário do wizard
    formDataSignal.value = {
      tipo: p.tipo,
      tamanho: p.tamanho,
      quantidade: p.quantidade || 1,
      horas: p.horas || 5,
      valorHora: p.valorHora || 15,
      margemExtra: p.margemExtra || 10,
      materials: (p.materiais || []).map(m => ({
        id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        insumo: m.insumo,
        insumoId: m.insumoId,
        quantidade: m.quantidade || 1,
        unidade: m.unidade || 'un',
        valorUnitario: m.valorUnitario || 0,
        subtotal: m.subtotal || 0
      })),
      dificuldade: p.dificuldade || 'medio'
    };
    stepSignal.value = 3; // vai direto para a prévia com os dados carregados
    // Navegar para a tela de precificação
    location.hash = '#/precificar';
  };

  const handleDuplicate = (p) => {
    setDuplicatingId(p.id);
    resetWizard();
    formDataSignal.value = {
      tipo: p.tipo,
      tamanho: p.tamanho,
      quantidade: p.quantidade || 1,
      horas: p.horas || 5,
      valorHora: p.valorHora || 15,
      margemExtra: p.margemExtra || 10,
      materials: (p.materiais || []).map(m => ({
        id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        insumo: m.insumo,
        insumoId: m.insumoId,
        quantidade: m.quantidade || 1,
        unidade: m.unidade || 'un',
        valorUnitario: m.valorUnitario || 0,
        subtotal: m.subtotal || 0
      })),
      dificuldade: p.dificuldade || 'medio'
    };
    stepSignal.value = 1; // começa do início para nova peça
    location.hash = '#/precificar';
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Excluir este registro do histórico?')) return;
    try {
      await actions.delete('precificacoes', id);
      success('Registro excluído');
    } catch (e) {
      error('Não foi possível excluir o registro');
    }
  };

  return (
    <div className={`screen ${props.active ? 'active' : ''}`} id="screen-historico" aria-labelledby="historico-label">
      <NotebookCard className="mb-6" ruled>
        <CardHeader
          title="HISTÓRICO"
          actions={
            <Button variant="ghost" size="sm" onClick={exportCSV}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Exportar
            </Button>
          }
        />
        <div className="ruled ruled-pad">
          {/* Filter Chips */}
          <div className="flex flex-wrap gap-2 mb-3" role="group" aria-label="Filtros de histórico">
            {FILTERS.map(f => (
              <Chip
                key={f.value}
                active={filter === f.value}
                onClick={() => { setFilter(f.value); setFilterDetails({}); }}
                aria-pressed={filter === f.value}
              >
                {f.label}
              </Chip>
            ))}
          </div>

          {/* Filter Details */}
          {(filter === 'tipo' || filter === 'faixa') && (
            <div id="historico-filtros-detalhe" className="mt-3 space-y-3">
              {filter === 'tipo' && (
                <SelectField
                  name="filtroTipo"
                  label="Tipo de roupa"
                  value={filterDetails.tipo}
                  onChange={(v) => setFilterDetails({ ...filterDetails, tipo: v })}
                  options={[{ value: '', label: 'Todos os tipos' }, ...selectors.tiposList.value.map(t => ({ value: t.nome, label: t.nome }))]}
                  placeholder="Todos os tipos"
                />
              )}
              {filter === 'faixa' && (
                <SelectField
                  name="filtroFaixa"
                  label="Faixa de preço sugerido"
                  value={filterDetails.faixa}
                  onChange={(v) => setFilterDetails({ ...filterDetails, faixa: v })}
                  options={[
                    { value: '', label: 'Todas as faixas' },
                    { value: '0-50', label: 'Até R$ 50' },
                    { value: '50-100', label: 'R$ 50 - 100' },
                    { value: '100-200', label: 'R$ 100 - 200' },
                    { value: '200-500', label: 'R$ 200 - 500' },
                    { value: '500-', label: 'Acima de R$ 500' }
                  ]}
                  placeholder="Todas as faixas"
                />
              )}
            </div>
          )}
        </div>
      </NotebookCard>

      {/* Historical Data Table */}
      {isEmptyReal ? (
        <NotebookCard className="text-center" style={{ padding: 'var(--space-8)' }}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-4 mx-auto text-tertiary">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
          <h3 className="text-title-sm text-secondary mb-2">Nenhum preço salvo ainda</h3>
          <p className="text-body text-secondary mb-4">Sua primeira peça precificada aparecerá aqui automaticamente.</p>
          <Button className="btn-primary" onClick={() => location.hash = '#/precificar'}>Precificar Minha Primeira Peça</Button>
        </NotebookCard>
      ) : (
        <Card className="mb-6">
          {isEmptyFiltered && (
            <NotebookCard className="text-center" style={{ padding: 'var(--space-4)' }}>
              <p className="text-caption text-secondary">Nenhum resultado corresponde aos filtros selecionados.</p>
              <Button variant="secondary" size="sm" onClick={() => { setFilter('todos'); setFilterDetails({}); }}>Limpar filtros</Button>
            </NotebookCard>
          )}
          <DataTable
            columns={[
              { key: 'data', label: 'Data', render: (v) => formatDate(v) },
              { key: 'tipo', label: 'Tipo' },
              { key: 'tamanho', label: 'Tam', className: 'text-center' },
              { key: 'quantidade', label: 'Qtd', className: 'text-center' },
              { key: 'precoBase', label: 'Base', className: 'text-right', render: currencyRenderer },
              { key: 'precoSugerido', label: 'Sugerido', className: 'text-right', render: currencyRenderer },
              { key: 'total', label: 'Total', className: 'text-right', render: currencyRenderer }
            ]}
            data={filteredPricings}
            keyField="id"
            onRowClick={handleEdit}
            renderRowActions={(p) => (
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleEdit(p); }} aria-label="Editar">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                </Button>
                <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleDuplicate(p); }} aria-label="Duplicar">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                </Button>
                <Button variant="destructive" size="sm" onClick={(e) => { e.stopPropagation(); handleDelete(p.id); }} aria-label="Excluir">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                </Button>
              </div>
            )}
            emptyMessage="Nenhum preço salvo ainda"
          />
        </Card>
      )}
    </div>
  );
}
