import { useState } from 'preact/hooks';
import { useStore } from '@hooks/useStore';
import { useCadastros } from '@hooks/useCadastros';
import { useToast } from '@hooks/useToast';
import {
  NotebookCard,
  CardHeader,
  Button,
  Sheet,
  Field,
  SelectField,
  DataTable,
  Chip,
  Card
} from '@components/common';
import { currencyRenderer, dateRenderer } from '@components/common';
import { toLocalDateISO, parseLocalDate, formatDateBR } from '@lib/dates';
import {
  validateCompra,
  validateInsumo,
  validateTipo,
  validateTamanho,
  validatePadrao,
  calculateValorUnitario,
  getInsumosAtivos
} from '@lib/domain';

const SECTIONS = [
  { id: 'compras', label: 'Compras', icon: ShoppingIcon, description: 'Registrar compras de insumos' },
  { id: 'insumos', label: 'Insumos', icon: PackageIcon, description: 'Tecidos, linhas, aviamentos, elásticos' },
  { id: 'tipos', label: 'Tipos', icon: ShirtIcon, description: 'Ração, Festa, Santo' },
  { id: 'tamanhos', label: 'Tamanhos', icon: RulerIcon, description: 'PP, P, M, G, GG com faixas etárias' },
  { id: 'padroes', label: 'Padrões', icon: SettingsIcon, description: 'Matriz Tipo × Tamanho (horas/dificuldade)' }
];

const SINGULAR_LABELS = {
  compras: 'Compra',
  insumos: 'Insumo',
  tipos: 'Tipo',
  tamanhos: 'Tamanho',
  padroes: 'Padrão'
};

function getDefaultFormData(sectionId) {
  const today = toLocalDateISO();
  switch (sectionId) {
    case 'compras':
      return { data: today };
    case 'tipos':
    case 'tamanhos':
      return { ativo: true, ordem: 1 };
    case 'padroes':
      return { ativo: true, horas: 1, fator: 1.0, dificuldade: 'medio' };
    default:
      return { ativo: true };
  }
}

