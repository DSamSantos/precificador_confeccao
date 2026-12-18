/* ============================================================
   PRECIFICADOR DA DANIELLE — UI COMPONENTS (New Design System)
   Toast, Sheet, Loading, Formatters, Card Factory
   ============================================================ */

const toastContainer = document.getElementById('toast-container');
let toastId = 0;

/**
 * Mostra um toast (snackbar) no novo design system
 * @param {string} message - Mensagem
 * @param {'success'|'error'|'warning'|'info'} type - Tipo
 * @param {number} duration - Duração em ms (default 4000)
 */
export function showToast(message, type = 'info', duration = 4000) {
  const id = ++toastId;
  const toast = document.createElement('div');
  const typeClass = ['success', 'error', 'warning', 'info'].includes(type) ? type : 'info';
  toast.className = `toast ${typeClass}`;
  toast.id = `toast-${id}`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'polite');
  toast.innerHTML = `
    <span class="toast-icon">${getToastIcon(type)}</span>
    <span class="toast-message">${message}</span>
  `;

  toastContainer.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  // Auto remove
  let timer = setTimeout(() => removeToast(id), duration);

  // Pause on hover
  toast.addEventListener('mouseenter', () => clearTimeout(timer));
  toast.addEventListener('mouseleave', () => {
    timer = setTimeout(() => removeToast(id), 2000);
  });

  return id;
}

function removeToast(id) {
  const toast = document.getElementById(`toast-${id}`);
  if (!toast) return;
  toast.classList.remove('show');
  toast.addEventListener('transitionend', () => toast.remove(), { once: true });
}

function getToastIcon(type) {
  switch (type) {
    case 'success':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
    case 'error':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
    case 'warning':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12.01" y2="9"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
    default:
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12.01" y2="16"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';
  }
}

/**
 * Focus trap para modals/sheets (acessibilidade)
 */
function trapFocus(element) {
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  function handleTab(e) {
    if (e.key !== 'Tab') return;
    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  }

  element.addEventListener('keydown', handleTab);
  firstElement?.focus();

  return () => element.removeEventListener('keydown', handleTab);
}

/**
 * Vibração tátil para feedback de ações importantes
 */
export function vibrate(pattern = [30]) {
  if (navigator.vibrate) {
    try {
      navigator.vibrate(pattern);
    } catch (e) {
      // Ignore vibration errors (e.g., blocked by browser policy)
    }
  }
}

/**
 * Cria e mostra um bottom sheet no novo design system com focus trap
 * @param {HTMLElement|string} content - Conteúdo do sheet
 * @param {Object} options - Opções
 * @returns {Promise<HTMLElement>} Elemento do sheet
 */
