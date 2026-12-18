/* ============================================================
   PRECIFICADOR DA DANIELLE — REGRAS DE PREÇO (funções puras)
   Fonte de verdade: docs/Regras de precificação.md
   ============================================================ */

function num(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/** Soma dos subtotais dos materiais da peça. */
export function custoMateriais(materiais = []) {
  if (!Array.isArray(materiais)) return 0;
  return materiais.reduce((sum, m) => {
    const subtotal = m && m.subtotal != null
      ? num(m.subtotal)
      : num(m && m.quantidade) * num(m && m.valorUnitario);
    return sum + subtotal;
  }, 0);
}

/**
 * Encontra o padrão (horas + fator) pela chave "Tipo-Tamanho".
 * Aceita o tipo como ID (TIP-002) ou nome (Festa).
 */
export function encontrarPadrao(data, tipoIdOuNome, tamanho) {
  if (!data || !tipoIdOuNome || !tamanho) return null;
  const tipos = Array.isArray(data.tipos) ? data.tipos : [];
  const tipo = tipos.find((t) => t.id === tipoIdOuNome || t.nome === tipoIdOuNome);
  const tipoNome = tipo ? tipo.nome : String(tipoIdOuNome);
  const tamanhoNorm = String(tamanho).toUpperCase();
  const chave = `${tipoNome}-${tamanhoNorm}`;
  const padronizacao = Array.isArray(data.padronizacao) ? data.padronizacao : [];
  return padronizacao.find((p) => p.chave === chave) || null;
}

/** Regra da régua de margem para um fator de dificuldade. */
export function regraDaMargem(fator, reguaMargem = []) {
  const fatorNum = num(fator, 1);
  const reguas = Array.isArray(reguaMargem) ? reguaMargem : [];
  const ordenadas = [...reguas].sort((a, b) => num(a.fatorMax) - num(b.fatorMax));
  for (const regra of ordenadas) {
    if (fatorNum <= num(regra.fatorMax)) return regra;
  }
  return ordenadas[ordenadas.length - 1] || { nivel: '', fatorMax: Infinity, margemLucro: 0 };
}

/** Normaliza o nível da régua para a chave usada nos cards de dificuldade. */
export function nivelParaDificuldade(nivel) {
  const texto = String(nivel || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (texto.startsWith('facil')) return 'facil';
  if (texto.startsWith('medio')) return 'medio';
  if (texto.startsWith('alto')) return 'alto';
  return '';
}

/** Margem de lucro (0..1) para um nível de dificuldade escolhido. */
export function margemDoNivel(dificuldade, reguaMargem = [], fallback = 0) {
  const reguas = Array.isArray(reguaMargem) ? reguaMargem : [];
  const regra = reguas.find((r) => nivelParaDificuldade(r.nivel) === dificuldade);
  return regra ? num(regra.margemLucro) : fallback;
}

/**
 * Valor unitário aplicado de um insumo.
 * Regra "maior": maior preço pago; "ultimo": valor da compra mais recente.
 */
export function valorUnitarioAplicado(insumo, compras = [], regra = 'maior') {
  if (!insumo) return 0;
  const lista = (Array.isArray(compras) ? compras : []).filter((c) => {
    if (!c) return false;
    const alvo = c.insumo;
    return alvo === insumo.nome || alvo === insumo.id;
  });
  const validas = lista.filter((c) => num(c.quantidade) > 0);
  if (validas.length === 0) return 0;

  const unitario = (c) => num(c.valor_total) / num(c.quantidade);

  if (regra === 'ultimo') {
    const ordenadas = [...validas].sort((a, b) => String(a.data || '').localeCompare(String(b.data || '')));
    return unitario(ordenadas[ordenadas.length - 1]);
  }
  return Math.max(...validas.map(unitario));
}

/**
 * Cálculo completo do preço de uma peça.
 * Fórmulas: docs/Regras de precificação.md
 */
export function calcularPreco({
  materiais = [],
  horas = 0,
  minhaHora = 0,
  fator = 1,
  margemLucroOverride = null,
  reguaMargem = [],
  margemExtra = 0,
  valorMinPeca = 0,
  quantidade = 1,
} = {}) {
  const ci = custoMateriais(materiais);
  const horasNum = num(horas);
  const fatorNum = num(fator, 1) || 1;
  const mo = horasNum * num(minhaHora);
  const subtotal = (ci + mo) * fatorNum;

  const regra = regraDaMargem(fatorNum, reguaMargem);
  const margemLucro = margemLucroOverride != null
    ? num(margemLucroOverride)
    : num(regra.margemLucro);

  const precoBase = subtotal * (1 + margemLucro);
  const precoSugerido = Math.max(precoBase * (1 + num(margemExtra)), num(valorMinPeca));
  const qtd = Math.max(0, num(quantidade, 1));
  const total = precoSugerido * qtd;

  return {
    custoMateriais: ci,
    horas: horasNum,
    fatorDificuldade: fatorNum,
    maoDeObra: mo,
    subtotal,
    margemLucro,
    nivel: regra.nivel || '',
    precoBase,
    precoSugerido,
    total,
  };
}
