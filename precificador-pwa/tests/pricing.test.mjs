import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  custoMateriais,
  encontrarPadrao,
  valorUnitarioAplicado,
  regraDaMargem,
  calcularPreco,
  nivelParaDificuldade,
  margemDoNivel,
} from '../scripts/pricing.js';

const REGUA = [
  { nivel: 'Fácil', fatorMax: 1.0, margemLucro: 0.30 },
  { nivel: 'Médio', fatorMax: 1.5, margemLucro: 0.40 },
  { nivel: 'Alto', fatorMax: 99, margemLucro: 0.50 },
];

const DATA = {
  tipos: [
    { id: 'TIP-001', nome: 'Ração' },
    { id: 'TIP-002', nome: 'Festa' },
    { id: 'TIP-003', nome: 'Santo' },
  ],
  padronizacao: [
    { id: 'PAD-008', tipo: 'Festa', tamanho: 'M', horas_estimadas: 5, fator_dificuldade: 1.4, chave: 'Festa-M' },
  ],
};

const COMPRAS = [
  { id: 'C1', data: '2026-09-01', insumo: 'Tecido Voal 100% algodão', quantidade: 10, valor_total: 120 },
  { id: 'C2', data: '2026-09-10', insumo: 'Tecido Voal 100% algodão', quantidade: 5, valor_total: 45 },
];

test('encontra padrão pelo ID ou pelo nome do tipo', () => {
  assert.equal(encontrarPadrao(DATA, 'TIP-002', 'm')?.chave, 'Festa-M');
  assert.equal(encontrarPadrao(DATA, 'Festa', 'M')?.horas_estimadas, 5);
  assert.equal(encontrarPadrao(DATA, 'TIP-001', 'M'), null);
  assert.equal(encontrarPadrao(DATA, '', 'M'), null);
});

test('valor unitário aplicado: maior preço pago (padrão)', () => {
  const insumo = { id: 'INS-001', nome: 'Tecido Voal 100% algodão' };
  assert.equal(valorUnitarioAplicado(insumo, COMPRAS, 'maior'), 12);
});

test('valor unitário aplicado: último preço pago', () => {
  const insumo = { id: 'INS-001', nome: 'Tecido Voal 100% algodão' };
  assert.equal(valorUnitarioAplicado(insumo, COMPRAS, 'ultimo'), 9);
});

test('valor unitário aplicado: sem compras retorna 0', () => {
  const insumo = { id: 'INS-009', nome: 'Colchetes' };
  assert.equal(valorUnitarioAplicado(insumo, COMPRAS, 'maior'), 0);
});

test('régua de margem por fator (faixas abertas)', () => {
  assert.equal(regraDaMargem(1.0, REGUA).margemLucro, 0.30);
  assert.equal(regraDaMargem(1.4, REGUA).margemLucro, 0.40);
  assert.equal(regraDaMargem(1.6, REGUA).margemLucro, 0.50);
  assert.equal(nivelParaDificuldade(regraDaMargem(1.4, REGUA).nivel), 'medio');
  assert.equal(margemDoNivel('alto', REGUA), 0.50);
});

test('cálculo completo — exemplo do documento de regras (Festa M)', () => {
  const materiais = [{ insumo: 'INS-001', quantidade: 2, valorUnitario: 12, subtotal: 24 }];
  const r = calcularPreco({
    materiais,
    horas: 5,
    minhaHora: 15,
    fator: 1.4,
    reguaMargem: REGUA,
    margemExtra: 0.10,
    valorMinPeca: 0,
    quantidade: 1,
  });
  assert.equal(custoMateriais(materiais), 24);
  assert.equal(r.custoMateriais, 24);
  assert.equal(r.maoDeObra, 75);
  assert.equal(Number(r.subtotal.toFixed(2)), 138.60);
  assert.equal(r.margemLucro, 0.40);
  assert.equal(Number(r.precoBase.toFixed(2)), 194.04);
  assert.equal(Number(r.precoSugerido.toFixed(2)), 213.44);
  assert.equal(Number(r.total.toFixed(2)), 213.44);
});

test('margem extra, quantidade e preço mínimo', () => {
  const r = calcularPreco({
    materiais: [{ quantidade: 1, valorUnitario: 10 }],
    horas: 1,
    minhaHora: 10,
    fator: 1,
    reguaMargem: REGUA,
    margemExtra: 0.10,
    valorMinPeca: 0,
    quantidade: 3,
  });
  // CI 10 + MO 10 = 20; ×1 = 20; +30% = 26; +10% = 28.6; ×3 = 85.8
  assert.equal(Number(r.precoBase.toFixed(2)), 26);
  assert.equal(Number(r.precoSugerido.toFixed(2)), 28.60);
  assert.equal(Number(r.total.toFixed(2)), 85.80);

  const comMinimo = calcularPreco({
    materiais: [{ quantidade: 1, valorUnitario: 1 }],
    horas: 0.1,
    minhaHora: 15,
    fator: 1,
    reguaMargem: REGUA,
    margemExtra: 0,
    valorMinPeca: 50,
    quantidade: 1,
  });
  assert.equal(comMinimo.precoSugerido, 50);
});

test('override de margem pela dificuldade não altera o fator', () => {
  const r = calcularPreco({
    materiais: [],
    horas: 5,
    minhaHora: 15,
    fator: 1.4,
    margemLucroOverride: 0.5,
    reguaMargem: REGUA,
  });
  assert.equal(r.fatorDificuldade, 1.4);
  assert.equal(r.margemLucro, 0.5);
  assert.equal(Number(r.precoBase.toFixed(2)), 157.50);
});
