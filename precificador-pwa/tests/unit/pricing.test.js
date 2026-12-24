import { describe, it, expect } from 'vitest';
import {
  calculatePreview,
  getMargemLucro,
  getMargemLucroPorFator,
  getDificuldadePorFator,
  getValorUnitarioAplicado,
  formatCurrency
} from '@lib/pricing';

const REGRA_LUCRO_PADRAO = [
  { nivel: 'Fácil', fatorMax: 1.0, margemLucro: 0.30 },
  { nivel: 'Médio', fatorMax: 1.5, margemLucro: 0.40 },
  { nivel: 'Alto', fatorMax: 99, margemLucro: 0.50 }
];

describe('pricing.js — Regras puras de precificação', () => {
  describe('calculatePreview', () => {
    it('calcula corretamente com materiais e mão de obra usando regraLucro', () => {
      const result = calculatePreview({
        materials: [
          { quantidade: 2, valorUnitario: 12, subtotal: 24 },
          { quantidade: 1, valorUnitario: 15, subtotal: 15 }
        ],
        horas: 5,
        valorHora: 15,
        fator: 1.4,
        margemExtra: 10,
        quantidade: 1,
        precoMinimo: 0,
        regraLucro: REGRA_LUCRO_PADRAO
      });

      // CI = 24 + 15 = 39
      // MO = 5 × 15 = 75
      // Subtotal = (39 + 75) × 1.4 = 114 × 1.4 = 159.6
      // Margem (fator 1.4 → Médio) = 40%
      // PB = 159.6 × 1.4 = 223.44
      // PS = 223.44 × 1.1 = 245.78
      // Total = 245.78 × 1 = 245.78

      expect(result.materiais).toBe(39);
      expect(result.maoDeObra).toBe(75);
      expect(result.subtotal).toBeCloseTo(159.6, 1);
      expect(result.margemLucro).toBe(0.4);
      expect(result.dificuldade).toBe('medio');
      expect(result.precoBase).toBeCloseTo(223.44, 1);
      expect(result.precoSugerido).toBeCloseTo(245.78, 1);
      expect(result.total).toBeCloseTo(245.78, 1);
    });

    it('aplica precoMinimo quando preco sugerido é menor', () => {
      const result = calculatePreview({
        materials: [],
        horas: 1,
        valorHora: 10,
        fator: 1,
        margemExtra: 0,
        quantidade: 1,
        precoMinimo: 100,
        regraLucro: REGRA_LUCRO_PADRAO
      });

      // PB será baixo, mas precoMinimo = 100 deve prevalecer
      expect(result.precoSugerido).toBe(100);
    });

    it('calcula lucro corretamente', () => {
      const result = calculatePreview({
        materials: [{ subtotal: 50 }],
        horas: 2,
        valorHora: 20,
        fator: 1,
        margemExtra: 0,
        quantidade: 1,
        regraLucro: REGRA_LUCRO_PADRAO
      });

      // CI = 50, MO = 40, Subtotal = 90
      // Margem 40% (fator 1.0 → Fácil, 30%? não: fator 1.0 → Fácil 30%)
      // PB = 90 × 1.3 = 117
      // Lucro = 117 - 90 = 27
      expect(result.lucro).toBeCloseTo(27, 1);
    });

    it('usa margem configurável sem hardcode por dificuldade', () => {
      const regraCustom = [
        { nivel: 'Fácil', fatorMax: 1.0, margemLucro: 0.50 },
        { nivel: 'Médio', fatorMax: 99, margemLucro: 0.70 }
      ];

      // Fator 1.0 → Fácil → 50%
      const r1 = calculatePreview({
        materials: [], horas: 1, valorHora: 100, fator: 1.0,
        margemExtra: 0, quantidade: 1, regraLucro: regraCustom
      });
      expect(r1.margemLucro).toBe(0.50);
      expect(r1.precoBase).toBeCloseTo(100 * 1.5, 1);

      // Fator 1.1 → Médio → 70%
      const r2 = calculatePreview({
        materials: [], horas: 1, valorHora: 100, fator: 1.1,
        margemExtra: 0, quantidade: 1, regraLucro: regraCustom
      });
      expect(r2.margemLucro).toBe(0.70);
      expect(r2.precoBase).toBeCloseTo(110 * 1.7, 1);
    });
  });

  describe('getDificuldadePorFator', () => {
    it('retorna Fácil para fator ≤ 1.0', () => {
      expect(getDificuldadePorFator(1.0)).toBe('facil');
      expect(getDificuldadePorFator(0.5)).toBe('facil');
      expect(getDificuldadePorFator(1.0)).toBe('facil');
    });

    it('retorna Médio para 1.0 < fator ≤ 1.5', () => {
      expect(getDificuldadePorFator(1.01)).toBe('medio');
      expect(getDificuldadePorFator(1.5)).toBe('medio');
    });

    it('retorna Alto para fator > 1.5', () => {
      expect(getDificuldadePorFator(1.51)).toBe('alto');
      expect(getDificuldadePorFator(1.8)).toBe('alto');
    });
  });

  describe('getMargemLucroPorFator', () => {
    it('aplica primeira regra com fatorMax >= fator', () => {
      expect(getMargemLucroPorFator(1.0, REGRA_LUCRO_PADRAO)).toBe(0.30);
      expect(getMargemLucroPorFator(1.4, REGRA_LUCRO_PADRAO)).toBe(0.40);
      expect(getMargemLucroPorFator(1.5, REGRA_LUCRO_PADRAO)).toBe(0.40);
      expect(getMargemLucroPorFator(1.8, REGRA_LUCRO_PADRAO)).toBe(0.50);
    });

    it('usa margem 0 quando não há regra aplicável (array vazio)', () => {
      expect(getMargemLucroPorFator(1.0, [])).toBe(0);
    });

    it('usa régua padrão quando regraLucro não informado (null)', () => {
      expect(getMargemLucroPorFator(1.0, null)).toBe(0.30);
    });

    it('usa margem padrão quando regraLucro não informado', () => {
      expect(getMargemLucroPorFator(1.0)).toBe(0.30);
      expect(getMargemLucroPorFator(1.4)).toBe(0.40);
      expect(getMargemLucroPorFator(1.8)).toBe(0.50);
    });
  });

  describe('getMargemLucro', () => {
    it('retorna 30% para fácil', () => {
      expect(getMargemLucro('facil')).toBe(0.3);
    });

    it('retorna 40% para médio', () => {
      expect(getMargemLucro('medio')).toBe(0.4);
    });

    it('retorna 50% para alto', () => {
      expect(getMargemLucro('alto')).toBe(0.5);
    });

    it('retorna médio como fallback', () => {
      expect(getMargemLucro('invalido')).toBe(0.4);
    });
  });

  describe('getValorUnitarioAplicado', () => {
    const compras = [
      { insumo: 'tecido-1', valorUnitario: 10, data: 1000 },
      { insumo: 'tecido-1', valorUnitario: 15, data: 2000 },
      { insumo: 'tecido-1', valorUnitario: 12, data: 3000 }
    ];

    it('retorna maior valor com regra "maior"', () => {
      expect(getValorUnitarioAplicado(compras, 'tecido-1', 'maior')).toBe(15);
    });

    it('retorna último valor com regra "ultimo"', () => {
      expect(getValorUnitarioAplicado(compras, 'tecido-1', 'ultimo')).toBe(12);
    });

    it('retorna 0 para insumo inexistente', () => {
      expect(getValorUnitarioAplicado(compras, 'inexistente', 'maior')).toBe(0);
    });
  });

  describe('formatCurrency', () => {
    it('formata moeda brasileira', () => {
      // Handle NBSP variations
      expect(formatCurrency(1234.56)).toMatch(/R\$\s*1\.234,56/);
      expect(formatCurrency(0)).toMatch(/R\$\s*0,00/);
      expect(formatCurrency(1000000)).toMatch(/R\$\s*1\.000\.000,00/);
    });

    it('suporta modo compacto', () => {
      expect(formatCurrency(1500, { compact: true })).toMatch(/R\$\s*1,5K/);
      expect(formatCurrency(2500000, { compact: true })).toMatch(/R\$\s*2,5M/);
    });
  });
});