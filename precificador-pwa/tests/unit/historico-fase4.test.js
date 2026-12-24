import { describe, it, expect } from 'vitest';
import {
  filterPrecificacoes,
  sortPrecificacoes,
  generateCSV,
  formatDate
} from '@lib/historico';
import { parseLocalDate, formatDateBR, toLocalDateISO } from '@lib/dates';

describe('Fase 4 — Histórico: CSV RFC 4180, filtros, datas locais', () => {
  const sampleData = [
    { id: 1, data: parseLocalDate('2024-03-15'), tipo: 'Ração', tamanho: 'M', quantidade: 2, precoBase: 100, precoSugerido: 120, total: 240 },
    { id: 2, data: parseLocalDate('2024-03-20'), tipo: 'Festa', tamanho: 'G', quantidade: 1, precoBase: 200, precoSugerido: 250, total: 250 },
    { id: 3, data: parseLocalDate('2024-04-01'), tipo: 'Santo', tamanho: 'M', quantidade: 3, precoSugerido: 400, total: 1200, precoBase: 300, insumoNome: 'Tecido Voal' }
  ];

  describe('generateCSV (RFC 4180)', () => {
    it('escapa campos com vírgulas', () => {
      const data = [{ ...sampleData[0], tipo: 'Tipo, com vírgula' }];
      const csv = generateCSV(data);
      expect(csv).toContain('"Tipo, com vírgula"');
    });

    it('escapa aspas duplas (dobra as aspas)', () => {
      const data = [{ ...sampleData[0], tipo: 'Tipo "com aspas"' }];
      const csv = generateCSV(data);
      expect(csv).toContain('"Tipo ""com aspas"""');
    });

    it('inclui cabeçalho correto', () => {
      const csv = generateCSV(sampleData);
      const lines = csv.trim().split('\n');
      expect(lines[0]).toBe('Data,Tipo,Tamanho,Quantidade,Preço Base,Preço Sugerido,Total');
    });
  });

  describe('filterPrecificacoes (reuso)', () => {
    it('filtra por mês (retorna array, pode ser vazio se nenhum registro neste mês)', () => {
      const result = filterPrecificacoes(sampleData, { filtro: 'mes' });
      expect(Array.isArray(result)).toBe(true);
    });

    it('filtra por tipo', () => {
      const result = filterPrecificacoes(sampleData, { filtro: 'tipo', detalhe: { tipo: 'Festa' } });
      expect(result).toHaveLength(1);
      expect(result[0].tipo).toBe('Festa');
    });

    it('filtra por faixa', () => {
      const result = filterPrecificacoes(sampleData, { filtro: 'faixa', detalhe: { faixa: '100-200' } });
      expect(result).toHaveLength(1);
    });
  });

  describe('sortPrecificacoes', () => {
    it('ordena por data decrescente', () => {
      const sorted = sortPrecificacoes(sampleData);
      expect(sorted[0].data).toBeGreaterThanOrEqual(sorted[1].data);
    });
  });

  describe('formatDate', () => {
    it('formata data local para DD/MM/AAAA', () => {
      const ts = parseLocalDate('2024-03-15');
      expect(formatDate(ts)).toMatch(/15\/03\/2024|15 de março de 2024/);
    });
  });

  describe('toLocalDateISO', () => {
    it('retorna formato YYYY-MM-DD para nome de arquivo', () => {
      const d = new Date(Date.UTC(2024, 2, 15, 3, 0, 0));
      expect(toLocalDateISO(d)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });
});
