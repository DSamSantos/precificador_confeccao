import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  FAIXAS_PRECO,
  mesAtualISO,
  ordenarHistorico,
  filtrarHistorico,
  tiposDisponiveis,
  escaparCelulaCSV,
  gerarCSV,
  gerarCSVHistorico,
} from '../scripts/historico.js';

const HISTORICO = [
  { id: 'PRC-001', data: '2026-09-01', tipo: 'Festa', tamanho: 'M', faixa_etaria: 'Criança', qtd: 1, custo_insumos: 35, mao_de_obra: 75, fator: 1.4, subtotal: 154, margem_lucro: 0.4, preco_base: 215.6, margem_extra: 0.1, preco_sugerido: 237.16, total: 237.16 },
  { id: 'PRC-002', data: '2026-12-17', tipo: 'Ração', tamanho: 'PP', faixa_etaria: 'Bebê', qtd: 1, custo_insumos: 3, mao_de_obra: 22.5, fator: 1, subtotal: 25.5, margem_lucro: 0.3, preco_base: 33.15, margem_extra: 0.1, preco_sugerido: 36.47, total: 36.47 },
  { id: 'PRC-004', data: '2026-12-17', tipo: 'Festa', tamanho: 'M', faixa_etaria: 'Criança', qtd: 1, custo_insumos: 50, mao_de_obra: 75, fator: 1.4, subtotal: 175, margem_lucro: 0.4, preco_base: 245, margem_extra: 0.1, preco_sugerido: 269.5, total: 269.5 },
  { id: 'PRC-003', data: '2026-10-05', tipo: 'Santo', tamanho: 'G', faixa_etaria: 'Adulto', qtd: 1, custo_insumos: 100, mao_de_obra: 150, fator: 2, subtotal: 500, margem_lucro: 0.5, preco_base: 750, margem_extra: 0, preco_sugerido: 750, total: 750 },
];

test('mesAtualISO retorna YYYY-MM local', () => {
  assert.equal(mesAtualISO(new Date(2026, 0, 5)), '2026-01');
  assert.equal(mesAtualISO(new Date(2026, 11, 31)), '2026-12');
});

test('ordenarHistorico ordena por data e ID decrescentes sem mutar a lista', () => {
  const copia = [...HISTORICO];
  const ordenado = ordenarHistorico(HISTORICO);
  assert.deepEqual(ordenado.map((h) => h.id), ['PRC-004', 'PRC-002', 'PRC-003', 'PRC-001']);
  assert.deepEqual(HISTORICO, copia);
  assert.deepEqual(ordenarHistorico(null), []);
});

test('filtrarHistorico "todos" devolve tudo ordenado', () => {
  assert.equal(filtrarHistorico(HISTORICO, 'todos').length, 4);
  assert.equal(filtrarHistorico(HISTORICO).length, 4);
});

test('filtrarHistorico "mes" filtra pelo mês informado', () => {
  assert.deepEqual(
    filtrarHistorico(HISTORICO, 'mes', { mesAtual: '2026-12' }).map((h) => h.id),
    ['PRC-004', 'PRC-002']
  );
  assert.deepEqual(
    filtrarHistorico(HISTORICO, 'mes', { mesAtual: '2026-09' }).map((h) => h.id),
    ['PRC-001']
  );
});

test('filtrarHistorico "tipo" filtra por tipo ignorando caixa', () => {
  assert.deepEqual(
    filtrarHistorico(HISTORICO, 'tipo', { tipo: 'festa' }).map((h) => h.id),
    ['PRC-004', 'PRC-001']
  );
  assert.equal(filtrarHistorico(HISTORICO, 'tipo', { tipo: 'Ração' }).length, 1);
  assert.equal(filtrarHistorico(HISTORICO, 'tipo', { tipo: '' }).length, 4);
});

