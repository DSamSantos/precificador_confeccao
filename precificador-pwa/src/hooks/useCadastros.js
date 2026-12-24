import { signal } from '@preact/signals';
import { useStore } from './useStore';
import {
  validateCompra,
  validateInsumo,
  validateTipo,
  validateTamanho,
  validatePadrao,
  calculateValorUnitario,
  groupComprasByInsumo
} from '@lib/domain';

// Module-level signals persist across renders (like the store)
const activeSheet = signal(null);
const formData = signal({});

/**
 * Cadastros Hook — Manages sheet state and form data for 5 sections
 */
export function useCadastros() {
  const { entities, actions } = useStore();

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
      data.valorUnitario = calculateValorUnitario(data.quantidade, data.valorTotal);
    }
    if (data.ordem !== undefined && data.ordem !== '') data.ordem = Number(data.ordem);
    if (data.horas !== undefined && data.horas !== '') data.horas = Number(data.horas);
    if (data.fator !== undefined && data.fator !== '') data.fator = Number(data.fator);

    // Integrar validadores de domínio antes de persistir
    const insumos = entities.insumos.value || [];
    const tipos = entities.tipos.value || [];
    const tamanhos = entities.tamanhos.value || [];
    const padroes = entities.padroes.value || [];

    let validation;
    switch (sectionId) {
      case 'compras':
        validation = validateCompra(data, insumos);
        break;
      case 'insumos':
        validation = validateInsumo(data, insumos, editingId && editingId !== 'new' ? editingId : null);
        break;
      case 'tipos':
        validation = validateTipo(data, tipos, editingId && editingId !== 'new' ? editingId : null);
        break;
      case 'tamanhos':
        validation = validateTamanho(data, tamanhos, editingId && editingId !== 'new' ? editingId : null);
        break;
      case 'padroes':
        validation = validatePadrao(data, padroes, editingId && editingId !== 'new' ? editingId : null);
        break;
      default:
        validation = { valid: true, errors: {} };
    }

    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0];
      throw new Error(firstError || 'Dados inválidos');
    }

    // Gravar insumoNome na compra para exibição na tabela
    if (sectionId === 'compras' && data.insumo) {
      const insumo = insumos.find(i => i.id === data.insumo);
      if (insumo) data.insumoNome = insumo.nome;
    }

    if (editingId && editingId !== 'new') {
      await actions.update(sectionId, editingId, data);
    } else {
      await actions.create(sectionId, data);
    }
    // Keep the section sheet open so the updated list is visible right away
    resetForm();
  };

  const handleDelete = async (sectionId, id) => {
    // Bloquear exclusão de registros referenciados
    if (sectionId === 'insumos') {
      const compras = entities.compras.value || [];
      const comprasDoInsumo = compras.filter(c => c.insumo === id);
      if (comprasDoInsumo.length > 0) {
        throw new Error(`Não é possível excluir: este insumo está vinculado a ${comprasDoInsumo.length} compra(s).`);
      }
      // Também bloquear se usado em padrões? Não, padrões não referenciam insumo.
    }
    if (sectionId === 'tipos' || sectionId === 'tamanhos') {
      const padroes = entities.padroes.value || [];
      const padroesReferenciados = padroes.filter(p => p[sectionId === 'tipos' ? 'tipo' : 'tamanho'] ===
        (entities[sectionId].value || []).find(i => i.id === id)?.nome);
      if (padroesReferenciados.length > 0) {
        const nome = (entities[sectionId].value || []).find(i => i.id === id)?.nome;
        throw new Error(`Não é possível excluir: "${nome}" está vinculado a ${padroesReferenciados.length} padrão(ões).`);
      }
    }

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
