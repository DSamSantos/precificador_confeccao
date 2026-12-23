/**
 * Regras puras de cadastros — CRUD, validações, padronizações
 * Sem side effects, testáveis isoladamente
 */

/**
 * Busca padrão (horas, fator, dificuldade) por Tipo × Tamanho
 */
export function getPadrao(padroes, tipo, tamanho) {
  if (!tipo || !tamanho) return null;
  return padroes.find(p =>
    p.tipo === tipo &&
    p.tamanho === tamanho &&
    p.ativo !== false
  ) || null;
}

/**
 * Valida dados de compra
 */
export function validateCompra(data, insumos) {
  const errors = {};

  if (!data.data) errors.data = 'Data é obrigatória';
  if (!data.insumo) errors.insumo = 'Insumo é obrigatório';
  if (!data.quantidade || data.quantidade <= 0) errors.quantidade = 'Quantidade deve ser maior que zero';
  if (!data.valorTotal || data.valorTotal <= 0) errors.valorTotal = 'Valor total deve ser maior que zero';

  // Validar se insumo existe e está ativo
  if (data.insumo) {
    const insumo = insumos.find(i => i.id === data.insumo);
    if (!insumo) errors.insumo = 'Insumo não encontrado';
    else if (insumo.ativo === false) errors.insumo = 'Insumo está inativo';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Valida dados de insumo
 */
export function validateInsumo(data, existingInsumos = [], editingId = null) {
  const errors = {};

  if (!data.nome?.trim()) errors.nome = 'Nome é obrigatório';
  else if (data.nome.length > 100) errors.nome = 'Nome muito longo (máx 100 caracteres)';

  // Verificar duplicata (case-insensitive)
  const duplicate = existingInsumos.find(i =>
    i.id !== editingId &&
    i.nome.toLowerCase() === data.nome.toLowerCase()
  );
  if (duplicate) errors.nome = 'Já existe um insumo com este nome';

  if (!data.categoria) errors.categoria = 'Categoria é obrigatória';
  if (!data.unidade) errors.unidade = 'Unidade é obrigatória';

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Valida dados de tipo de roupa
 */
export function validateTipo(data, existingTipos = [], editingId = null) {
  const errors = {};

  if (!data.nome?.trim()) errors.nome = 'Nome é obrigatório';
  else if (data.nome.length > 50) errors.nome = 'Nome muito longo (máx 50 caracteres)';

  const duplicate = existingTipos.find(t =>
    t.id !== editingId &&
    t.nome.toLowerCase() === data.nome.toLowerCase()
  );
  if (duplicate) errors.nome = 'Já existe um tipo com este nome';

  if (data.ordem !== undefined && (data.ordem < 1 || data.ordem > 99)) {
    errors.ordem = 'Ordem deve ser entre 1 e 99';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Valida dados de tamanho
 */
export function validateTamanho(data, existingTamanhos = [], editingId = null) {
  const errors = {};

  if (!data.nome?.trim()) errors.nome = 'Nome é obrigatório';
  if (!data.faixaEtaria) errors.faixaEtaria = 'Faixa etária é obrigatória';

  const duplicate = existingTamanhos.find(t =>
    t.id !== editingId &&
    t.nome.toLowerCase() === data.nome.toLowerCase()
  );
  if (duplicate) errors.nome = 'Já existe um tamanho com este nome';

  if (data.ordem !== undefined && (data.ordem < 1 || data.ordem > 99)) {
    errors.ordem = 'Ordem deve ser entre 1 e 99';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Valida dados de padrão (Tipo × Tamanho)
 */
export function validatePadrao(data, existingPadroes = [], editingId = null) {
  const errors = {};

  if (!data.tipo) errors.tipo = 'Tipo é obrigatório';
  if (!data.tamanho) errors.tamanho = 'Tamanho é obrigatório';
  if (!data.horas || data.horas < 0.5) errors.horas = 'Horas deve ser ≥ 0.5';
  if (!data.fator || data.fator < 0.1) errors.fator = 'Fator deve ser ≥ 0.1';
  if (!data.dificuldade) errors.dificuldade = 'Dificuldade é obrigatória';

  // Verificar duplicata Tipo × Tamanho
  const duplicate = existingPadroes.find(p =>
    p.id !== editingId &&
    p.tipo === data.tipo &&
    p.tamanho === data.tamanho
  );
  if (duplicate) errors.tipo = 'Já existe um padrão para este Tipo × Tamanho';

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Calcula valor unitário de uma compra
 */
export function calculateValorUnitario(quantidade, valorTotal) {
  if (!quantidade || quantidade <= 0) return 0;
  return Number(valorTotal) / Number(quantidade);
}

/**
 * Ordena tamanhos por ordem
 */
export function sortTamanhos(tamanhos) {
  return [...tamanhos].sort((a, b) => (a.ordem || 99) - (b.ordem || 99));
}

/**
 * Ordena tipos por ordem
 */
export function sortTipos(tipos) {
  return [...tipos].sort((a, b) => (a.ordem || 99) - (b.ordem || 99));
}

/**
 * Filtra insumos ativos
 */
export function getInsumosAtivos(insumos) {
  return insumos.filter(i => i.ativo !== false);
}

/**
 * Agrupa compras por insumo
 */
export function groupComprasByInsumo(compras) {
  const groups = {};
  for (const c of compras) {
    if (!groups[c.insumo]) groups[c.insumo] = [];
    groups[c.insumo].push(c);
  }
  return groups;
}