import { describe, it, expect } from 'vitest';
import {
  parseLocalDate,
  formatDateBR,
  toDateTime,
  toLocalDateISO
} from '@lib/dates';

describe('dates.js — Helpers de data local (America/Sao_Paulo)', () => {
  describe('parseLocalDate', () => {
    it('converte YYYY-MM-DD para timestamp de início do dia em São Paulo', () => {
      // 2024-03-15 00:00:00 BRT = 2024-03-15 03:00:00 UTC
      const ts = parseLocalDate('2024-03-15');
      const esperado = Date.UTC(2024, 2, 15, 3, 0, 0);
      expect(ts).toBe(esperado);
    });

    it('retorna NaN para valor vazio/inválido', () => {
      expect(parseLocalDate('')).toBeNaN();
      expect(parseLocalDate(null)).toBeNaN();
      expect(parseLocalDate('inválido')).toBeNaN();
      expect(parseLocalDate('2024-13-99')).toBeNaN();
    });

    it('não sofre deslocamento de dia à noite (UTC vs local)', () => {
      // Uma string '2024-03-15' nunca deve resolver para 2024-03-14 em nenhum fuso
      const ts = parseLocalDate('2024-03-15');
      const partes = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        day: '2-digit', month: '2-digit', year: 'numeric'
      }).format(new Date(ts));
      expect(partes).toContain('15');
      expect(partes).toContain('03');
      expect(partes).toContain('2024');
    });
  });

  describe('formatDateBR', () => {
    it('formata timestamp para DD/MM/AAAA em São Paulo', () => {
      const ts = Date.UTC(2024, 2, 15, 3, 0, 0); // 2024-03-15 00:00 BRT
      expect(formatDateBR(ts)).toBe('15/03/2024');
    });

    it('retorna string vazia para null/undefined', () => {
      expect(formatDateBR(null)).toBe('');
      expect(formatDateBR(undefined)).toBe('');
      expect(formatDateBR(NaN)).toBe('');
    });
  });

  describe('toDateTime', () => {
    it('converte Date para string local YYYY-MM-DDTHH:mm:ss', () => {
      const d = new Date(Date.UTC(2024, 2, 15, 14, 30, 0)); // 11:30 BRT
      const resultado = toDateTime(d);
      expect(resultado).toMatch(/^2024-03-15T11:30:00$/);
    });

    it('retorna string vazia para valor inválido', () => {
      expect(toDateTime(null)).toBe('');
      expect(toDateTime(new Date('invalid'))).toBe('');
    });
  });

  describe('toLocalDateISO', () => {
    it('retorna YYYY-MM-DD no formato correto', () => {
      const d = new Date(Date.UTC(2024, 2, 15, 3, 0, 0));
      const resultado = toLocalDateISO(d);
      expect(resultado).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('não lança erro para valor inválido', () => {
      expect(toLocalDateISO(null)).toBe('');
      expect(toLocalDateISO(new Date('invalid'))).toBe('');
    });
  });
});
