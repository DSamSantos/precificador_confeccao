/**
 * Formatadores puros — Moeda, data, número, texto
 * Sem side effects, testáveis isoladamente
 */

/**
 * Formata moeda para BRL (R$ 1.234,56)
 */
export function formatCurrency(value, options = {}) {
  const { showSymbol = true, decimals = 2, compact = false } = options;

  if (value == null || isNaN(Number(value))) {
    return showSymbol ? 'R$ 0,00' : '0,00';
  }

  const num = Number(value);

  if (compact && Math.abs(num) >= 1000) {
    if (Math.abs(num) >= 1_000_000) {
      return `${showSymbol ? 'R$ ' : ''}${(num / 1_000_000).toFixed(1).replace('.', ',')}M`;
    }
    return `${showSymbol ? 'R$ ' : ''}${(num / 1_000).toFixed(1).replace('.', ',')}K`;
  }

  return num.toLocaleString('pt-BR', {
    style: showSymbol ? 'currency' : 'decimal',
    currency: 'BRL',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

/**
 * Formata número com separador decimal brasileiro
 * @param {number} value
 * @param {Object} options - { decimals, trailingZeros }
 */
export function formatNumber(value, options = {}) {
  const { decimals = 2, trailingZeros = true } = options;

  if (value == null || isNaN(Number(value))) return trailingZeros ? '0,00' : '0';

  return Number(value).toLocaleString('pt-BR', {
    minimumFractionDigits: trailingZeros ? decimals : 0,
    maximumFractionDigits: decimals,
    useGrouping: true
  });
}

/**
 * Formata data para DD/MM/AAAA
 */
export function formatDate(timestamp, options = {}) {
  const { short = false, time = false, relative = false } = options;

  if (!timestamp) return '';

  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return '';

  if (relative) {
    return formatRelativeTime(date);
  }

  const opts = {
    day: '2-digit',
    month: short ? '2-digit' : 'long',
    year: 'numeric'
  };

  if (time) {
    opts.hour = '2-digit';
    opts.minute = '2-digit';
  }

  return date.toLocaleDateString('pt-BR', opts);
}

/**
 * Formata tempo relativo (ex: "há 2 horas", "ontem")
 */
export function formatRelativeTime(date) {
  const now = new Date();
  const diffMs = now - date;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'agora mesmo';
  if (diffMins < 60) return `há ${diffMins} min`;
  if (diffHours < 24) return `há ${diffHours}h`;
  if (diffDays === 1) return 'ontem';
  if (diffDays < 7) return `há ${diffDays} dias`;
  if (diffDays < 30) return `há ${Math.floor(diffDays / 7)} sem`;

  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/**
 * Formata percentagem (ex: 0.30 → "30%")
 */
export function formatPercent(value, decimals = 0) {
  if (value == null || isNaN(Number(value))) return '0%';
  return `${(Number(value) * 100).toFixed(decimals)}%`;
}

/**
 * Formata quantidade com unidade
 */
export function formatQuantity(value, unit = '') {
  const num = formatNumber(value, { decimals: 2, trailingZeros: false });
  return unit ? `${num} ${unit}` : num;
}

/**
 * Trunca texto com elipse
 */
export function truncate(text, maxLength = 50) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 1) + '…';
}

/**
 * Capitaliza primeira letra de cada palavra
 */
export function titleCase(text) {
  if (!text) return '';
  return text.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

/**
 * Remove acentos
 */
export function removeAccents(text) {
  if (!text) return '';
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Gera slug URL-friendly
 */
export function slugify(text) {
  if (!text) return '';
  return removeAccents(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Formata tempo em horas (ex: 5.5 → "5h 30min")
 */
export function formatHours(hours) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (m === 0) return `${h}h`;
  return `${h}h ${m}min`;
}