function ShoppingIcon({ className }) { return <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="10" /><line x1="12" y1="6" x2="12" y2="12" /><line x1="9" y1="9" x2="15" y2="15" /></svg>; }
function PackageIcon({ className }) { return <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>; }
function ShirtIcon({ className }) { return <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4" /></svg>; }
function RulerIcon({ className }) { return <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /></svg>; }
function SettingsIcon({ className }) { return <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>; }

export default function CadastrosScreen(props) {
  const { entities, selectors } = useStore();
  const {
    activeSheet,
    formData,
    openSheet,
    closeSheet,
    handleSubmit,
    handleDelete,
    resetForm,
    updateCadastroField,
    setFormData
  } = useCadastros();
  const { error, success } = useToast();
  const [editingId, setEditingId] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  const currentSection = SECTIONS.find(s => s.id === activeSheet.value) || SECTIONS[0];

  // Section configs
  const sectionConfigs = {
    compras: {
      fields: [
        { key: 'data', label: 'Data', type: 'date', value: formData.data || toLocalDateISO() },
        { key: 'insumo', label: 'Insumo', type: 'select', options: selectors.insumosAtivos.value.map(i => ({ value: i.id, label: i.nome })), placeholder: 'Selecione o insumo' },
        { key: 'quantidade', label: 'Quantidade', type: 'number', step: 0.01, min: 0.01 },
        { key: 'valorTotal', label: 'Valor Total (R$)', type: 'number', step: 0.01, min: 0 },
        { key: 'fornecedor', label: 'Fornecedor (opcional)', type: 'text' }
      ],
      columns: [
        { key: 'data', label: 'Data', render: dateRenderer },
        { key: 'insumo', label: 'Insumo', render: (v, row) => row.insumoNome || v },
        { key: 'quantidade', label: 'Qtd', className: 'text-center' },
        { key: 'valorTotal', label: 'Total', className: 'text-right', render: currencyRenderer },
        { key: 'valorUnitario', label: 'Unit.', className: 'text-right', render: currencyRenderer },
        { key: 'fornecedor', label: 'Fornecedor' }
      ],
      submitLabel: 'Salvar Compra'
    },
    insumos: {
      fields: [
        { key: 'nome', label: 'Nome', type: 'text', required: true },
        { key: 'categoria', label: 'Categoria', type: 'select', options: [
          { value: 'Tecido', label: 'Tecido' },
          { value: 'Linha', label: 'Linha' },
          { value: 'Aviamento', label: 'Aviamento' },
          { value: 'Elástico', label: 'Elástico' },
          { value: 'Outro', label: 'Outro' }
        ], required: true },
        { key: 'unidade', label: 'Unidade', type: 'select', options: [
          { value: 'm', label: 'Metro (m)' },
          { value: 'cm', label: 'Centímetro (cm)' },
          { value: 'un', label: 'Unidade (un)' },
          { value: 'g', label: 'Grama (g)' },
          { value: 'rolo', label: 'Rolo' }
        ], required: true },
        { key: 'ativo', label: 'Ativo', type: 'checkbox', value: formData.ativo !== false }
      ],
      columns: [
        { key: 'nome', label: 'Nome' },
        { key: 'categoria', label: 'Categoria' },
        { key: 'unidade', label: 'Unidade', className: 'text-center' },
        { key: 'ativo', label: 'Status', render: (v) => v ? <Chip active>Ativo</Chip> : <Chip>Inativo</Chip> }
      ],
      submitLabel: 'Salvar Insumo'
    },
    tipos: {
      fields: [
        { key: 'nome', label: 'Nome', type: 'text', required: true },
        { key: 'descricao', label: 'Descrição', type: 'textarea', rows: 3 },
        { key: 'ordem', label: 'Ordem', type: 'number', min: 1, value: formData.ordem || 1 },
        { key: 'ativo', label: 'Ativo', type: 'checkbox', value: formData.ativo !== false }
      ],
      columns: [
        { key: 'nome', label: 'Nome' },
        { key: 'descricao', label: 'Descrição' },
        { key: 'ordem', label: 'Ordem', className: 'text-center' },
        { key: 'ativo', label: 'Status', render: (v) => v ? <Chip active>Ativo</Chip> : <Chip>Inativo</Chip> }
      ],
      submitLabel: 'Salvar Tipo'
    },
    tamanhos: {
      fields: [
        { key: 'nome', label: 'Nome (ex: PP, P, M)', type: 'text', required: true },
        { key: 'faixaEtaria', label: 'Faixa Etária', type: 'select', options: [
          { value: 'Bebê', label: 'Bebê' },
          { value: 'Criança', label: 'Criança' },
          { value: 'Adulto', label: 'Adulto' }
        ], required: true },
        { key: 'ordem', label: 'Ordem de exibição', type: 'number', min: 1, value: formData.ordem || 1 },
        { key: 'ativo', label: 'Ativo', type: 'checkbox', value: formData.ativo !== false }
      ],
      columns: [
        { key: 'nome', label: 'Nome' },
        { key: 'faixaEtaria', label: 'Faixa Etária' },
        { key: 'ordem', label: 'Ordem', className: 'text-center' },
        { key: 'ativo', label: 'Status', render: (v) => v ? <Chip active>Ativo</Chip> : <Chip>Inativo</Chip> }
      ],
      submitLabel: 'Salvar Tamanho'
    },
    padroes: {
      fields: [
        { key: 'tipo', label: 'Tipo de Roupa', type: 'select', options: selectors.tiposList.value.map(t => ({ value: t.nome, label: t.nome })), required: true },
        { key: 'tamanho', label: 'Tamanho', type: 'select', options: selectors.tamanhosList.value.map(t => ({ value: t.nome, label: t.nome })), required: true },
        { key: 'horas', label: 'Horas Estimadas', type: 'number', step: 0.5, min: 0.5, required: true },
        { key: 'fator', label: 'Fator de Dificuldade', type: 'number', step: 0.1, min: 0.1, required: true },
        { key: 'dificuldade', label: 'Nível', type: 'select', options: [
          { value: 'facil', label: 'Fácil (30%)' },
          { value: 'medio', label: 'Médio (40%)' },
          { value: 'alto', label: 'Alto (50%)' }
        ], required: true },
        { key: 'ativo', label: 'Ativo', type: 'checkbox', value: formData.ativo !== false }
      ],
      columns: [
        { key: 'tipo', label: 'Tipo' },
        { key: 'tamanho', label: 'Tamanho' },
        { key: 'horas', label: 'Horas', className: 'text-center', render: (v) => `${v}h` },
        { key: 'fator', label: 'Fator', className: 'text-center', render: (v) => v.toFixed(2) },
        { key: 'dificuldade', label: 'Nível', render: (v) => <Chip>{v === 'facil' ? 'Fácil' : v === 'medio' ? 'Médio' : 'Alto'}</Chip> },
        { key: 'ativo', label: 'Status', render: (v) => v ? <Chip active>Ativo</Chip> : <Chip>Inativo</Chip> }
      ],
      submitLabel: 'Salvar Padrão'
    }
  };

  const config = sectionConfigs[currentSection.id];
  const listData = entities[currentSection.id].value;
  const isEditing = editingId !== null;
  const isNew = editingId === 'new';
  const editItem = isNew ? null : listData.find(item => item.id === editingId);

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({ ...getDefaultFormData(currentSection.id), ...item });
  };

  const handleNew = () => {
    setEditingId('new');
    setFormData(getDefaultFormData(currentSection.id));
  };

  const handleCancel = () => {
    setEditingId(null);
    resetForm();
  };

  const handleOpenSection = (sectionId) => {
    setEditingId(null);
    openSheet(sectionId);
  };

  const handleDeleteRow = async (sectionId, id, rowLabel) => {
    const confirmacao = window.confirm(`Excluir "${rowLabel}"?`);
    if (!confirmacao) return;
    try {
      await handleDelete(sectionId, id);
      success(`${rowLabel} excluído`);
    } catch (e) {
      error(e.message);
    }
  };

  const handleCloseSheet = () => {
    setEditingId(null);
    closeSheet();
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormErrors({});
    try {
      await handleSubmit(currentSection.id, editingId);
      setEditingId(null);
      success(`${SINGULAR_LABELS[currentSection.id]} salvo com sucesso`);
    } catch (e) {
      setFormErrors({ geral: e.message });
      error(e.message);
    }
  };

  return (
    <div className={`screen ${props.active ? 'active' : ''}`} id="screen-cadastrar" aria-labelledby="cadastrar-label">
      {/* Main list as NotebookCard ruled rows */}
      <NotebookCard className="mb-6" ruled>
        <CardHeader title="CADASTROS" />
        <div className="ruled">
          {SECTIONS.map(section => (
            <button
              key={section.id}
              type="button"
              className={`ruled-item flex items-center justify-between gap-4 w-full text-left py-3 ${activeSheet.value === section.id ? 'bg-brand-light' : ''}`}
              onClick={() => handleOpenSection(section.id)}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-2xl" aria-hidden="true">{section.icon}</span>
                <div>
                  <h3 className="text-title-sm font-semibold text-ink">{section.label}</h3>
                  <p className="text-caption text-secondary">{section.description}</p>
                </div>
              </div>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-tertiary flex-shrink-0" aria-hidden="true">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          ))}
        </div>
      </NotebookCard>

      {/* Sheet for active section */}
      <Sheet open={!!activeSheet.value} onClose={handleCloseSheet} title={currentSection.label}>
        {isEditing ? (
          <div className="space-y-4">
            <CardHeader
              title={isNew ? `Novo ${SINGULAR_LABELS[currentSection.id]}` : `Editar ${SINGULAR_LABELS[currentSection.id]}`}
              subtitle={editItem?.nome || ''}
            />
            <form onSubmit={handleFormSubmit}>
              {config.fields.map(field => {
                const fieldValue = formData.value[field.key];
                if (field.type === 'select') {
                  return (
                    <SelectField
                      key={field.key}
                      name={field.key}
                      label={field.label}
                      value={fieldValue ?? ''}
                      onChange={(v) => updateCadastroField(field.key, v)}
                      options={field.options}
                      placeholder={field.placeholder}
                      required={field.required}
                      disabled={field.key === 'tipo' && !isNew && isEditing}
                    />
                  );
                }
                if (field.type === 'checkbox') {
                  return (
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name={field.key}
                        checked={!!fieldValue}
                        onChange={(e) => updateCadastroField(field.key, e.target.checked)}
                        className="touch-comfort"
                      />
                      <span className="text-body">{field.label}</span>
                    </label>
                  );
                }
                if (field.type === 'textarea') {
                  return (
                    <Field
                      key={field.key}
                      name={field.key}
                      label={field.label}
                      value={fieldValue ?? ''}
                      onChange={(v) => updateCadastroField(field.key, v)}
                      placeholder={field.placeholder}
                      required={field.required}
                      as="textarea"
                      rows={field.rows}
                    />
                  );
                }
                return (
                  <Field
                    key={field.key}
                    name={field.key}
                    label={field.label}
                    type={field.type}
                    value={fieldValue ?? ''}
                    onChange={(v) => updateCadastroField(field.key, v)}
                    placeholder={field.placeholder}
                    required={field.required}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                  />
                );
              })}
              <div className="flex gap-3 mt-6">
                <Button variant="secondary" className="btn-full" type="button" onClick={handleCancel}>Cancelar</Button>
                <Button variant="primary" className="btn-full" type="submit">{isNew ? config.submitLabel : 'Atualizar'}</Button>
              </div>
              {formErrors.geral && (
                <p className="text-caption text-error mt-3">{formErrors.geral}</p>
              )}
            </form>
          </div>
        ) : (
          <>
            <CardHeader title={currentSection.label} actions={<Button onClick={handleNew} variant="primary">Novo</Button>} />
            <DataTable
              columns={config.columns}
              data={listData}
              keyField="id"
              onRowClick={handleEdit}
              renderRowActions={(row) => (
                <Button
                  variant="destructive"
                  size="sm"
                  className="btn-icon"
                  onClick={(e) => { e.stopPropagation(); handleDeleteRow(currentSection.id, row.id, row.nome || row.tipo || row.id); }}
                  aria-label="Excluir"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </Button>
              )}
              emptyMessage={`Nenhum ${currentSection.label.toLowerCase()} cadastrado`}
            />
          </>
        )}
      </Sheet>
    </div>
  );
}