import { computed } from '@preact/signals';
import { toasts, addToast as addToastStore, removeToast as removeToastStore } from '@lib/toastStore';

/**
 * Hook para exibir toasts globais.
 * Consome o signal `toasts` do toastStore e expõe API simples.
 */
export function useToast() {
  const activeToasts = computed(() => toasts.value);

  return {
    activeToasts,
    show: (message, type = 'info', duration = 4000) => addToastStore({ message, type, duration }),
    success: (msg, d) => addToastStore({ message: msg, type: 'success', duration: d }),
    error: (msg, d) => addToastStore({ message: msg, type: 'error', duration: d }),
    warning: (msg, d) => addToastStore({ message: msg, type: 'warning', duration: d }),
    info: (msg, d) => addToastStore({ message: msg, type: 'info', duration: d }),
    remove: (id) => removeToastStore(id)
  };
}
