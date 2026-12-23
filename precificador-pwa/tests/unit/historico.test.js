import { describe, it, expect } from 'vitest';
import {
  filterPrecificacoes,
  sortPrecificacoes,
  generateCSV,
  formatDate,
  formatCurrency,
  groupByPeriod,
  calculateStats,
  getPriceRanges
} from '@lib/historico';

describe('historico.js — Filtros, ordenação, exportação CSV', () => {
  const sampleData = [
    { id: 1, data: Date.now() - 86400000, tipo: 'Ração', tamanho: 'M', quantidade: 2, precoBase: 100, precoSugerido: 120, total: 240 },
    { id: 2, data: Date.now() - 172800000, tipo: 'Festa', tamanho: 'G', quantidade: 1, precoBase: 200, precoSugerido: 250, total: 250 },
    { id: 3, data: Date.now() - 259200000, tipo: 'Santo', tamanho: 'M', quantidade: 3, precoBase: 300, precoSugerido: 400, total: 1200 }
  ];

  describe('filterPrecificacoes', () => {
    it('retorna todos sem filtro', () => {
      const result = filterPrecificacoes(sampleData, { filtro: 'todos' });
      expect(result).toHaveLength(3);
    });

    it('filtra por mês', () => {
      const result = filterPrecificacoes(sampleData, { filtro: 'mes' });
      expect(result.length).toBeGreaterThan(0);
    });

    it('filtra por tipo', () => {
      const result = filterPrecificacoes(sampleData, { filtro: 'tipo', detalhe: { tipo: 'Festa' } });
      expect(result).toHaveLength(1);
      expect(result[0].tipo).toBe('Festa');
    });

    it('filtra por faixa de preço', () => {
      const result = filterPrecificacoes(sampleData, { filtro: 'faixa', detalhe: { faixa: '100-200' } });
      expect(result).toHaveLength(1);
      expect(result[0].precoSugerido).toBeGreaterThanOrEqual(100);
      expect(result[0].precoSugerido).toBeLessThanOrEqual(200);
    });
  });

  describe('sortPrecificacoes', () => {
    it('ordena por data decrescente (padrão)', () => {
      const sorted = sortPrecificacoes(sampleData);
      expect(sorted[0].data).toBeGreaterThan(sorted[1].data);
    });

    it('ordena por preço ascendente', () => {
      const sorted = sortPrecificacoes(sampleData, { campo: 'precoSugerido', direcao: 'asc' });
      expect(sorted[0].precoSugerido).toBeLessThan(sorted[1].precoSugerido);
    });
  });

  describe('generateCSV', () => {
    it('gera CSV válido RFC 4180', () => {
      const csv = generateCSV(sampleData);
      const lines = csv.trim().split('\n');

      expect(lines[0]).toBe('Data,Tipo,Tamanho,Quantidade,Preço Base,Preço Sugerido,Total');
      expect(lines).toHaveLength(4); // header + 3 rows
    });

    it('escapa campos com vírgulas', () => {
      const data = [{ ...sampleData[0], tipo: 'Tipo, com vírgula' }];
      const csv = generateCSV(data);
      expect(csv).toContain('"Tipo, com vírgula"');
    });

    it('escapa aspas duplas (RFC 4180: dobra as aspas)', () => {
      const data = [{ ...sampleData[0], tipo: 'Tipo "com aspas"' }];
      const csv = generateCSV(data);
      // RFC 4180: aspas internas são dobradas, campo envolvido em aspas
      expect(csv).toContain('"Tipo ""com aspas"""');
    });
  });

  describe('formatDate', () => {
    it('formata data para DD/MM/AAAA', () => {
      const ts = new Date('2024-03-15T12:00:00').getTime();
      expect(formatDate(ts)).toMatch(/15\/03\/2024|15 de março de 2024/);
    });

    it('retorna string vazia para null/undefined', () => {
      expect(formatDate(null)).toBe('');
      expect(formatDate(undefined)).toBe('');
    });
  });

  describe('formatCurrency', () => {
    it('formata moeda brasileira', () => {
      // Handle NBSP variations
      expect(formatCurrency(1234.56)).toMatch(/R\$\s*1\.234,56/);
      expect(formatCurrency(0)).toMatch(/R\$\s*0,00/);
    });
  });

  describe('groupByPeriod', () => {
    it('agrupa por mês', () => {
      const groups = groupByPeriod(sampleData, 'month');
      expect(Object.keys(groups).length).toBeGreaterThan(0);
    });
  });

  describe('calculateStats', () => {
    it('calcula estatísticas corretas', () => {
      const stats = calculateStats(sampleData);
      expect(stats.count).toBe(3);
      expect(stats.total).toBe(1690); // 240 + 250 + 1200
      expect(stats.totalQuantity).toBe(6);
      expect(stats.avgPrice).toBeCloseTo(563.33, 1);
    });

    it('retorna zeros para array vazio', () => {
      const stats = calculateStats([]);
      expect(stats.count).toBe(0);
      expect(stats.total).toBe(0);
    });
  });

  describe('getPriceRanges', () => {
    it('retorna faixas com contagem', () => {
      const ranges = getPriceRanges(sampleData);
      expect(ranges.length).toBeGreaterThan(0);
      expect(ranges[0]).toHaveProperty('count');
    });
  });
});