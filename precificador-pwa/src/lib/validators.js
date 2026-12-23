/**
 * Validadores puros — Reutilizáveis em formulários
 * Sem side effects, testáveis isoladamente
 */

/**
 * Valida se campo é obrigatório
 */
export function required(message = 'Este campo é obrigatório') {
  return (value) => {
    if (value == null || value === '' || (typeof value === 'string' && value.trim() === '')) {
      return message;
    }
    return null;
  };
}

/**
 * Valida número mínimo
 */
export function min(minValue, message) {
  return (value) => {
    if (value == null || value === '') return null;
    if (Number(value) < minValue) return message || `Deve ser no mínimo ${minValue}`;
    return null;
  };
}

/**
 * Valida número máximo
 */
export function max(maxValue, message) {
  return (value) => {
    if (value == null || value === '') return null;
    if (Number(value) > maxValue) return message || `Deve ser no máximo ${maxValue}`;
    return null;
  };
}

/**
 * Valida comprimento mínimo de string
 */
export function minLength(length, message) {
  return (value) => {
    if (!value) return null;
    if (String(value).length < length) return message || `Mínimo ${length} caracteres`;
    return null;
  };
}

/**
 * Valida comprimento máximo de string
 */
export function maxLength(length, message) {
  return (value) => {
    if (!value) return null;
    if (String(value).length > length) return message || `Máximo ${length} caracteres`;
    return null;
  };
}

/**
 * Valida email
 */
export function email(message = 'Email inválido') {
  return (value) => {
    if (!value) return null;
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(value) ? null : message;
  };
}

/**
 * Valida se é número
 */
export function numeric(message = 'Deve ser um número') {
  return (value) => {
    if (value == null || value === '') return null;
    return isNaN(Number(value)) ? message : null;
  };
}

/**
 * Valida se é inteiro
 */
export function integer(message = 'Deve ser um número inteiro') {
  return (value) => {
    if (value == null || value === '') return null;
    return Number.isInteger(Number(value)) ? null : message;
  };
}

/**
 * Valida se valor é positivo
 */
export function positive(message = 'Deve ser maior que zero') {
  return (value) => {
    if (value == null || value === '') return null;
    return Number(value) > 0 ? null : message;
  };
}

/**
 * Valida se valor não é negativo
 */
export function nonNegative(message = 'Não pode ser negativo') {
  return (value) => {
    if (value == null || value === '') return null;
    return Number(value) >= 0 ? null : message;
  };
}

/**
 * Valida correspondência de dois campos (ex: senha/confirmar)
 */
export function matches(fieldName, message) {
  return (value, allValues) => {
    if (value !== allValues[fieldName]) return message || `Deve ser igual a ${fieldName}`;
    return null;
  };
}

/**
 * Valida regex personalizada
 */
export function pattern(regex, message = 'Formato inválido') {
  return (value) => {
    if (!value) return null;
    return regex.test(value) ? null : message;
  };
}

/**
 * Compose múltiplos validadores
 */
export function compose(...validators) {
  return (value, allValues) => {
    for (const validator of validators) {
      const error = validator(value, allValues);
      if (error) return error;
    }
    return null;
  };
}

/**
 * Validadores pré-definidos comuns
 */
export const common = {
  // Nome de insumo/tipo/tamanho
  nome: compose(
    required('Nome é obrigatório'),
    minLength(2, 'Muito curto (mín 2 caracteres)'),
    maxLength(100, 'Muito longo (máx 100 caracteres)')
  ),

  // Quantidade
  quantidade: compose(
    required('Quantidade é obrigatória'),
    numeric('Deve ser um número'),
    positive('Deve ser maior que zero')
  ),

  // Valor monetário
  valor: compose(
    required('Valor é obrigatório'),
    numeric('Deve ser um número'),
    nonNegative('Não pode ser negativo')
  ),

  // Horas
  horas: compose(
    required('Horas é obrigatório'),
    numeric('Deve ser um número'),
    min(0.5, 'Mínimo 0.5 horas'),
    max(999, 'Máximo 999 horas')
  ),

  // Fator de dificuldade
  fator: compose(
    required('Fator é obrigatório'),
    numeric('Deve ser um número'),
    min(0.1, 'Mínimo 0.1'),
    max(99, 'Máximo 99')
  ),

  // Percentagem (0-100)
  percentual: compose(
    numeric('Deve ser um número'),
    min(0, 'Mínimo 0%'),
    max(100, 'Máximo 100%')
  ),

  // Ordem (1-99)
  ordem: compose(
    integer('Deve ser inteiro'),
    min(1, 'Mínimo 1'),
    max(99, 'Máximo 99')
  )
};

/**
 * Executa todos validadores de um objeto
 * @param {Object} values - Valores do formulário
 * @param {Object} schema - { fieldName: validatorFn }
 * @returns {Object} { valid: boolean, errors: { field: message } }
 */
export function validateForm(values, schema) {
  const errors = {};
  let valid = true;

  for (const [field, validator] of Object.entries(schema)) {
    const error = validator(values[field], values);
    if (error) {
      errors[field] = error;
      valid = false;
    }
  }

  return { valid, errors };
}

/**
 * Cria validador assíncrono (ex: verifica duplicata no banco)
 */
export function asyncValidator(checkFn, message) {
  return async (value, allValues) => {
    if (!value) return null;
    const exists = await checkFn(value, allValues);
    return exists ? message : null;
  };
}