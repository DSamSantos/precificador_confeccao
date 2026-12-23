/**
 * Regras puras de precificação — Sem side effects, testáveis isoladamente
 * Portadas do Precificador.xlsx para JavaScript
 */

import { formatCurrency } from './formatters.js';

export { formatCurrency };

/**
 * Calcula a prévia do preço baseado nos inputs
 * @param {Object} params
 * @param {Array} params.materials - [{ quantidade, valorUnitario, subtotal }]
 * @param {number} params.horas - Horas estimadas
 * @param {number} params.valorHora - Valor da hora de mão de obra
 * @param {number} params.fator - Fator de dificuldade (da padronização)
 * @param {string} params.dificuldade - 'facil' | 'medio' | 'alto'
 * @param {number} params.margemExtra - Margem extra em % (ex: 10 = 10%)
 * @param {number} params.quantidade - Quantidade de peças
 * @param {number} params.precoMinimo - Preço mínimo por peça (opcional)
 * @returns {Object} Preview com todos os valores calculados
 */
export function calculatePreview({
  materials = [],
  horas = 0,
  valorHora = 15,
  fator = 1.0,
  dificuldade = 'medio',
  margemExtra = 10,
  quantidade = 1,
  precoMinimo = 0
}) {
  // Custo Insumos (CI) = soma dos subtotais
  const custoInsumos = materials.reduce((sum, m) => sum + (Number(m.subtotal) || 0), 0);

  // Mão de Obra (MO) = horas × valorHora
  const maoDeObra = Number(horas) * Number(valorHora);

  // Subtotal = (CI + MO) × fator
  const subtotal = (custoInsumos + maoDeObra) * Number(fator);

  // Margem Lucro % pela régua
  const margemLucro = getMargemLucro(dificuldade);

  // Preço Base = Subtotal × (1 + margemLucro)
  const precoBase = subtotal * (1 + margemLucro);

  // Preço Sugerido = MAX(PB × (1 + margemExtra), precoMinimo)
  const precoSugerido = Math.max(
    precoBase * (1 + Number(margemExtra) / 100),
    Number(precoMinimo) || 0
  );

  // Total = PS × quantidade
  const total = precoSugerido * Number(quantidade);

  // Lucro = Preço Base - Subtotal
  const lucro = precoBase - subtotal;

  return {
    materiais: custoInsumos,
    horas: Number(horas),
    fator: Number(fator),
    maoDeObra,
    subtotal,
    margemLucro,
    lucro,
    precoBase,
    precoSugerido,
    total,
    quantidade: Number(quantidade)
  };
}

/**
 * Retorna a margem de lucro pela régua de dificuldade
 * Régua padrão:
 * - Fácil (fator ≤ 1.0): 30%
 * - Médio (fator ≤ 1.5): 40%
 * - Alto (fator > 1.5): 50%
 */
export function getMargemLucro(dificuldade) {
  const regras = {
    facil: 0.30,
    medio: 0.40,
    alto: 0.50
  };
  return regras[dificuldade] || regras.medio;
}

/**
 * Calcula o valor unitário aplicado para um insumo
 * Regra: 'maior' = maior preço pago; 'ultimo' = último preço pago
 */
export function getValorUnitarioAplicado(compras, insumoId, regra = 'maior') {
  const comprasInsumo = compras
    .filter(c => String(c.insumo) === String(insumoId))
    .sort((a, b) => (b.data || 0) - (a.data || 0)); // Mais recente primeiro

  if (!comprasInsumo.length) return 0;

  if (regra === 'maior') {
    return Math.max(...comprasInsumo.map(c => c.valorUnitario || 0));
  }
  // 'ultimo'
  return comprasInsumo[0].valorUnitario || 0;
}

/**
 * Formata número com separador decimal brasileiro
 */
export function formatNumber(value, decimals = 2) {
  return Number(value).toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}