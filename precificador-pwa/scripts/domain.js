/* ============================================================
   PRECIFICADOR DA DANIELLE — REGRAS DE CADASTRO (funções puras)
   Validação e montagem de Compras, Insumos, Tipos, Tamanhos e Padrões.
   Não acessa DOM nem IndexedDB — fácil de testar com node --test.
   ============================================================ */

function texto(valor) {
  return String(valor ?? '').trim();
}

function numero(valor) {
  if (typeof valor === 'number') return Number.isFinite(valor) ? valor : 0;
  const n = parseFloat(String(valor ?? '').trim().replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

/** Data local no formato YYYY-MM-DD (evita deslocamento de fuso). */
export function hojeISO(agora = new Date()) {
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

/** Próximo ID sequencial no padrão PREFIXO-001. */
export function proximoId(itens = [], prefixo = 'ID', largura = 3) {
  const padrao = new RegExp(`^${prefixo}-(\\d+)$`);
  const maior = (Array.isArray(itens) ? itens : []).reduce((max, item) => {
    const match = padrao.exec(String(item?.id || ''));
    return match ? Math.max(max, parseInt(match[1], 10)) : max;
  }, 0);
  return `${prefixo}-${String(maior + 1).padStart(largura, '0')}`;
}

/** Valor unitário de uma compra = valor total / quantidade. */
export function valorUnitarioCompra(compra) {
  const quantidade = numero(compra?.quantidade);
  if (quantidade <= 0) return 0;
  return numero(compra?.valor_total) / quantidade;
}

/** Resolve o ID do insumo a partir de um ID ou nome salvo em uma compra. */
export function resolverInsumoId(valor, insumos = []) {
  const alvo = texto(valor);
  if (!alvo) return '';
  const encontrado = (Array.isArray(insumos) ? insumos : [])
    .find((i) => i.id === alvo || i.nome === alvo);
  return encontrado ? encontrado.id : alvo;
}

/** Nome de exibição do insumo de uma compra (aceita ID ou nome legado). */
export function nomeInsumoCompra(compra, insumos = []) {
  const alvo = compra?.insumo;
  const encontrado = (Array.isArray(insumos) ? insumos : [])
    .find((i) => i.id === alvo || i.nome === alvo);
  return encontrado ? encontrado.nome : texto(alvo) || '-';
}

/**
 * Monta uma compra validada.
 * @returns {{ok: true, compra: Object} | {ok: false, erro: string}}
 */
export function montarCompra(dados = {}, existente = null) {
  const data = texto(dados.data) || hojeISO();
  const insumo = texto(dados.insumo);
  const quantidade = numero(dados.quantidade);
  const valorTotal = numero(dados.valor_total);

  if (!insumo) return { ok: false, erro: 'Selecione o insumo da compra' };
  if (!(quantidade > 0)) return { ok: false, erro: 'Quantidade deve ser maior que zero' };
  if (!(valorTotal > 0)) return { ok: false, erro: 'Valor total deve ser maior que zero' };

  return {
    ok: true,
    compra: {
      ...(existente || {}),
      data,
      insumo,
      quantidade,
      valor_total: valorTotal,
      fornecedor: texto(dados.fornecedor),
      observacao: texto(dados.observacao),
    },
  };
}

export function criarCompra(dados, compras = []) {
  const resultado = montarCompra(dados);
  if (!resultado.ok) return resultado;
  return {
    ok: true,
    compra: { id: proximoId(compras, 'COM'), ...resultado.compra },
  };
}

export function atualizarCompra(existente, dados) {
  if (!existente) return { ok: false, erro: 'Compra não encontrada' };
  return montarCompra(dados, existente);
}

export function montarInsumo(dados = {}, existente = null) {
  const nome = texto(dados.nome);
  if (!nome) return { ok: false, erro: 'Informe o nome do insumo' };
  return {
    ok: true,
    insumo: {
      ...(existente || {}),
      nome,
      categoria: texto(dados.categoria) || 'Geral',
      unidade: texto(dados.unidade) || 'un',
      ativo: dados.ativo === 'N' ? 'N' : 'S',
    },
  };
}

export function criarInsumo(dados, insumos = []) {
  const resultado = montarInsumo(dados);
  if (!resultado.ok) return resultado;
  return {
    ok: true,
    insumo: { id: proximoId(insumos, 'INS'), ...resultado.insumo },
  };
}

export function atualizarInsumo(existente, dados) {
  if (!existente) return { ok: false, erro: 'Insumo não encontrado' };
  return montarInsumo(dados, existente);
}

/** Alterna ativo 'S' ↔ 'N' (desativar sem perder histórico de compras). */
export function alternarAtivo(item) {
  return { ...(item || {}), ativo: item?.ativo === 'N' ? 'S' : 'N' };
}

/**
 * Atualiza um Tipo de Roupa e mantém a Padronizacao coerente
 * (chave "Tipo-Tamanho" e campo tipo) quando o nome é alterado.
 */
export function atualizarTipo(existente, dados = {}, padronizacao = []) {
  if (!existente) return { ok: false, erro: 'Tipo não encontrado' };
  const nome = texto(dados.nome);
  if (!nome) return { ok: false, erro: 'Informe o nome do tipo' };
  const tipo = {
    ...existente,
    nome,
    descricao: texto(dados.descricao),
    ativo: dados.ativo === 'N' ? 'N' : 'S',
  };
  const nomeAntigo = existente.nome;
  const padronizacaoAtualizada = (Array.isArray(padronizacao) ? padronizacao : []).map((p) => {
    if (p.tipo !== nomeAntigo) return p;
    return { ...p, tipo: nome, chave: `${nome}-${p.tamanho}` };
  });
  return { ok: true, tipo, padronizacao: padronizacaoAtualizada };
}

export function atualizarTamanho(existente, dados = {}) {
  if (!existente) return { ok: false, erro: 'Tamanho não encontrado' };
  const faixa = texto(dados.faixa_etaria) || existente.faixa_etaria || 'Adulto';
  const ordemNum = parseInt(dados.ordem, 10);
  const ordem = Number.isFinite(ordemNum) && ordemNum > 0 ? ordemNum : existente.ordem;
  return {
    ok: true,
    tamanho: {
      ...existente,
      faixa_etaria: faixa,
      ordem,
      ativo: dados.ativo === 'N' ? 'N' : 'S',
    },
  };
}

/**
 * Atualiza (ou cria) um padrão da matriz Tipo × Tamanho.
 * @returns {{ok: true, padrao: Object, novo: boolean} | {ok: false, erro: string}}
 */
export function atualizarPadrao(padroes = [], dados = {}) {
  const tipo = texto(dados.tipo);
  const tamanho = texto(dados.tamanho).toUpperCase();
  const horas = numero(dados.horas_estimadas);
  const fator = numero(dados.fator_dificuldade);

  if (!tipo || !tamanho) return { ok: false, erro: 'Informe tipo e tamanho do padrão' };
  if (!(horas > 0)) return { ok: false, erro: 'Horas estimadas devem ser maiores que zero' };
  if (!(fator > 0)) return { ok: false, erro: 'Fator de dificuldade deve ser maior que zero' };

  const chave = `${tipo}-${tamanho}`;
  const lista = Array.isArray(padroes) ? padroes : [];
  const existente = lista.find((p) => p.chave === chave || (p.tipo === tipo && p.tamanho === tamanho));

  if (!existente) {
    return {
      ok: true,
      novo: true,
      padrao: {
        id: proximoId(lista, 'PAD'),
        tipo,
        tamanho,
        horas_estimadas: horas,
        fator_dificuldade: fator,
        observacao: '',
        chave,
      },
    };
  }

  return {
    ok: true,
    novo: false,
    padrao: {
      ...existente,
      tipo,
      tamanho,
      horas_estimadas: horas,
      fator_dificuldade: fator,
      chave,
    },
  };
}