export function showSheet(content, options = {}) {
  return new Promise((resolve) => {
    const backdrop = document.createElement('div');
    backdrop.className = 'sheet-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    const sheet = document.createElement('div');
    sheet.className = 'sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', options.title ? 'sheet-title' : undefined);
    const body = typeof content === 'string' ? content : (content?.outerHTML || '');
    sheet.innerHTML = `
      ${options.title ? `
        <div class="sheet-header">
          <h2 id="sheet-title" class="text-title-md">${options.title}</h2>
          <button type="button" class="btn btn-ghost btn-sm touch-comfort" data-close aria-label="Fechar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg></button>
        </div>
      ` : ''}
      <div class="sheet-content">${body}</div>
      ${options.actions ? `<div class="flex gap-3 mt-6">${options.actions}</div>` : ''}
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(sheet);

    // Prevent body scroll
    document.body.style.overflow = 'hidden';

    // Animate in
    requestAnimationFrame(() => {
      backdrop.classList.add('open');
      sheet.classList.add('open');
    });

    // Focus trap
    let removeFocusTrap = null;
    requestAnimationFrame(() => {
      removeFocusTrap = trapFocus(sheet);
    });

    // Close handlers
    let closed = false;
    const cleanup = () => {
      backdrop.remove();
      sheet.remove();
      document.body.style.overflow = '';
    };
    const escHandler = (e) => {
      if (e.key === 'Escape') close();
    };
    const close = () => {
      if (closed) return;
      closed = true;
      if (removeFocusTrap) removeFocusTrap();
      document.removeEventListener('keydown', escHandler);
      backdrop.classList.remove('open');
      sheet.classList.remove('open');
      // Fallback para prefers-reduced-motion (transitionend pode não disparar)
      backdrop.addEventListener('transitionend', cleanup, { once: true });
      setTimeout(cleanup, 450);
      options.onClose?.();
    };
    sheet.close = close;

    backdrop.addEventListener('click', close);
    sheet.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', close));

    if (options.closeOnEscape !== false) {
      document.addEventListener('keydown', escHandler);
    }

    // Vibrate on open
    vibrate([20]);

    resolve(sheet);
  });
}

/**
 * Cria um Card no novo design system
 * @param {Object} options - Opções do card
 * @returns {HTMLElement} Elemento do card
 */
export function createCard(options = {}) {
  const {
    variant = 'elevated', // 'elevated' | 'outlined' | 'filled' | 'interactive'
    title = '',
    subtitle = '',
    badge = '',
    children = '',
    className = '',
    onClick = null,
  } = options;

  const card = document.createElement('article');
  const variantesValidas = ['elevated', 'outlined', 'filled', 'interactive'];
  const classes = ['card', `card-${variantesValidas.includes(variant) ? variant : 'elevated'}`];

  if (className) classes.push(className);

  card.className = classes.join(' ');
  card.setAttribute('role', onClick ? 'button' : 'region');
  if (onClick) card.setAttribute('tabindex', '0');

  let headerHtml = '';
  if (title || badge) {
    headerHtml = `
      <div class="card-header">
        ${title || subtitle ? `
          <div>
            ${title ? `<h3 class="card-title">${title}</h3>` : ''}
            ${subtitle ? `<p class="card-subtitle">${subtitle}</p>` : ''}
          </div>
        ` : ''}
        ${badge ? `<span class="card-badge">${badge}</span>` : ''}
      </div>
    `;
  }

  const contentHtml = children || (typeof children === 'string' ? children : '');

  card.innerHTML = `
    ${headerHtml}
    <div class="card-content">${contentHtml}</div>
    ${options.actions ? `<div class="card-actions">${options.actions}</div>` : ''}
  `;

  if (onClick) {
    card.addEventListener('click', onClick);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick();
      }
    });
  }

  return card;
}

/**
 * Cria um Card para o header de seção
 */
export function createSectionHeader(options = {}) {
  return createCard({
    variant: 'elevated',
    title: options.title,
    subtitle: options.subtitle,
    badge: options.badge,
    className: 'mb-6',
  });
}

/**
 * Cria um Card interativo (para botões grandes de ação)
 */
export function createActionCard(options = {}) {
  return createCard({
    variant: 'interactive',
    title: options.title,
    subtitle: options.subtitle,
    children: options.content,
    badge: options.badge,
    onClick: options.onClick,
    className: 'mb-4',
  });
}

/**
 * Mostra loading overlay no novo design system
 */
export function showLoading(message = 'Carregando...') {
  const overlay = document.createElement('div');
  overlay.className = 'loading-overlay';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-live', 'polite');
  overlay.innerHTML = `
    <div class="card card-elevated loading-card">
      <div class="spinner" aria-hidden="true"></div>
      <p class="text-body">${message}</p>
    </div>
  `;
  overlay.id = 'loading-overlay';
  document.body.appendChild(overlay);
  return () => overlay.remove();
}

/**
 * Formata moeda BRL
 */
export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
}

/**
 * Formata número com locale pt-BR
 */
export function formatNumber(value, decimals = 2) {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value || 0);
}

/**
 * Formata data pt-BR
 */
export function formatDate(date) {
  // Datas ISO "YYYY-MM-DD" são interpretadas como locais (evita erro de fuso)
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const [ano, mes, dia] = date.split('-').map(Number);
    return new Intl.DateTimeFormat('pt-BR').format(new Date(ano, mes - 1, dia));
  }
  return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
}

/**
 * Escapa texto para inserção segura em HTML
 */
export function escapeHtml(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

/**
 * Gera ID único
 */
export function generateId(prefix = 'ID') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Debounce function
 */
export function debounce(fn, delay) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Share API (se suportado)
 */
export async function shareData(data) {
  if (navigator.share) {
    try {
      await navigator.share(data);
      return true;
    } catch (err) {
      if (err.name !== 'AbortError') console.error('Share failed:', err);
    }
  }
  return false;
}

/**
 * Copia texto para clipboard
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copiado!', 'success');
    return true;
  } catch (err) {
    console.error('Copy failed:', err);
    showToast('Erro ao copiar', 'error');
    return false;
  }
}

/**
 * Detecta se está offline
 */
export function isOnline() {
  return navigator.onLine;
}

/**
 * Inicializa listeners de online/offline
 */
export function initOnlineListener(onOnline, onOffline) {
  window.addEventListener('online', () => {
    showToast('Você está online novamente', 'success');
    onOnline?.();
  });
  window.addEventListener('offline', () => {
    showToast('Você está offline - dados salvos localmente', 'warning');
    onOffline?.();
  });
}