test('filtrarHistorico "faixa" usa faixas de preço sugerido', () => {
  assert.ok(FAIXAS_PRECO.length >= 4);
  assert.deepEqual(
    filtrarHistorico(HISTORICO, 'faixa', { faixaId: 'ate100' }).map((h) => h.id),
    ['PRC-002']
  );
  assert.deepEqual(
    filtrarHistorico(HISTORICO, 'faixa', { faixaId: '100a250' }).map((h) => h.id),
    ['PRC-001']
  );
  assert.deepEqual(
    filtrarHistorico(HISTORICO, 'faixa', { faixaId: '250a500' }).map((h) => h.id),
    ['PRC-004']
  );
  assert.deepEqual(
    filtrarHistorico(HISTORICO, 'faixa', { faixaId: 'acima500' }).map((h) => h.id),
    ['PRC-003']
  );
  assert.equal(filtrarHistorico(HISTORICO, 'faixa', { faixaId: 'inexistente' }).length, 4);
  // Limite superior é exclusivo: 100 cai em "100a250"
  const limite = [{ id: 'X', data: '2026-12-17', tipo: 'Festa', preco_sugerido: 100, total: 100 }];
  assert.equal(filtrarHistorico(limite, 'faixa', { faixaId: '100a250' }).length, 1);
  assert.equal(filtrarHistorico(limite, 'faixa', { faixaId: 'ate100' }).length, 0);
});

test('tiposDisponiveis lista tipos únicos em ordem pt-BR', () => {
  assert.deepEqual(tiposDisponiveis(HISTORICO), ['Festa', 'Ração', 'Santo']);
  assert.deepEqual(tiposDisponiveis([]), []);
});

test('escaparCelulaCSV escapa aspas, vírgulas, quebras e fórmulas', () => {
  assert.equal(escaparCelulaCSV('Festa'), 'Festa');
  assert.equal(escaparCelulaCSV(null), '');
  assert.equal(escaparCelulaCSV(12.5), '12.5');
  assert.equal(escaparCelulaCSV('Festa, especial'), '"Festa, especial"');
  assert.equal(escaparCelulaCSV('Ração "especial"'), '"Ração ""especial"""');
  assert.equal(escaparCelulaCSV('linha1\nlinha2'), '"linha1\nlinha2"');
  assert.equal(escaparCelulaCSV('=SOMA(A1:A2)'), "'=SOMA(A1:A2)");
  assert.equal(escaparCelulaCSV('+1'), "'+1");
  assert.equal(escaparCelulaCSV('-1'), "'-1");
  assert.equal(escaparCelulaCSV('@cmd'), "'@cmd");
});

test('gerarCSV monta linhas com CRLF', () => {
  const csv = gerarCSV(['A', 'B'], [[1, 'x,y'], [2, 'z']]);
  assert.equal(csv, 'A,B\r\n1,"x,y"\r\n2,z');
});

test('gerarCSVHistorico inclui cabeçalho, todas as linhas e formata valores', () => {
  const csv = gerarCSVHistorico(HISTORICO);
  const linhas = csv.split('\r\n');
  assert.equal(linhas.length, 5);
  assert.equal(
    linhas[0],
    'Data,Tipo,Tamanho,Faixa Etária,Qtd,Custo Insumos,Mão de Obra,Fator,Subtotal,Margem Lucro %,Preço Base,Margem Extra %,Preço Sugerido,Total'
  );
  // Ordenado: PRC-004 primeiro
  assert.ok(linhas[1].startsWith('2026-12-17,Festa,M,Criança,1,'));
  assert.ok(linhas[1].includes('40%'));
  assert.ok(linhas[1].includes('10%'));
  assert.ok(linhas[1].replace(/\u00a0/g, ' ').includes('R$ 269,50'));
  assert.ok(linhas[4].startsWith('2026-09-01,Festa,M,Criança,1,'));
});

test('gerarCSVHistorico escapa campos com vírgula', () => {
  const csv = gerarCSVHistorico([
    { id: 'X', data: '2026-12-17', tipo: 'Festa, especial', tamanho: 'M', qtd: 1, preco_sugerido: 10, total: 10 },
  ]);
  assert.ok(csv.includes('"Festa, especial"'));
});
