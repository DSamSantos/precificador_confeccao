import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatNumber,
  formatDate,
  formatRelativeTime,
  formatPercent,
  formatQuantity,
  truncate,
  titleCase,
  removeAccents,
  slugify,
  formatHours
} from '@lib/formatters';

describe('formatters.js — Formatadores puros', () => {
  describe('formatCurrency', () => {
    it('formata moeda brasileira', () => {
      // Use regex to handle NBSP variations
      expect(formatCurrency(1234.56)).toMatch(/R\$\s*1\.234,56/);
      expect(formatCurrency(0)).toMatch(/R\$\s*0,00/);
      expect(formatCurrency(1000000)).toMatch(/R\$\s*1\.000\.000,00/);
    });

    it('suporta modo compacto', () => {
      expect(formatCurrency(1500, { compact: true })).toMatch(/R\$\s*1,5K/);
      expect(formatCurrency(2500000, { compact: true })).toMatch(/R\$\s*2,5M/);
    });

    it('trata null/undefined', () => {
      expect(formatCurrency(null)).toMatch(/R\$\s*0,00/);
      expect(formatCurrency(undefined)).toMatch(/R\$\s*0,00/);
    });
  });

  describe('formatNumber', () => {
    it('formata com separador decimal brasileiro', () => {
      expect(formatNumber(1234.56)).toBe('1.234,56');
      expect(formatNumber(1000)).toBe('1.000,00');
    });

    it('controla casas decimais', () => {
      expect(formatNumber(1.5, { decimals: 1 })).toBe('1,5');
      expect(formatNumber(1.555, { decimals: 2 })).toBe('1,56');
    });

    it('remove zeros à direita quando trailingZeros=false', () => {
      expect(formatNumber(1.5, { trailingZeros: false })).toBe('1,5');
      expect(formatNumber(1.0, { trailingZeros: false })).toBe('1');
    });
  });

  describe('formatDate', () => {
    it('formata para DD/MM/AAAA', () => {
      // Use noon to avoid timezone issues
      const ts = new Date('2024-03-15T12:00:00').getTime();
      expect(formatDate(ts)).toMatch(/15\/03\/2024|15 de março de 2024/);
    });

    it('suporta formato curto', () => {
      const ts = new Date('2024-03-15T12:00:00').getTime();
      expect(formatDate(ts, { short: true })).toMatch(/15\/03\/2024|15 de mar/);
    });

    it('inclui hora quando time=true', () => {
      const ts = new Date('2024-03-15T14:30:00').getTime();
      expect(formatDate(ts, { time: true })).toContain('14:30');
    });

    it('retorna vazio para null', () => {
      expect(formatDate(null)).toBe('');
    });
  });

  describe('formatRelativeTime', () => {
    it('retorna "agora mesmo" para agora', () => {
      expect(formatRelativeTime(new Date())).toBe('agora mesmo');
    });

    it('retorna minutos', () => {
      const past = new Date(Date.now() - 5 * 60 * 1000);
      expect(formatRelativeTime(past)).toBe('há 5 min');
    });

    it('retorna horas', () => {
      const past = new Date(Date.now() - 3 * 60 * 60 * 1000);
      expect(formatRelativeTime(past)).toBe('há 3h');
    });

    it('retorna "ontem" ou "há 2 dias" dependendo da hora', () => {
      const past = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
      expect(['ontem', 'há 2 dias']).toContain(formatRelativeTime(past));
    });
  });

  describe('formatPercent', () => {
    it('formata percentagem', () => {
      expect(formatPercent(0.3)).toBe('30%');
      expect(formatPercent(0.45, 1)).toBe('45.0%');
    });

    it('trata null', () => {
      expect(formatPercent(null)).toBe('0%');
    });
  });

  describe('formatQuantity', () => {
    it('formata quantidade com unidade', () => {
      expect(formatQuantity(2.5, 'm')).toBe('2,5 m');
      expect(formatQuantity(10, 'un')).toBe('10 un');
    });

    it('sem unidade', () => {
      expect(formatQuantity(5)).toBe('5');
    });
  });

  describe('truncate', () => {
    it('trunca texto longo', () => {
      expect(truncate('Texto muito longo para testar', 10)).toBe('Texto mui…');
    });

    it('não trunca se menor que max', () => {
      expect(truncate('Curto', 20)).toBe('Curto');
    });
  });

  describe('titleCase', () => {
    it('capitaliza palavras', () => {
      expect(titleCase('tipo de roupa')).toBe('Tipo De Roupa');
      expect(titleCase('ROUPA DE FESTA')).toBe('Roupa De Festa');
    });
  });

  describe('removeAccents', () => {
    it('remove acentos', () => {
      expect(removeAccents('São Paulo')).toBe('Sao Paulo');
      expect(removeAccents('ação')).toBe('acao');
    });
  });

  describe('slugify', () => {
    it('gera slug URL-friendly', () => {
      expect(slugify('Tipo de Roupa')).toBe('tipo-de-roupa');
      expect(slugify('Ração & Festa!')).toBe('racao-festa');
    });
  });

  describe('formatHours', () => {
    it('formata horas e minutos', () => {
      expect(formatHours(5)).toBe('5h');
      expect(formatHours(5.5)).toBe('5h 30min');
      expect(formatHours(2.25)).toBe('2h 15min');
    });
  });
});