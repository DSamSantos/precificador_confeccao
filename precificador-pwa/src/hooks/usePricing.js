import { useSignal, useComputed } from '@preact/signals';
import { useEffect } from 'preact/hooks';
import { useStore } from './useStore';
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
  const formData = useSignal(createInitialFormData());
  const step = useSignal(1);

  // Live preview computed from formData
  const preview = useComputed(() => {
    const fd = formData.value;
    const padrao = getPadrao(fd.tipo, fd.tamanho);
    const horas = padrao?.horas || fd.horas;
    const fator = padrao?.fator || 1.0;
    const dificuldade = fd.dificuldade || padrao?.dificuldade || 'medio';

    return calculatePreview({
      materials: fd.materials,
      horas: fd.horas,
      valorHora: fd.valorHora,
      fator,
      dificuldade,
      margemExtra: fd.margemExtra,
      quantidade: fd.quantidade
    });
  });

  // Unwrapped formData for easy template access
  const formDataValues = useComputed(() => formData.value);
  const stepValue = useComputed(() => step.value);
  const previewValue = useComputed(() => preview.value);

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
    const record = {
      tipo: fd.tipo,
      tamanho: fd.tamanho,
      quantidade: fd.quantidade,
      horas: fd.horas,
      valorHora: fd.valorHora,
      fator: preview.value.fator,
      dificuldade: fd.dificuldade,
      margemExtra: fd.margemExtra,
      materiais: fd.materials.map(m => ({ insumo: m.insumo, insumoId: m.insumoId, quantidade: m.quantidade, unidade: m.unidade, valorUnitario: m.valorUnitario, subtotal: m.subtotal })),
      precoBase: preview.value.precoBase,
      precoSugerido: preview.value.precoSugerido,
      total: preview.value.total,
      data: Date.now()
    };

    await actions.create('precificacoes', record);
    resetWizard();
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
    // Unwrapped values for direct template use
    formData: formDataValues,
    step: stepValue,
    preview: previewValue,
    updatePricing,
    goToStep,
    addMaterial,
    removeMaterial,
    updateMaterial,
    savePricing,
    resetWizard
  };
}