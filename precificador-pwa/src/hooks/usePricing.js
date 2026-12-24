import { useSignal, useComputed } from '@preact/signals';
import { useEffect } from 'preact/hooks';
import { useStore } from './useStore';
import { useToast } from './useToast';
import { calculatePreview } from '@lib/pricing';
import { getPadrao } from '@lib/domain';

/**
 * Wizard Pricing Hook — Reactive form state + live preview
 */
function createInitialFormData() {
  return {
    tipo: '',
    tamanho: '',
    quantidade: 1,
    horas: 5,
    valorHora: 15,
    dificuldade: 'medio',
    margemExtra: 10,
    materials: []
  };
}

export function usePricing() {
  const { entities, actions } = useStore();
  const { success, error } = useToast();
  const formData = useSignal(createInitialFormData());
  const step = useSignal(1);
  const saving = useSignal(false);

  // Live preview computed from formData + config
  const preview = useComputed(() => {
    const fd = formData.value;
    const padroes = entities.padroes.value || [];
    const padrao = getPadrao(padroes, fd.tipo, fd.tamanho);
    const horas = padrao?.horas ?? fd.horas;
    const fator = padrao?.fator ?? 1.0;
    const dificuldade = padrao?.dificuldade ?? fd.dificuldade ?? 'medio';

    const config = entities.config.value || [];
    const configObject = {};
    for (const c of config) configObject[c.key] = c.value;

    return calculatePreview({
      materials: fd.materials,
      horas,
      valorHora: fd.valorHora,
      fator,
      dificuldade,
      margemExtra: fd.margemExtra,
      quantidade: fd.quantidade,
      precoMinimo: Number(configObject.precoMinimoPeca) || 0,
      regraLucro: configObject.regraLucro
        ? (() => {
            try { return JSON.parse(configObject.regraLucro); } catch { return null; }
          })()
        : null
    });
  });

  // Unwrapped values for direct template use
  const formDataValues = useComputed(() => formData.value);
  const stepValue = useComputed(() => step.value);
  const previewValue = useComputed(() => preview.value);
  const savingValue = useComputed(() => saving.value);

  // Actions
  const updatePricing = (partial) => {
    formData.value = { ...formData.value, ...partial };
  };

  const goToStep = (newStep) => {
    if (newStep >= 1 && newStep <= 3) step.value = newStep;
  };

  const calcSubtotal = (material) => {
    const subtotal = Number(material.quantidade || 0) * Number(material.valorUnitario || 0);
    return Math.round(subtotal * 100) / 100;
  };

  const addMaterial = (material = {}) => {
    const id = `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newMat = { insumo: '', insumoId: '', quantidade: 1, unidade: 'm', valorUnitario: 0, ...material };
    newMat.quantidade = Number(newMat.quantidade) || 0;
    newMat.valorUnitario = Number(newMat.valorUnitario) || 0;
    newMat.subtotal = calcSubtotal(newMat);
    formData.value = { ...formData.value, materials: [...formData.value.materials, { ...newMat, id }] };
    return id;
  };

  const removeMaterial = (id) => {
    formData.value = { ...formData.value, materials: formData.value.materials.filter(m => m.id !== id) };
  };

  const updateMaterial = (id, patch = {}) => {
    const materials = formData.value.materials.map(m => {
      if (m.id !== id) return m;
      const next = { ...m, ...patch };
      next.quantidade = Number(next.quantidade) || 0;
      next.valorUnitario = Number(next.valorUnitario) || 0;
      next.subtotal = calcSubtotal(next);
      return next;
    });
    formData.value = { ...formData.value, materials };
  };

  const savePricing = async () => {
    const fd = formData.value;

    // Validação completa antes de salvar
    if (!fd.tipo) {
      error('Informe o Tipo de Roupa');
      return;
    }
    if (!fd.tamanho) {
      error('Informe o Tamanho');
      return;
    }
    if (!fd.materials || fd.materials.length === 0) {
      error('Adicione pelo menos um material à peça');
      return;
    }
    for (const m of fd.materials) {
      if (!m.insumoId) {
        error('Todos os materiais precisam de um insumo selecionado');
        return;
      }
    }

    if (saving.value) return; // guarda contra duplo envio
    saving.value = true;

    try {
      const previewData = preview.value;
      const record = {
        tipo: fd.tipo,
        tamanho: fd.tamanho,
        quantidade: fd.quantidade,
        horas: previewData.horas,
        valorHora: fd.valorHora,
        fator: previewData.fator,
        dificuldade: previewData.dificuldade,
        margemExtra: fd.margemExtra,
        margemLucro: previewData.margemLucro,
        precoMinimo: previewData.precoMinimo !== undefined ? previewData.precoMinimo : 0,
        materiais: fd.materials.map(m => ({
          insumo: m.insumo,
          insumoId: m.insumoId,
          quantidade: m.quantidade,
          unidade: m.unidade,
          valorUnitario: m.valorUnitario,
          subtotal: m.subtotal
        })),
        precoBase: previewData.precoBase,
        precoSugerido: previewData.precoSugerido,
        total: previewData.total,
        data: Date.now()
      };

      await actions.create('precificacoes', record);
      success('Peça salva no histórico com sucesso');
      resetWizard();
    } catch (e) {
      console.error('[Pricing] Erro ao salvar:', e);
      error('Não foi salvar a peça. Tente novamente.');
    } finally {
      saving.value = false;
    }
  };

  const resetWizard = () => {
    formData.value = createInitialFormData();
    step.value = 1;
  };

  return {
    // Raw signals for advanced usage
    formDataSignal: formData,
    stepSignal: step,
    previewSignal: preview,
    savingSignal: saving,
    // Unwrapped values for direct template use
    formData: formDataValues,
    step: stepValue,
    preview: previewValue,
    saving: savingValue,
    updatePricing,
    goToStep,
    addMaterial,
    removeMaterial,
    updateMaterial,
    savePricing,
    resetWizard
  };
}
