import { describe, it, expect } from 'vitest';
import {
  required,
  min,
  max,
  minLength,
  maxLength,
  email,
  numeric,
  integer,
  positive,
  nonNegative,
  matches,
  pattern,
  compose,
  common,
  validateForm
} from '@lib/validators';

describe('validators.js — Validadores puros', () => {
  describe('required', () => {
    it('rejeita null/undefined/empty', () => {
      expect(required()('')).toBeDefined();
      expect(required()(null)).toBeDefined();
      expect(required()(undefined)).toBeDefined();
      expect(required()('   ')).toBeDefined();
    });

    it('aceita valores válidos', () => {
      expect(required()('texto')).toBeNull();
      expect(required()(0)).toBeNull();
      expect(required()(false)).toBeNull();
    });

    it('permite mensagem customizada', () => {
      expect(required('Obrigatório!')('')).toBe('Obrigatório!');
    });
  });

  describe('min / max', () => {
    it('valida mínimo', () => {
      const validator = min(10, 'Mín 10');
      expect(validator(5)).toBe('Mín 10');
      expect(validator(10)).toBeNull();
      expect(validator(15)).toBeNull();
    });

    it('valida máximo', () => {
      const validator = max(100, 'Máx 100');
      expect(validator(150)).toBe('Máx 100');
      expect(validator(100)).toBeNull();
      expect(validator(50)).toBeNull();
    });

    it('ignora valores vazios', () => {
      expect(min(10)(null)).toBeNull();
      expect(max(100)('')).toBeNull();
    });
  });

  describe('minLength / maxLength', () => {
    it('valida comprimento mínimo', () => {
      const validator = minLength(3, 'Muito curto');
      expect(validator('ab')).toBe('Muito curto');
      expect(validator('abc')).toBeNull();
    });

    it('valida comprimento máximo', () => {
      const validator = maxLength(10, 'Muito longo');
      expect(validator('12345678901')).toBe('Muito longo');
      expect(validator('1234567890')).toBeNull();
    });
  });

  describe('email', () => {
    it('valida emails válidos', () => {
      expect(email()('test@test.com')).toBeNull();
      expect(email()('user.name@domain.org')).toBeNull();
    });

    it('rejeita emails inválidos', () => {
      expect(email()('invalido')).toBeDefined();
      expect(email()('sem@dominio')).toBeDefined();
      expect(email()('@semusuario.com')).toBeDefined();
    });
  });

  describe('numeric / integer', () => {
    it('valida numérico', () => {
      expect(numeric()('123')).toBeNull();
      expect(numeric()('12.34')).toBeNull();
      expect(numeric()('abc')).toBeDefined();
    });

    it('valida inteiro', () => {
      expect(integer()('10')).toBeNull();
      expect(integer()('10.5')).toBeDefined();
    });
  });

  describe('positive / nonNegative', () => {
    it('valida positivo', () => {
      expect(positive()(1)).toBeNull();
      expect(positive()(0)).toBeDefined();
      expect(positive()(-1)).toBeDefined();
    });

    it('valida não-negativo', () => {
      expect(nonNegative()(0)).toBeNull();
      expect(nonNegative()(1)).toBeNull();
      expect(nonNegative()(-1)).toBeDefined();
    });
  });

  describe('matches', () => {
    it('valida correspondência', () => {
      const validator = matches('password', 'Devem ser iguais');
      expect(validator('123', { password: '123' })).toBeNull();
      expect(validator('123', { password: '456' })).toBe('Devem ser iguais');
    });
  });

  describe('pattern', () => {
    it('valida regex', () => {
      const validator = pattern(/^[A-Z]{2}\d{4}$/, 'Formato: AA1234');
      expect(validator('AB1234')).toBeNull();
      expect(validator('ab1234')).toBeDefined();
      expect(validator('A1234')).toBeDefined();
    });
  });

  describe('compose', () => {
    it('executa validadores em sequência', () => {
      const validator = compose(
        required('Obrigatório'),
        minLength(3, 'Mín 3'),
        maxLength(10, 'Máx 10')
      );

      expect(validator('')).toBe('Obrigatório');
      expect(validator('ab')).toBe('Mín 3');
      expect(validator('12345678901')).toBe('Máx 10');
      expect(validator('abc')).toBeNull();
    });

    it('para no primeiro erro', () => {
      const validator = compose(
        required('Obrigatório'),
        minLength(5, 'Muito curto')
      );

      expect(validator('')).toBe('Obrigatório'); // Não chega no minLength
    });
  });

  describe('common validators', () => {
    it('nome valida corretamente', () => {
      expect(common.nome('')).toBe('Nome é obrigatório');
      expect(common.nome('a')).toBe('Muito curto (mín 2 caracteres)');
      expect(common.nome('a'.repeat(101))).toBe('Muito longo (máx 100 caracteres)');
      expect(common.nome('Tecido Voal')).toBeNull();
    });

    it('quantidade valida corretamente', () => {
      expect(common.quantidade('')).toBe('Quantidade é obrigatória');
      expect(common.quantidade('abc')).toBe('Deve ser um número');
      expect(common.quantidade('0')).toBe('Deve ser maior que zero');
      expect(common.quantidade('-1')).toBe('Deve ser maior que zero');
      expect(common.quantidade('5')).toBeNull();
    });

    it('valor valida corretamente', () => {
      expect(common.valor('')).toBe('Valor é obrigatório');
      expect(common.valor('abc')).toBe('Deve ser um número');
      expect(common.valor('-1')).toBe('Não pode ser negativo');
      expect(common.valor('10.50')).toBeNull();
    });

    it('horas valida corretamente', () => {
      expect(common.horas('')).toBe('Horas é obrigatório');
      expect(common.horas('0.1')).toBe('Mínimo 0.5 horas');
      expect(common.horas('1000')).toBe('Máximo 999 horas');
      expect(common.horas('5')).toBeNull();
    });
  });

  describe('validateForm', () => {
    it('valida formulário completo', () => {
      const schema = {
        nome: common.nome,
        quantidade: common.quantidade,
        valor: common.valor
      };

      const result = validateForm({ nome: 'Tecido', quantidade: '2', valor: '50' }, schema);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual({});
    });

    it('coleta múltiplos erros', () => {
      const schema = {
        nome: common.nome,
        quantidade: common.quantidade
      };

      const result = validateForm({ nome: '', quantidade: 'abc' }, schema);
      expect(result.valid).toBe(false);
      expect(result.errors.nome).toBeDefined();
      expect(result.errors.quantidade).toBeDefined();
    });
  });
});