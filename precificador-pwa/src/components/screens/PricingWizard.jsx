import { useState } from 'preact/hooks';
import { useStore } from '@hooks/useStore';
import { usePricing } from '@hooks/usePricing';
import { useToast } from '@hooks/useToast';
import MaterialSheet from './MaterialSheet';
import {
  WizardStepper,
  ChoiceCard,
  TipoCard,
  TamanhoCard,
  NumberStepper,
  Field,
  SelectField,
  Button,
  Card,
  ReceiptCard,
  CardHeader,
  DataTable,
  Chip
} from '@components/common';
import { currencyRenderer } from '@components/common';
import { formatPercent } from '@lib/formatters';

const TIPO_LABELS = {
  Ração: 'Simples, brancas',
  Festa: 'Detalhadas',
  Santo: 'Refinadas, p/ médium'
};

export default function PricingWizard(props) {
  const { entities, selectors, actions } = useStore();
  const { formData, preview, step, goToStep, addMaterial, removeMaterial, updateMaterial, updatePricing, savePricing, resetWizard, saving } = usePricing();
  const { success, error, info } = useToast();

  const materials = formData.value.materials || [];
  const [materialSheetOpen, setMaterialSheetOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [undoRemove, setUndoRemove] = useState(null); // { id, material, timer }

  const openAddMaterial = () => {
    setEditingMaterial(null);
    setMaterialSheetOpen(true);
  };

  const openEditMaterial = (material) => {
    setEditingMaterial(material);
    setMaterialSheetOpen(true);
  };

  const closeMaterialSheet = () => {
    setMaterialSheetOpen(false);
    setEditingMaterial(null);
  };

  const handleSaveMaterial = (payload) => {
    if (editingMaterial) {
      updateMaterial(editingMaterial.id, payload);
    } else {
      addMaterial(payload);
    }
    closeMaterialSheet();
  };

  const handleRemoveMaterial = (id) => {
    const material = materials.find(m => m.id === id);
    if (!material) return;
    if (undoRemove) {
      clearTimeout(undoRemove.timer);
      setUndoRemove(null);
    }
    removeMaterial(id);
    const timer = setTimeout(() => setUndoRemove(null), 4000);
    setUndoRemove({ id, material, timer });
    error(`Material “${material.insumo}” removido`, 4000);
  };

  const handleUndoRemove = () => {
    if (!undoRemove) return;
    clearTimeout(undoRemove.timer);
    addMaterial(undoRemove.material);
    setUndoRemove(null);
    success('Remoção desfeita');
  };

  // Step 1: O que vou fazer
  const renderStep1 = () => (
    <div>
      <WizardStepper currentStep={1} />
      <Card className="mb-6">
        <CardHeader title="ETAPA 1 - O QUE VOU FAZER" subtitle="1 de 3" align="center" />
      </Card>

      <Card className="mb-6" style={{ padding: 'var(--space-4)' }}>
        <fieldset className="mb-5">
          <legend className="field-label">Tipo de Roupa</legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Tipo de roupa" aria-required="true">
            {selectors.tiposList.value.map(tipo => (
              <TipoCard
                key={tipo.nome}
                tipo={tipo}
                selected={formData.value.tipo === tipo.nome}
                onSelect={(v) => updatePricing({ tipo: v })}
                disabled={step.value !== 1}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="mb-5">
          <legend className="field-label">Tamanho</legend>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" role="radiogroup" aria-label="Tamanho" aria-required="true">
            {selectors.tamanhosList.value.map(tam => (
              <TamanhoCard
                key={tam.nome}
                tamanho={tam}
                selected={formData.value.tamanho === tam.nome}
                onSelect={(v) => updatePricing({ tamanho: v })}
                disabled={step.value !== 1}
              />
            ))}
          </div>
        </fieldset>

        <NumberStepper
          label="Quantidade"
          value={formData.value.quantidade}
          onChange={(v) => updatePricing({ quantidade: v })}
          min={1}
          max={999}
          disabled={step.value !== 1}
        />

        <p className="text-caption text-secondary mt-3 text-center">
          {Object.entries(TIPO_LABELS).map(([k, v]) => `${k} = ${v}`).join(' | ')}
        </p>
      </Card>

      <Card className="mb-6" style={{ padding: 'var(--space-4)', textAlign: 'center' }}>
        <Button className="btn-primary btn-full" onClick={() => goToStep(2)} disabled={!formData.value.tipo || !formData.value.tamanho || step.value !== 1}>
          Próximo: Materiais
        </Button>
      </Card>
    </div>
  );

  // Step 2: Materiais
  const renderStep2 = () => (
    <div>
      <WizardStepper currentStep={2} />
      <Card className="mb-6">
        <CardHeader title="ETAPA 2 - MATERIAIS QUE VOU USAR" subtitle="2 de 3" align="center" />
      </Card>

      <Card className="mb-6" style={{ padding: 'var(--space-4)' }}>
        <DataTable
          columns={[
            { key: 'insumo', label: 'Material', render: (v) => v },
            { key: 'quantidade', label: 'Qtd', className: 'text-center', style: { width: '60px' } },
            { key: 'unidade', label: 'Un', className: 'text-center', style: { width: '50px' } },
            { key: 'valorUnitario', label: 'Valor Unit.', className: 'text-right', render: currencyRenderer, style: { width: '100px' } },
            { key: 'subtotal', label: 'Subtotal', className: 'text-right', render: currencyRenderer, style: { width: '100px' } }
          ]}
          data={materials}
          keyField="id"
          onRowClick={openEditMaterial}
          renderRowActions={(row) => (
            <div className="table-actions">
              <Button
                variant="secondary"
                size="sm"
                className="btn-icon"
                onClick={(e) => { e.stopPropagation(); openEditMaterial(row); }}
                aria-label={`Editar material ${row.insumo}`}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="btn-icon"
                onClick={(e) => { e.stopPropagation(); handleRemoveMaterial(row.id); }}
                aria-label={`Remover material ${row.insumo}`}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </Button>
            </div>
          )}
          emptyMessage="Nenhum material adicionado ainda"
        />
      </Card>

      {undoRemove && (
        <div style={{ padding: 'var(--space-3)', background: '#fff3cd', borderRadius: 'var(--radius-md)', border: '1px solid #ffeeba', marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <span className="text-caption text-secondary">Material removido</span>
          <Button variant="secondary" size="sm" onClick={handleUndoRemove}>Desfazer</Button>
        </div>
      )}

      <Button
        variant="secondary"
        className="btn-full btn-lg"
        onClick={openAddMaterial}
        disabled={step.value !== 2}
        style={{ minHeight: '56px' }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="16" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
        Adicionar Material
      </Button>

      <MaterialSheet
        open={materialSheetOpen}
        material={editingMaterial}
        insumos={selectors.insumosAtivos.value}
        compras={entities.compras.value}
        regraValorInsumo={selectors.configObject.value.regraValorInsumo || 'maior'}
        onSave={handleSaveMaterial}
        onClose={closeMaterialSheet}
        onGoToInsumos={() => {
          closeMaterialSheet();
          location.hash = '#/cadastrar';
        }}
      />

      <Card className="mb-6" style={{ padding: 'var(--space-4)', textAlign: 'center' }}>
        <div className="flex gap-3">
          <Button variant="secondary" className="btn-full" onClick={() => goToStep(1)} disabled={step.value !== 2}>← Voltar</Button>
          <Button variant="primary" className="btn-full" onClick={() => goToStep(3)} disabled={step.value !== 2 || materials.length === 0}>Próximo: Trabalho →</Button>
        </div>
      </Card>
    </div>
  );

  // Step 3: Trabalho
  const renderStep3 = () => (
    <div>
      <WizardStepper currentStep={3} />
      <Card className="mb-6">
        <CardHeader title="ETAPA 3 - MEU TRABALHO E LUCRO" subtitle="3 de 3" align="center" />
      </Card>

      <Card className="mb-6" style={{ padding: 'var(--space-4)' }}>
        <NumberStepper
          label="Tempo estimado (h)"
          value={formData.value.horas}
          onChange={(v) => updatePricing({ horas: v })}
          min={0.5}
          max={99}
          step={0.5}
          disabled={step.value !== 3}
        />

        <NumberStepper
          label="Minha hora (R$)"
          value={formData.value.valorHora}
          onChange={(v) => updatePricing({ valorHora: v })}
          min={1}
          max={999}
          step={1}
          disabled={step.value !== 3}
        />

        <NumberStepper
          label="Margem extra (%)"
          value={formData.value.margemExtra}
          onChange={(v) => updatePricing({ margemExtra: v })}
          min={0}
          max={100}
          step={1}
          disabled={step.value !== 3}
        />

        <div className="mb-4" style={{ padding: 'var(--space-3)', background: 'var(--color-accent-soft)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-accent-soft)' }}>
          <div className="grid grid-cols-3 gap-4 mb-3">
            <div style={{ textAlign: 'center', minWidth: 0 }}>
              <p className="text-caption text-secondary mb-1">Dificuldade</p>
              <p className="text-base font-semibold text-ink">
                {preview.value.dificuldade === 'facil' ? 'Fácil' : preview.value.dificuldade === 'medio' ? 'Médio' : 'Alto'}
              </p>
            </div>
            <div style={{ textAlign: 'center', minWidth: 0 }}>
              <p className="text-caption text-secondary mb-1">Fator</p>
              <p className="text-base font-semibold text-ink">{preview.value.fator.toFixed(2)}</p>
            </div>
            <div style={{ textAlign: 'center', minWidth: 0 }}>
              <p className="text-caption text-secondary mb-1">Margem de lucro</p>
              <p className="text-base font-semibold text-brand">{formatPercent(preview.value.margemLucro)}</p>
            </div>
          </div>
          <p className="text-caption text-secondary" style={{ fontSize: '0.85rem' }}>
            Dificuldade, fator e margem vêm da padronização (Tipo × Tamanho) e da régua configurada. Ajuste apenas horas, valor/hora e margem extra.
          </p>
        </div>
      </Card>

      {/* Prévia do Preço — ReceiptCard sempre visível */}
      <ReceiptCard className="mb-6" aria-labelledby="preview-label" style={{ padding: 'var(--space-6)' }}>
        <header style={{ borderBottom: '2px solid var(--color-accent)', paddingBottom: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
          <h3 id="preview-label" className="text-title-md font-display text-brand text-center" style={{ margin: 0 }}>RECIBO DE PRECIFICAÇÃO</h3>
          <p className="text-caption text-secondary text-center mt-1">Valores calculados automaticamente</p>
        </header>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div style={{ padding: 'var(--space-3)', background: 'var(--color-accent-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-accent-soft)' }}>
            <p className="text-caption text-secondary mb-1">Materiais</p>
            <p className="text-xl font-semibold text-brand">{currencyRenderer(preview.value.materiais)}</p>
          </div>
          <div style={{ padding: 'var(--space-3)', background: 'var(--color-accent-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-accent-soft)' }}>
            <p className="text-caption text-secondary mb-1">Horas</p>
            <p className="text-xl font-semibold">{preview.value.horas.toFixed(1)}h</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div style={{ padding: 'var(--space-3)', background: 'var(--color-accent-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-accent-soft)' }}>
            <p className="text-caption text-secondary mb-1">Fator</p>
            <p className="text-xl font-semibold">{preview.value.fator.toFixed(2)}</p>
          </div>
          <div style={{ padding: 'var(--space-3)', background: 'var(--color-accent-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-accent-soft)' }}>
            <p className="text-caption text-secondary mb-1">Mão de obra</p>
            <p className="text-xl font-semibold text-success">{currencyRenderer(preview.value.maoDeObra)}</p>
          </div>
        </div>

        <div style={{ padding: 'var(--space-4)', background: 'var(--color-accent-soft)', borderRadius: 'var(--radius-md)', border: '2px solid var(--color-accent)', marginBottom: 'var(--space-4)' }}>
          <p className="text-caption text-secondary mb-1">Subtotal (Materiais + Mão de obra) × Fator</p>
          <p className="text-2xl font-bold text-center text-ink">{currencyRenderer(preview.value.subtotal)}</p>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4">
          <div style={{ padding: 'var(--space-2)', background: 'var(--color-accent-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-accent-soft)', textAlign: 'center', minWidth: 0 }}>
            <p className="text-caption text-secondary mb-1">Lucro</p>
            <p className="text-base font-medium text-brand">{currencyRenderer(preview.value.lucro)}</p>
          </div>
          <div style={{ padding: 'var(--space-2)', background: 'var(--color-accent-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-accent-soft)', textAlign: 'center', minWidth: 0 }}>
            <p className="text-caption text-secondary mb-1">Preço Base</p>
            <p className="text-base font-bold text-ink">{currencyRenderer(preview.value.precoBase)}</p>
          </div>
          <div style={{ padding: 'var(--space-2)', background: 'var(--color-accent-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-accent-soft)', textAlign: 'center', minWidth: 0 }}>
            <p className="text-caption text-secondary mb-1">Preço Sugerido</p>
            <p className="text-base font-bold text-brand text-center">{currencyRenderer(preview.value.precoSugerido)}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-4">
          <div style={{ padding: 'var(--space-2)', background: 'var(--color-accent-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-accent-soft)', textAlign: 'center', minWidth: 0 }}>
            <p className="text-caption text-secondary mb-1">Quantidade</p>
            <p className="text-base font-semibold text-ink">{preview.value.quantidade}</p>
          </div>
          <div style={{ padding: 'var(--space-2)', background: 'var(--color-accent-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-accent-soft)', textAlign: 'center', minWidth: 0 }}>
            <p className="text-caption text-secondary mb-1">Total</p>
            <p className="text-base font-bold text-brand text-center">{currencyRenderer(preview.value.total)}</p>
          </div>
        </div>

        {preview.value.precoMinimo && preview.value.precoMinimo > 0 && (
          <div style={{ padding: 'var(--space-2)', background: 'var(--color-accent-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-accent-soft)', textAlign: 'center', minWidth: 0 }}>
            <p className="text-caption text-secondary mb-1">Piso aplicado</p>
            <p className="text-base font-semibold text-ink">{currencyRenderer(preview.value.precoMinimo)}</p>
          </div>
        )}

        <div style={{ textAlign: 'center' }}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const valor = String(preview.value.precoSugerido);
              navigator.clipboard.writeText(valor)
                .then(() => success('Preço sugerido copiado'))
                .catch(() => {
                  // Fallback: tenta selecionar o texto para copiar manualmente
                  info('Copie o valor acima: ' + valor);
                });
            }}
          >
            Copiar Preço Sugerido
          </Button>
        </div>
      </ReceiptCard>

      <Card className="mb-6" style={{ padding: 'var(--space-4)', textAlign: 'center' }}>
        <div className="flex flex-col gap-3">
          <Button variant="primary" className="btn-full" onClick={savePricing} disabled={step.value !== 3 || saving} style={{ minHeight: '56px' }}>{saving ? 'Salvando…' : 'Salvar no Histórico'}</Button>
          <Button variant="secondary" className="btn-full mt-3" onClick={resetWizard} disabled={step.value !== 3}>Nova Peça</Button>
        </div>
      </Card>
    </div>
  );

  return (
    <div className={`screen ${props.active ? 'active' : ''}`} id="screen-precificar" aria-labelledby="precificar-label">
      {step.value === 1 && renderStep1()}
      {step.value === 2 && renderStep2()}
      {step.value === 3 && renderStep3()}
    </div>
  );
}

