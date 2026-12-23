import { signal } from '@preact/signals';
import { useStore } from './useStore';

// Module-level signals persist across renders (like the store)
const activeSheet = signal(null);
const formData = signal({});

/**
 * Cadastros Hook — Manages sheet state and form data for 5 sections
 */
export function useCadastros() {
  const { actions } = useStore();

  // Open a sheet
  const openSheet = (sectionId) => {
    activeSheet.value = sectionId;
    resetForm();
  };

  const closeSheet = () => {
    activeSheet.value = null;
    resetForm();
  };

  const resetForm = () => {
    formData.value = {};
  };

  const updateCadastroField = (key, value) => {
    formData.value = { ...formData.value, [key]: value };
  };

  const setFormData = (data) => {
    formData.value = { ...data };
  };

  const handleSubmit = async (sectionId, editingId = null) => {
    const data = { ...formData.value };

    // Normalize numeric fields that may arrive as strings from form inputs
    if (data.quantidade !== undefined && data.quantidade !== '') data.quantidade = Number(data.quantidade);
    if (data.valorTotal !== undefined && data.valorTotal !== '') data.valorTotal = Number(data.valorTotal);
    if (sectionId === 'compras' && data.quantidade && data.valorTotal) {
      data.valorUnitario = data.valorTotal / data.quantidade;
    }
    if (data.ordem !== undefined && data.ordem !== '') data.ordem = Number(data.ordem);
    if (data.horas !== undefined && data.horas !== '') data.horas = Number(data.horas);
    if (data.fator !== undefined && data.fator !== '') data.fator = Number(data.fator);

    if (editingId && editingId !== 'new') {
      await actions.update(sectionId, editingId, data);
    } else {
      await actions.create(sectionId, data);
    }
    // Keep the section sheet open so the updated list is visible right away
    resetForm();
  };

  const handleDelete = async (sectionId, id) => {
    await actions.delete(sectionId, id);
  };

  return {
    activeSheet,
    formData,
    openSheet,
    closeSheet,
    resetForm,
    updateCadastroField,
    setFormData,
    handleSubmit,
    handleDelete
  };
}