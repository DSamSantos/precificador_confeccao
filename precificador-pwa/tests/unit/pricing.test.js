import { describe, it, expect } from 'vitest';
import { calculatePreview, getMargemLucro, getValorUnitarioAplicado, formatCurrency } from '@lib/pricing';

describe('pricing.js — Regras puras de precificação', () => {
  describe('calculatePreview', () => {
    it('calcula corretamente com materiais e mão de obra', () => {
      const result = calculatePreview({
        materials: [
          { quantidade: 2, valorUnitario: 12, subtotal: 24 },
          { quantidade: 1, valorUnitario: 15, subtotal: 15 }
        ],
        horas: 5,
        valorHora: 15,
        fator: 1.4,
        dificuldade: 'medio',
        margemExtra: 10,
        quantidade: 1,
        precoMinimo: 0
      });

      // CI = 24 + 15 = 39
      // MO = 5 × 15 = 75
      // Subtotal = (39 + 75) × 1.4 = 114 × 1.4 = 159.6
      // Margem (médio) = 40%
      // PB = 159.6 × 1.4 = 223.44
      // PS = 223.44 × 1.1 = 245.78
      // Total = 245.78 × 1 = 245.78

      expect(result.materiais).toBe(39);
      expect(result.maoDeObra).toBe(75);
      expect(result.subtotal).toBeCloseTo(159.6, 1);
      expect(result.margemLucro).toBe(0.4);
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
        dificuldade: 'facil',
        margemExtra: 0,
        quantidade: 1,
        precoMinimo: 100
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
        dificuldade: 'medio',
        margemExtra: 0,
        quantidade: 1
      });

      // CI = 50, MO = 40, Subtotal = 90
      // Margem 40% -> PB = 126
      // Lucro = 126 - 90 = 36
      expect(result.lucro).toBeCloseTo(36, 1);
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