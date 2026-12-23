import { describe, it, expect } from 'vitest';
import {
  getPadrao,
  validateCompra,
  validateInsumo,
  validateTipo,
  validateTamanho,
  validatePadrao,
  calculateValorUnitario,
  sortTamanhos,
  sortTipos,
  getInsumosAtivos,
  groupComprasByInsumo
} from '@lib/domain';

describe('domain.js — Regras puras de cadastros', () => {
  describe('getPadrao', () => {
    const padroes = [
      { tipo: 'Ração', tamanho: 'M', horas: 2.5, fator: 1.0, dificuldade: 'facil', ativo: true },
      { tipo: 'Festa', tamanho: 'M', horas: 5, fator: 1.4, dificuldade: 'medio', ativo: true },
      { tipo: 'Festa', tamanho: 'G', horas: 6, fator: 1.5, dificuldade: 'medio', ativo: true },
      { tipo: 'Santo', tamanho: 'M', horas: 8, fator: 1.8, dificuldade: 'alto', ativo: false } // inativo
    ];

    it('encontra padrão ativo correto', () => {
      const p = getPadrao(padroes, 'Festa', 'M');
      expect(p).toEqual(padroes[1]);
    });

    it('retorna null para tipo/tamanho inexistente', () => {
      expect(getPadrao(padroes, 'Inexistente', 'M')).toBeNull();
      expect(getPadrao(padroes, 'Festa', 'XX')).toBeNull();
    });

    it('ignora padrões inativos', () => {
      const p = getPadrao(padroes, 'Santo', 'M');
      expect(p).toBeNull(); // inativo
    });
  });

  describe('validateCompra', () => {
    const insumos = [{ id: 'i1', nome: 'Tecido', ativo: true }, { id: 'i2', nome: 'Linha', ativo: false }];

    it('valida compra completa', () => {
      const result = validateCompra({ data: '2024-01-15', insumo: 'i1', quantidade: 2, valorTotal: 50 }, insumos);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual({});
    });

    it('rejeita dados obrigatórios faltando', () => {
      const result = validateCompra({ insumo: 'i1', quantidade: 2 }, insumos);
      expect(result.valid).toBe(false);
      expect(result.errors.data).toBeDefined();
      expect(result.errors.valorTotal).toBeDefined();
    });

    it('rejeita quantidade/valor inválidos', () => {
      const result = validateCompra({ data: '2024-01-15', insumo: 'i1', quantidade: 0, valorTotal: -10 }, insumos);
      expect(result.valid).toBe(false);
      expect(result.errors.quantidade).toBeDefined();
      expect(result.errors.valorTotal).toBeDefined();
    });

    it('rejeita insumo inexistente', () => {
      const result = validateCompra({ data: '2024-01-15', insumo: 'i99', quantidade: 1, valorTotal: 10 }, insumos);
      expect(result.valid).toBe(false);
      expect(result.errors.insumo).toBe('Insumo não encontrado');
    });

    it('rejeita insumo inativo', () => {
      const result = validateCompra({ data: '2024-01-15', insumo: 'i2', quantidade: 1, valorTotal: 10 }, insumos);
      expect(result.valid).toBe(false);
      expect(result.errors.insumo).toBe('Insumo está inativo');
    });
  });

  describe('validateInsumo', () => {
    const existing = [{ id: '1', nome: 'Tecido Voal' }];

    it('valida insumo novo', () => {
      const result = validateInsumo({ nome: 'Tecido Linho', categoria: 'Tecido', unidade: 'm', ativo: true }, existing);
      expect(result.valid).toBe(true);
    });

    it('rejeita nome vazio', () => {
      const result = validateInsumo({ nome: '', categoria: 'Tecido', unidade: 'm' }, existing);
      expect(result.valid).toBe(false);
      expect(result.errors.nome).toBeDefined();
    });

    it('rejeita duplicata (case-insensitive)', () => {
      const result = validateInsumo({ nome: 'tecido voal', categoria: 'Tecido', unidade: 'm' }, existing);
      expect(result.valid).toBe(false);
      expect(result.errors.nome).toBe('Já existe um insumo com este nome');
    });

    it('permite editar o próprio registro', () => {
      const result = validateInsumo({ nome: 'Tecido Voal', categoria: 'Tecido', unidade: 'm' }, existing, '1');
      expect(result.valid).toBe(true);
    });
  });

  describe('validateTipo', () => {
    const existing = [{ id: '1', nome: 'Ração' }];

    it('valida tipo novo', () => {
      const result = validateTipo({ nome: 'Festa', descricao: 'Detalhadas', ordem: 2, ativo: true }, existing);
      expect(result.valid).toBe(true);
    });

    it('rejeita duplicata', () => {
      const result = validateTipo({ nome: 'ração', descricao: '', ordem: 1 }, existing);
      expect(result.valid).toBe(false);
      expect(result.errors.nome).toBe('Já existe um tipo com este nome');
    });

    it('valida ordem', () => {
      const result = validateTipo({ nome: 'Novo', ordem: 0 }, existing);
      expect(result.valid).toBe(false);
      expect(result.errors.ordem).toBeDefined();
    });
  });

  describe('validateTamanho', () => {
    const existing = [{ id: '1', nome: 'M', faixaEtaria: 'Adulto' }];

    it('valida tamanho novo', () => {
      const result = validateTamanho({ nome: 'G', faixaEtaria: 'Adulto', ordem: 2, ativo: true }, existing);
      expect(result.valid).toBe(true);
    });

    it('rejeita sem faixa etária', () => {
      const result = validateTamanho({ nome: 'GG', faixaEtaria: '', ordem: 3 }, existing);
      expect(result.valid).toBe(false);
      expect(result.errors.faixaEtaria).toBeDefined();
    });
  });

  describe('validatePadrao', () => {
    const existing = [{ id: '1', tipo: 'Ração', tamanho: 'M', horas: 2, fator: 1.0, dificuldade: 'facil' }];

    it('valida padrão novo', () => {
      const result = validatePadrao({ tipo: 'Festa', tamanho: 'M', horas: 5, fator: 1.4, dificuldade: 'medio' }, existing);
      expect(result.valid).toBe(true);
    });

    it('rejeita duplicata Tipo×Tamanho', () => {
      const result = validatePadrao({ tipo: 'Ração', tamanho: 'M', horas: 3, fator: 1.2, dificuldade: 'facil' }, existing);
      expect(result.valid).toBe(false);
      expect(result.errors.tipo).toBe('Já existe um padrão para este Tipo × Tamanho');
    });
  });

  describe('calculateValorUnitario', () => {
    it('calcula valor unitário', () => {
      expect(calculateValorUnitario(2, 50)).toBe(25);
      expect(calculateValorUnitario(1, 100)).toBe(100);
    });

    it('retorna 0 para quantidade zero', () => {
      expect(calculateValorUnitario(0, 100)).toBe(0);
    });
  });

  describe('sortTamanhos / sortTipos', () => {
    it('ordena por ordem', () => {
      const tamanhos = [{ nome: 'G', ordem: 3 }, { nome: 'P', ordem: 1 }, { nome: 'M', ordem: 2 }];
      expect(sortTamanhos(tamanhos).map(t => t.nome)).toEqual(['P', 'M', 'G']);
    });
  });

  describe('getInsumosAtivos', () => {
    it('filtra apenas ativos', () => {
      const insumos = [{ ativo: true }, { ativo: false }, { ativo: true }, {} ];
      expect(getInsumosAtivos(insumos)).toHaveLength(3); // true, true, undefined (truthy)
    });
  });

  describe('groupComprasByInsumo', () => {
    it('agrupa compras por insumo', () => {
      const compras = [
        { insumo: 'a', valor: 10 },
        { insumo: 'b', valor: 20 },
        { insumo: 'a', valor: 30 }
      ];
      const groups = groupComprasByInsumo(compras);
      expect(groups.a).toHaveLength(2);
      expect(groups.b).toHaveLength(1);
    });
  });
});