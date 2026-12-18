/* ============================================================
   PRECIFICADOR DA DANIELLE — HISTÓRICO (funções puras)
   Ordenação, filtros e exportação CSV do histórico de preços.
   Não acessa DOM nem IndexedDB — testável com node --test.
   ============================================================ */

/** Faixas de preço sugerido usadas no filtro "Faixa de Preço". */
export const FAIXAS_PRECO = [
  { id: 'ate100', label: 'Até R$ 100', min: 0, max: 100 },
  { id: '100a250', label: 'R$ 100 a R$ 250', min: 100, max: 250 },
  { id: '250a500', label: 'R$ 250 a R$ 500', min: 250, max: 500 },
  { id: 'acima500', label: 'Acima de R$ 500', min: 500, max: Infinity },
];

const CABECALHOS_CSV = [
  'Data',
  'Tipo',
  'Tamanho',
  'Faixa Etária',
  'Qtd',
  'Custo Insumos',
  'Mão de Obra',
  'Fator',
  'Subtotal',
  'Margem Lucro %',
  'Preço Base',
  'Margem Extra %',
  'Preço Sugerido',
  'Total',
];

/** Mês atual no formato YYYY-MM (data local). */
export function mesAtualISO(agora = new Date()) {
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  return `${ano}-${mes}`;
}

/** Ordena o histórico: data mais recente primeiro, depois ID decrescente. */
export function ordenarHistorico(historico = []) {
  const lista = Array.isArray(historico) ? historico : [];
  return [...lista].sort(
    (a, b) =>
      String(b?.data || '').localeCompare(String(a?.data || '')) ||
      String(b?.id || '').localeCompare(String(a?.id || ''))
  );
}

/**
 * Filtra o histórico.
 * @param {Array} historico
 * @param {'todos'|'mes'|'tipo'|'faixa'} filtro
 * @param {{ mesAtual?: string, tipo?: string, faixaId?: string }} opcoes
 *   - mesAtual: YYYY-MM (default mês atual local)
 *   - tipo: nome do Tipo de Roupa (comparação sem diferenciar maiúsculas)
 *   - faixaId: id de FAIXAS_PRECO (min inclusivo, max exclusivo)
 */
export function filtrarHistorico(historico = [], filtro = 'todos', opcoes = {}) {
  const lista = ordenarHistorico(historico);

  switch (filtro) {
    case 'mes': {
      const mes = opcoes.mesAtual || mesAtualISO();
      return lista.filter((h) => String(h?.data || '').startsWith(mes));
    }
    case 'tipo': {
      const tipo = String(opcoes.tipo || '').trim().toLowerCase();
      if (!tipo) return lista;
      return lista.filter((h) => String(h?.tipo || '').trim().toLowerCase() === tipo);
    }
    case 'faixa': {
      const faixa = FAIXAS_PRECO.find((f) => f.id === opcoes.faixaId);
      if (!faixa) return lista;
      return lista.filter((h) => {
        const preco = Number(h?.preco_sugerido ?? h?.total ?? 0);
        return preco >= faixa.min && (faixa.max === Infinity || preco < faixa.max);
      });
    }
    default:
      return lista;
  }
}

/** Tipos de roupa presentes no histórico, únicos e em ordem alfabética pt-BR. */
export function tiposDisponiveis(historico = []) {
  const lista = Array.isArray(historico) ? historico : [];
  const unicos = new Set(
    lista.map((h) => String(h?.tipo || '').trim()).filter(Boolean)
  );
  return [...unicos].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

function moeda(valor) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(valor) || 0);
}

function percentual(valor) {
  return `${((Number(valor) || 0) * 100).toFixed(0)}%`;
}

/**
 * Escapa uma célula CSV (RFC 4180) e neutraliza fórmulas de planilha.
 * Valores iniciados por = + - @ recebem apóstrofo para não virar fórmula.
 */
export function escaparCelulaCSV(valor) {
  const texto = valor == null ? '' : String(valor);
  const seguro = /^[=+\-@\t\r]/.test(texto) ? `'${texto}` : texto;
  if (/[",\n\r]/.test(seguro)) {
    return `"${seguro.replace(/"/g, '""')}"`;
  }
  return seguro;
}

/** Monta um CSV (linhas separadas por CRLF) a partir de cabeçalho e linhas. */
export function gerarCSV(cabecalhos = [], linhas = []) {
  return [cabecalhos, ...(Array.isArray(linhas) ? linhas : [])]
    .map((linha) => (Array.isArray(linha) ? linha : []).map(escaparCelulaCSV).join(','))
    .join('\r\n');
}

/** Converte um item do histórico em uma linha do CSV. */
export function linhaCSVHistorico(h = {}) {
  return [
    h.data,
    h.tipo,
    h.tamanho,
    h.faixa_etaria,
    h.qtd,
    moeda(h.custo_insumos),
    moeda(h.mao_de_obra),
    h.fator,
    moeda(h.subtotal),
    percentual(h.margem_lucro),
    moeda(h.preco_base),
    percentual(h.margem_extra),
    moeda(h.preco_sugerido),
    moeda(h.total),
  ];
}

/** Gera o CSV completo do histórico (com cabeçalho). */
export function gerarCSVHistorico(historico = []) {
  const linhas = ordenarHistorico(historico).map(linhaCSVHistorico);
  return gerarCSV(CABECALHOS_CSV, linhas);
}
