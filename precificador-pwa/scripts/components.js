/* ============================================================
   PRECIFICADOR DA DANIELLE — UI COMPONENTS
   Toast, Modal, Sheet, Loading, etc.
   ============================================================ */

const toastContainer = document.getElementById('toast-container');
let toastId = 0;

/**
 * Mostra um toast (snackbar)
 * @param {string} message - Mensagem
 * @param {'success'|'error'|'warning'|'info'} type - Tipo
 * @param {number} duration - Duração em ms (default 4000)
 */
export function showToast(message, type = 'info', duration = 4000) {
  const id = ++toastId;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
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
  const timer = setTimeout(() => removeToast(id), duration);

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
    case 'success': return '✓';
    case 'error': return '✕';
    case 'warning': return '⚠';
    default: return 'ℹ';
  }
}

/**
 * Cria e mostra um bottom sheet
 * @param {HTMLElement} content - Conteúdo do sheet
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
    sheet.innerHTML = `
      ${options.title ? `<h2 id="sheet-title" class="text-title-md mb-4">${options.title}</h2>` : ''}
      <div class="sheet-content">${content.outerHTML || content}</div>
      ${options.actions ? `<div class="sheet-actions flex gap-3 mt-6">${options.actions}</div>` : ''}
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

    // Close handlers
    const close = () => {
      backdrop.classList.remove('open');
      sheet.classList.remove('open');
      backdrop.addEventListener('transitionend', () => {
        backdrop.remove();
        sheet.remove();
        document.body.style.overflow = '';
      }, { once: true });
    };

    backdrop.addEventListener('click', close);
    sheet.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', close));

    if (options.closeOnEscape !== false) {
      document.addEventListener('keydown', function escHandler(e) {
        if (e.key === 'Escape') {
          close();
          document.removeEventListener('keydown', escHandler);
        }
      });
    }

    resolve(sheet);
  });
}

/**
 * Mostra loading overlay
 */
export function showLoading(message = 'Carregando...') {
  const overlay = document.createElement('div');
  overlay.className = 'fixed inset-0 bg-black/30 flex items-center justify-center z-[2000]';
  overlay.innerHTML = `
    <div class="bg-primary rounded-lg p-6 flex flex-col items-center gap-4 min-w-[200px]">
      <div class="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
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
  return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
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
 * Vibração tátil (se suportado)
 */
export function vibrate(pattern = [50]) {
  if (navigator.vibrate) {
    navigator.vibrate(pattern);
  }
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
    showToast('Você está offline — dados salvos localmente', 'warning');
    onOffline?.();
  });
}