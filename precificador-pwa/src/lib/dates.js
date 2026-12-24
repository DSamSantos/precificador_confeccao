/**
 * Helpers de data local — fuso America/Sao_Paulo
 * Unifica compras (YYYY-MM-DD local) e histórico (timestamp).
 * Sem side effects, testáveis isoladamente.
 */

const TZ = 'America/Sao_Paulo';

/**
 * Converte uma string 'YYYY-MM-DD' para o timestamp de início do dia
 * no fuso America/Sao_Paulo.
 * Retorna NaN para valores inválidos.
 */
export function parseLocalDate(dateString) {
  if (!dateString) return NaN;
  const m = String(dateString).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return NaN;
  const [, y, mo, d] = m.map(Number);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return NaN;

  // Meio-dia UTC no dia alvo, interpretado em São Paulo para descobrir
  // a hora local e, portanto, o desvio do fuso em relação ao UTC.
  const utcNoon = new Date(Date.UTC(y, mo - 1, d, 12, 0, 0));
  const parts = new Intl.DateTimeFormat('pt-BR', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(utcNoon);
  const val = (type) => Number(parts.find((p) => p.type === type).value);
  const msDesdeMeiaNoiteLocal =
    (val('hour') * 3600 + val('minute') * 60 + val('second')) * 1000;
  // Meia-noite local = meio-dia UTC - (horas decorridas desde meia-noite local)
  return utcNoon.getTime() - msDesdeMeiaNoiteLocal;
}

/**
 * Formata um timestamp para DD/MM/AAAA no fuso America/Sao_Paulo.
 * Retorna string vazia para valores inválidos.
 */
export function formatDateBR(timestamp) {
  if (!timestamp) return '';
  const d = new Date(timestamp);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('pt-BR', {
    timeZone: TZ,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

/**
 * Converte um Date para string local 'YYYY-MM-DDTHH:mm:ss' no fuso
 * America/Sao_Paulo. Retorna string vazia para valores inválidos.
 */
export function toDateTime(date) {
  if (!(date instanceof Date) || isNaN(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat('pt-BR', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(date);
  const val = (type) => String(parts.find((p) => p.type === type).value).padStart(2, '0');
  return `${val('year')}-${val('month')}-${val('day')}T${val('hour')}:${val('minute')}:${val('second')}`;
}

/**
 * Retorna a data local 'YYYY-MM-DD' no fuso America/Sao_Paulo.
 * Útil para inputs type="date" sem deslocamento de fuso UTC.
 * Retorna string vazia para valores inválidos.
 */
export function toLocalDateISO(date = new Date()) {
  if (!(date instanceof Date) || isNaN(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat('pt-BR', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const val = (type) => String(parts.find((p) => p.type === type).value).padStart(2, '0');
  return `${val('year')}-${val('month')}-${val('day')}`;
}
