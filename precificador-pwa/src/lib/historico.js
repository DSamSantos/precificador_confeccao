/**
 * Regras puras de histórico — Filtros, ordenação, exportação CSV
 * Sem side effects, testáveis isoladamente
 */

/**
 * Filtra precificações por critério
 */
export function filterPrecificacoes(precificacoes, { filtro = 'todos', detalhe = {} } = {}) {
  let result = [...precificacoes];
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  switch (filtro) {
    case 'mes':
      result = result.filter(p => (p.data || 0) >= startOfMonth);
      break;
    case 'tipo':
      if (detalhe.tipo) {
        result = result.filter(p => p.tipo === detalhe.tipo);
      }
      break;
    case 'faixa':
      if (detalhe.faixa) {
        const [min, max] = detalhe.faixa.split('-').map(Number);
        result = result.filter(p => {
          const preco = p.precoSugerido || 0;
          return preco >= (min || 0) && (!max || preco <= max);
        });
      }
      break;
  }

  return result;
}

/**
 * Ordena precificações (mais recente primeiro por padrão)
 */
export function sortPrecificacoes(precificacoes, { campo = 'data', direcao = 'desc' } = {}) {
  return [...precificacoes].sort((a, b) => {
    const valA = a[campo] || 0;
    const valB = b[campo] || 0;
    const diff = valA - valB;
    return direcao === 'desc' ? -diff : diff;
  });
}

/**
 * Gera CSV no formato RFC 4180
 * Escapa campos com vírgulas, aspas ou quebras de linha
 */
export function generateCSV(precificacoes) {
  const headers = [
    'Data',
    'Tipo',
    'Tamanho',
    'Quantidade',
    'Preço Base',
    'Preço Sugerido',
    'Total'
  ];

  const escapeField = (value) => {
    const str = String(value ?? '');
    // Se contém vírgula, aspas ou quebra de linha, envolve em aspas e escapa aspas internas
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = precificacoes.map(p => [
    escapeField(formatDate(p.data)),
    escapeField(p.tipo || ''),
    escapeField(p.tamanho || ''),
    escapeField(p.quantidade || 0),
    escapeField(formatCurrency(p.precoBase)),
    escapeField(formatCurrency(p.precoSugerido)),
    escapeField(formatCurrency(p.total))
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

/**
 * Formata data para DD/MM/AAAA
 */
export function formatDate(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/**
 * Formata moeda para BRL
 */
export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value) || 0);
}

/**
 * Agrupa precificações por período
 */
export function groupByPeriod(precificacoes, period = 'month') {
  const groups = {};
  for (const p of precificacoes) {
    const date = new Date(p.data || 0);
    let key;
    if (period === 'month') {
      key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    } else if (period === 'year') {
      key = String(date.getFullYear());
    } else {
      key = date.toISOString().split('T')[0];
    }
    if (!groups[key]) groups[key] = [];
    groups[key].push(p);
  }
  return groups;
}

/**
 * Calcula estatísticas do histórico
 */
export function calculateStats(precificacoes) {
  if (!precificacoes.length) return { total: 0, count: 0, avgPrice: 0, totalQuantity: 0 };

  const total = precificacoes.reduce((sum, p) => sum + (p.total || 0), 0);
  const count = precificacoes.length;
  const totalQuantity = precificacoes.reduce((sum, p) => sum + (p.quantidade || 0), 0);
  const avgPrice = total / count;

  return { total, count, avgPrice, totalQuantity };
}

/**
 * Obtém faixas de preço disponíveis para filtro
 */
export function getPriceRanges(precificacoes) {
  const prices = precificacoes.map(p => p.precoSugerido || 0).filter(p => p > 0);
  if (!prices.length) return [];

  const max = Math.max(...prices);
  const ranges = [
    { label: 'Até R$ 50', min: 0, max: 50 },
    { label: 'R$ 50 - 100', min: 50, max: 100 },
    { label: 'R$ 100 - 200', min: 100, max: 200 },
    { label: 'R$ 200 - 500', min: 200, max: 500 },
    { label: 'Acima de R$ 500', min: 500, max: null }
  ];

  return ranges.map(r => ({
    ...r,
    count: prices.filter(p => p >= r.min && (r.max === null || p <= r.max)).length
  })).filter(r => r.count > 0);
}