/**
 * Global toast store — signals para notificações temporárias.
 * Sem side effects, testável isoladamente.
 */
import { signal } from '@preact/signals';

let toastId = 0;

export const toasts = signal([]);

/**
 * Adiciona um toast e retorna seu id. Remove automaticamente após `duration` ms.
 */
export function addToast({ message, type = 'info', duration = 4000 }) {
  const id = ++toastId;
  const toast = { id, message, type, duration };
  toasts.value = [...toasts.value, toast];
  setTimeout(() => {
    removeToast(id);
  }, duration);
  return id;
}

/**
 * Remove um toast pelo id.
 */
export function removeToast(id) {
  toasts.value = toasts.value.filter(t => t.id !== id);
}

/**
 * Limpa todos os toasts.
 */
export function clearToasts() {
  toasts.value = [];
}

/** Shorthands */
export const toast = {
  success: (message, duration) => addToast({ message, type: 'success', duration }),
  error: (message, duration) => addToast({ message, type: 'error', duration }),
  warning: (message, duration) => addToast({ message, type: 'warning', duration }),
  info: (message, duration) => addToast({ message, type: 'info', duration })
};
