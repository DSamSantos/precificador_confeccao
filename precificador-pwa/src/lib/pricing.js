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
 * @param {string} params.dificuldade - 'facil' | 'medio' | 'alto' (derivada do fator, exibição)
 * @param {number} params.margemExtra - Margem extra em % (ex: 10 = 10%)
 * @param {number} params.quantidade - Quantidade de peças
 * @param {number} params.precoMinimo - Preço mínimo por peça (opcional)
 * @param {Array} params.regraLucro - Régua [{ nível, fatorMax, margemLucro }]; se ausente, usa régua padrão
 * @returns {Object} Preview com todos os valores calculados
 */
export function calculatePreview({
  materials = [],
  horas = 0,
  valorHora = 15,
  fator = 1.0,
  dificuldade,
  margemExtra = 10,
  quantidade = 1,
  precoMinimo = 0,
  regraLucro = null
}) {
  // Custo Insumos (CI) = soma dos subtotais
  const custoInsumos = materials.reduce((sum, m) => sum + (Number(m.subtotal) || 0), 0);

  // Mão de Obra (MO) = horas × valorHora
  const maoDeObra = Number(horas) * Number(valorHora);

  // Subtotal = (CI + MO) × fator
  const subtotal = (custoInsumos + maoDeObra) * Number(fator);

  // Fator efetivo e dificuldade derivada (sem hardcode por dificuldade no cálculo)
  const fatorEfetivo = Number(fator) || 1.0;
  const dificuldadeCalculada = dificuldade || getDificuldadePorFator(fatorEfetivo);

  // Margem Lucro % pela régua configurável (primeira regra com fatorMax >= fator)
  const margemLucro = getMargemLucroPorFator(fatorEfetivo, regraLucro);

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
    fator: fatorEfetivo,
    dificuldade: dificuldadeCalculada,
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
 * Deriva o nível de dificuldade a partir do fator.
 * Régua padrão:
 * - Fácil (fator ≤ 1.0)
 * - Médio (1.0 < fator ≤ 1.5)
 * - Alto (fator > 1.5)
 */
export function getDificuldadePorFator(fator) {
  const f = Number(fator) || 1.0;
  if (f <= 1.0) return 'facil';
  if (f <= 1.5) return 'medio';
  return 'alto';
}

/**
 * Retorna a margem de lucro pela régua configurável a partir do fator.
 * Aplica a primeira regra cujo fatorMax >= fator.
 * @param {number} fator - Fator de dificuldade
 * @param {Array|null} regraLucro - [{ nível, fatorMax, margemLucro }]; null usa régua padrão
 * @returns {number} Margem como fração (ex: 0.30 = 30%). 0 quando não há regra aplicável.
 */
export function getMargemLucroPorFator(fator, regraLucro = null) {
  const f = Number(fator) || 1.0;
  const regras =
    regraLucro && Array.isArray(regraLucro)
      ? regraLucro
      : [
          { nivel: 'Fácil', fatorMax: 1.0, margemLucro: 0.30 },
          { nivel: 'Médio', fatorMax: 1.5, margemLucro: 0.40 },
          { nivel: 'Alto', fatorMax: 99, margemLucro: 0.50 }
        ];

  const regra = regras.find((r) => f <= Number(r.fatorMax));
  return regra ? Number(regra.margemLucro) || 0 : 0;
}

/**
 * Retorna a margem de lucro pela régua de dificuldade (legada, mantida por compatibilidade).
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