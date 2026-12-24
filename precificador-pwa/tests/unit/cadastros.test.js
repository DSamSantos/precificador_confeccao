import { describe, it, expect } from 'vitest';
import {
  parseLocalDate,
  formatDateBR
} from '@lib/dates';
import {
  validateCompra,
  validateInsumo,
  validateTipo,
  validateTamanho,
  validatePadrao,
  calculateValorUnitario
} from '@lib/domain';

describe('Fase 3 — Cadastros: dados locais e validadores de domínio', () => {
  describe('parseLocalDate / formatDateBR (não deslocam dia em BRT)', () => {
    it('converte YYYY-MM-DD para timestamp correto em São Paulo (não perde dia)', () => {
      const ts = parseLocalDate('2024-03-15');
      const partes = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        day: '2-digit', month: '2-digit', year: 'numeric'
      }).format(new Date(ts));
      expect(partes).toContain('15');
      expect(partes).toContain('03');
      expect(partes).toContain('2024');
    });

    it('formata timestamp para DD/MM/AAAA', () => {
      const ts = parseLocalDate('2024-03-15');
      expect(formatDateBR(ts)).toBe('15/03/2024');
    });
  });

  describe('validateCompra (integrado no cadastro)', () => {
    const insumos = [{ id: 'i1', nome: 'Tecido Voal', ativo: true }, { id: 'i2', nome: 'Linha', ativo: false }];

    it('aceita compra válida com data local', () => {
      const result = validateCompra({ data: '2024-03-15', insumo: 'i1', quantidade: 2, valorTotal: 50 }, insumos);
      expect(result.valid).toBe(true);
    });

    it('rejeita insumo inativo', () => {
      const result = validateCompra({ data: '2024-03-15', insumo: 'i2', quantidade: 1, valorTotal: 10 }, insumos);
      expect(result.valid).toBe(false);
      expect(result.errors.insumo).toBe('Insumo está inativo');
    });
  });

  describe('validateInsumo', () => {
    const existing = [{ id: '1', nome: 'Tecido Voal' }];

    it('aceita insumo novo válido', () => {
      const result = validateInsumo({ nome: 'Tecido Linho', categoria: 'Tecido', unidade: 'm', ativo: true }, existing);
      expect(result.valid).toBe(true);
    });

    it('rejeita duplicata case-insensitive', () => {
      const result = validateInsumo({ nome: 'tecido voal', categoria: 'Tecido', unidade: 'm' }, existing);
      expect(result.valid).toBe(false);
      expect(result.errors.nome).toBe('Já existe um insumo com este nome');
    });
  });

  describe('validateTipo / validateTamanho / validatePadrao', () => {
    it('aceita tipo novo válido', () => {
      expect(validateTipo({ nome: 'Festa', ordem: 2, ativo: true }, [{ id: '1', nome: 'Ração' }]).valid).toBe(true);
    });

    it('aceita tamanho novo válido', () => {
      expect(validateTamanho({ nome: 'G', faixaEtaria: 'Adulto', ordem: 2 }, [{ id: '1', nome: 'M', faixaEtaria: 'Adulto' }]).valid).toBe(true);
    });

    it('aceita padrão novo válido', () => {
      expect(validatePadrao({ tipo: 'Festa', tamanho: 'M', horas: 5, fator: 1.4, dificuldade: 'medio' }, [{ id: '1', tipo: 'Ração', tamanho: 'M', horas: 2, fator: 1.0, dificuldade: 'facil' }]).valid).toBe(true);
    });

    it('rejeita padrão duplicado Tipo×Tamanho', () => {
      const result = validatePadrao({ tipo: 'Ração', tamanho: 'M', horas: 3, fator: 1.2, dificuldade: 'facil' }, [{ id: '1', tipo: 'Ração', tamanho: 'M', horas: 2, fator: 1.0, dificuldade: 'facil' }]);
      expect(result.valid).toBe(false);
      expect(result.errors.tipo).toBe('Já existe um padrão para este Tipo × Tamanho');
    });
  });

  describe('calculateValorUnitario', () => {
    it('calcula valor unitário a partir do total', () => {
      expect(calculateValorUnitario(2, 50)).toBe(25);
      expect(calculateValorUnitario(1, 100)).toBe(100);
    });
  });
});
