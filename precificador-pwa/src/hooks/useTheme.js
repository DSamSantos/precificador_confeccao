import { effect } from '@preact/signals';

/**
 * Theme modes: 'auto' | 'light' | 'dark'
 * Persists to localStorage, applies via data-color-mode on <html>
 */
const THEME_KEY = 'precificador-furrow-color-mode';
const VALID_MODES = ['auto', 'light', 'dark'];

function applyColorMode(mode) {
  const html = document.documentElement;
  if (mode === 'auto') {
    html.removeAttribute('data-color-mode');
  } else if (VALID_MODES.includes(mode)) {
    html.setAttribute('data-color-mode', mode);
  }
}

function getSavedMode() {
  const saved = localStorage.getItem(THEME_KEY);
  return VALID_MODES.includes(saved) ? saved : 'auto';
}

// Initialize on module load (before any render)
applyColorMode(getSavedMode());

// Reactive signal for current mode (for UI binding)
import { signal } from '@preact/signals';
export const colorMode = signal(getSavedMode());

// Sync signal changes to DOM + localStorage
effect(() => {
  const mode = colorMode.value;
  applyColorMode(mode);
  localStorage.setItem(THEME_KEY, mode);
});

// Public API
export function useTheme() {
  return {
    mode: colorMode,
    setMode: (mode) => { if (VALID_MODES.includes(mode)) colorMode.value = mode; },
    toggle: () => {
      const modes = ['light', 'dark'];
      const current = colorMode.value;
      const idx = modes.indexOf(current);
      colorMode.value = idx >= 0 ? modes[1 - idx] : 'light';
    },
    VALID_MODES
  };
}

// Auto-detect system preference changes when in 'auto' mode
if (typeof window !== 'undefined') {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', () => {
    if (colorMode.value === 'auto') {
      // Force re-apply to pick up new system preference
      applyColorMode('auto');
    }
  });
}