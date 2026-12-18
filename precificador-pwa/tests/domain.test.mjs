import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  hojeISO,
  proximoId,
  valorUnitarioCompra,
  resolverInsumoId,
  nomeInsumoCompra,
  criarCompra,
  atualizarCompra,
  criarInsumo,
  atualizarInsumo,
  alternarAtivo,
  atualizarTipo,
  atualizarTamanho,
  atualizarPadrao,
} from '../scripts/domain.js';

const INSUMOS = [
  { id: 'INS-001', nome: 'Tecido Voal 100% algodão', categoria: 'Tecido', unidade: 'm', ativo: 'S' },
  { id: 'INS-002', nome: 'Linha de Costura', categoria: 'Linha', unidade: 'un', ativo: 'S' },
];

test('hojeISO usa data local em YYYY-MM-DD', () => {
  assert.equal(hojeISO(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(hojeISO(new Date(2026, 11, 31)), '2026-12-31');
});

test('proximoId incrementa o maior sufixo numérico', () => {
  const compras = [{ id: 'COM-001' }, { id: 'COM-007' }, { id: 'OUTRO-999' }];
  assert.equal(proximoId(compras, 'COM'), 'COM-008');
  assert.equal(proximoId([], 'INS'), 'INS-001');
});

test('valorUnitarioCompra divide total pela quantidade', () => {
  assert.equal(valorUnitarioCompra({ quantidade: 10, valor_total: 120 }), 12);
  assert.equal(valorUnitarioCompra({ quantidade: 0, valor_total: 120 }), 0);
  assert.equal(valorUnitarioCompra({ quantidade: 4, valor_total: '30,00' }), 7.5);
});

test('resolverInsumoId e nomeInsumoCompra aceitam ID ou nome legado', () => {
  assert.equal(resolverInsumoId('INS-001', INSUMOS), 'INS-001');
  assert.equal(resolverInsumoId('Linha de Costura', INSUMOS), 'INS-002');
  assert.equal(nomeInsumoCompra({ insumo: 'INS-001' }, INSUMOS), 'Tecido Voal 100% algodão');
  assert.equal(nomeInsumoCompra({ insumo: 'Linha de Costura' }, INSUMOS), 'Linha de Costura');
  assert.equal(nomeInsumoCompra({ insumo: 'INS-999' }, INSUMOS), 'INS-999');
});

test('criarCompra valida campos e gera ID sequencial', () => {
  const invalida = criarCompra({ insumo: '', quantidade: 1, valor_total: 10 }, []);
  assert.equal(invalida.ok, false);

  const semQtd = criarCompra({ insumo: 'INS-001', quantidade: 0, valor_total: 10 }, []);
  assert.equal(semQtd.ok, false);

  const semTotal = criarCompra({ insumo: 'INS-001', quantidade: 1, valor_total: 0 }, []);
  assert.equal(semTotal.ok, false);

  const valida = criarCompra(
    { data: '2026-12-17', insumo: 'INS-001', quantidade: 2, valor_total: 30, fornecedor: ' Loja A ' },
    [{ id: 'COM-003' }]
  );
  assert.equal(valida.ok, true);
  assert.equal(valida.compra.id, 'COM-004');
  assert.equal(valida.compra.fornecedor, 'Loja A');
  assert.equal(valida.compra.valor_total, 30);
  assert.equal(valida.compra.quantidade, 2);
});

test('criarCompra usa a data de hoje quando a data não é informada', () => {
  const r = criarCompra({ insumo: 'INS-001', quantidade: 1, valor_total: 10 }, []);
  assert.equal(r.ok, true);
  assert.equal(r.compra.data, hojeISO());
});

test('atualizarCompra preserva ID e substitui campos', () => {
  const existente = { id: 'COM-002', data: '2026-09-01', insumo: 'INS-001', quantidade: 10, valor_total: 120, fornecedor: 'A' };
  const r = atualizarCompra(existente, { data: '2026-10-01', insumo: 'INS-002', quantidade: 5, valor_total: 50, fornecedor: 'B' });
  assert.equal(r.ok, true);
  assert.equal(r.compra.id, 'COM-002');
  assert.equal(r.compra.insumo, 'INS-002');
  assert.equal(r.compra.valor_total, 50);
  assert.equal(atualizarCompra(null, {}).ok, false);
});

test('insumos: criar, atualizar e alternar ativo', () => {
  const criado = criarInsumo({ nome: ' Renda ', categoria: 'Aviamento', unidade: 'm' }, INSUMOS);
  assert.equal(criado.ok, true);
  assert.equal(criado.insumo.id, 'INS-003');
  assert.equal(criado.insumo.nome, 'Renda');
  assert.equal(criado.insumo.ativo, 'S');
  assert.equal(criarInsumo({ nome: '' }, INSUMOS).ok, false);

  const atualizado = atualizarInsumo(INSUMOS[0], { nome: 'Voal', categoria: 'Tecido', unidade: 'm', ativo: 'S' });
  assert.equal(atualizado.ok, true);
  assert.equal(atualizado.insumo.id, 'INS-001');
  assert.equal(atualizado.insumo.nome, 'Voal');

  assert.equal(alternarAtivo(INSUMOS[0]).ativo, 'N');
  assert.equal(alternarAtivo({ ...INSUMOS[0], ativo: 'N' }).ativo, 'S');
});

test('atualizarTipo renomeia a chave da padronização correspondente', () => {
  const padronizacao = [
    { id: 'PAD-008', tipo: 'Festa', tamanho: 'M', horas_estimadas: 5, fator_dificuldade: 1.4, chave: 'Festa-M' },
    { id: 'PAD-013', tipo: 'Santo', tamanho: 'M', horas_estimadas: 8, fator_dificuldade: 1.9, chave: 'Santo-M' },
  ];
  const r = atualizarTipo({ id: 'TIP-002', nome: 'Festa', descricao: 'x', ativo: 'S' }, { nome: 'Gala', descricao: 'Festa grande' }, padronizacao);
  assert.equal(r.ok, true);
  assert.equal(r.tipo.nome, 'Gala');
  assert.equal(r.padronizacao[0].tipo, 'Gala');
  assert.equal(r.padronizacao[0].chave, 'Gala-M');
  assert.equal(r.padronizacao[1].chave, 'Santo-M');
  assert.equal(atualizarTipo(null, {}).ok, false);
});

test('atualizarTamanho mantém faixa etária, ordem e ativo', () => {
  const base = { id: 'TAM-003', tamanho: 'M', faixa_etaria: 'Criança', ordem: 3 };
  const r = atualizarTamanho(base, { faixa_etaria: 'Adulto', ordem: '4', ativo: 'S' });
  assert.equal(r.ok, true);
  assert.equal(r.tamanho.faixa_etaria, 'Adulto');
  assert.equal(r.tamanho.ordem, 4);
  assert.equal(r.tamanho.ativo, 'S');
});

test('atualizarPadrao cria quando não existe e atualiza quando existe', () => {
  const padroes = [
    { id: 'PAD-008', tipo: 'Festa', tamanho: 'M', horas_estimadas: 5, fator_dificuldade: 1.4, chave: 'Festa-M' },
  ];
  const atualizado = atualizarPadrao(padroes, { tipo: 'Festa', tamanho: 'm', horas_estimadas: 6, fator_dificuldade: 1.6 });
  assert.equal(atualizado.ok, true);
  assert.equal(atualizado.novo, false);
  assert.equal(atualizado.padrao.id, 'PAD-008');
  assert.equal(atualizado.padrao.horas_estimadas, 6);
  assert.equal(atualizado.padrao.chave, 'Festa-M');

  const novo = atualizarPadrao(padroes, { tipo: 'Ração', tamanho: 'PP', horas_estimadas: 1.5, fator_dificuldade: 1 });
  assert.equal(novo.ok, true);
  assert.equal(novo.novo, true);
  assert.equal(novo.padrao.id, 'PAD-009');
  assert.equal(novo.padrao.chave, 'Ração-PP');

  assert.equal(atualizarPadrao(padroes, { tipo: 'Festa', tamanho: 'M', horas_estimadas: 0, fator_dificuldade: 1 }).ok, false);
  assert.equal(atualizarPadrao(padroes, { tipo: 'Festa', tamanho: 'M', horas_estimadas: 5, fator_dificuldade: 0 }).ok, false);
});
