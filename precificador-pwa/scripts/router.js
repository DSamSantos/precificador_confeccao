/* ============================================================
   PRECIFICADOR DA DANIELLE — ROUTER (Glassmorphism)
   Hash-based router simples com transições de tela
   ============================================================ */

const routes = {
  '/': 'screen-inicio',
  '/inicio': 'screen-inicio',
  '/precificar': 'screen-1',
  '/materiais': 'screen-2',
  '/trabalho': 'screen-3',
  '/cadastrar': 'screen-cadastrar',
  '/historico': 'screen-historico',
  '/config': 'screen-config',
};

// Normalize hash path (remove leading #)
function getHashPath() {
  const hash = location.hash || '#';
  return hash.startsWith('#') ? hash.slice(1) : hash;
}

// Lazy screen element lookup
function getScreenElement(screenId) {
  return document.getElementById(screenId);
}

let currentScreen = 'screen-inicio';
let transitioning = false;

/** Volta ao topo ignorando o scroll-behavior: smooth do CSS. */
function resetScroll() {
  const html = document.documentElement;
  const anterior = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  html.style.scrollBehavior = anterior;
}

function showScreen(screenId, direction = 'forward') {
  console.log('[Router] showScreen:', screenId, 'direction:', direction, 'currentScreen:', currentScreen);
  if (transitioning) return Promise.resolve();
  const targetScreen = getScreenElement(screenId);
  const currentScreenEl = getScreenElement(currentScreen);

  console.log('[Router] targetScreen:', targetScreen ? targetScreen.id : 'NOT FOUND');
  console.log('[Router] currentScreenEl:', currentScreenEl ? currentScreenEl.id : 'NOT FOUND');

  if (!targetScreen || targetScreen === currentScreenEl) return Promise.resolve();

  transitioning = true;

  // Check if animations are enabled (not reduced motion)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animationDuration = prefersReducedMotion ? 0 : 300;

  return new Promise((resolve) => {
    // Prepara tela de destino e volta ao topo (nova tela começa do início)
    targetScreen.classList.remove('exiting', 'exiting-reverse', 'entering-reverse');
    targetScreen.classList.add('active');
    resetScroll();

    const cleanup = () => {
      currentScreenEl.classList.remove('active', 'exiting', 'exiting-reverse');
      targetScreen.classList.remove('entering-reverse');
      currentScreen = screenId;
      transitioning = false;
      resolve();
    };

    if (animationDuration === 0) {
      // No animations - immediate switch
      cleanup();
      return;
    }

    if (direction === 'back') {
      // Animação reversa
      currentScreenEl.classList.add('exiting-reverse');
      targetScreen.classList.add('entering-reverse');

      currentScreenEl.addEventListener('animationend', function handler() {
        currentScreenEl.removeEventListener('animationend', handler);
        cleanup();
      }, { once: true });

      // Fallback timeout
      setTimeout(cleanup, animationDuration + 100);
    } else {
      // Animação forward
      currentScreenEl.classList.add('exiting');

      currentScreenEl.addEventListener('animationend', function handler() {
        currentScreenEl.removeEventListener('animationend', handler);
        cleanup();
      }, { once: true });

      // Fallback timeout
      setTimeout(cleanup, animationDuration + 100);
    }
  });
}

function navigate(path, direction = 'forward') {
  // Normalize path - ensure it starts with /
  const normalizedPath = path.startsWith('/') ? path : '/' + path;
  const screenId = routes[normalizedPath] || 'screen-inicio';
  console.log('[Router] navigate:', normalizedPath, '->', screenId);
  history.pushState(null, '', '#' + normalizedPath);
  return showScreen(screenId, direction);
}

function goBack() {
  history.back();
}

// Handle browser back/forward
window.addEventListener('popstate', () => {
  const path = getHashPath();
  const screenId = routes[path] || routes['/'];
  // Determine direction based on history (simplified)
  showScreen(screenId, 'back');
});

// Initial load
function initRouter() {
  const path = getHashPath();
  const screenId = routes[path] || routes['/'];
  showScreen(screenId);
}

// Exports
function getCurrentScreen() {
  return currentScreen;
}

export {
  routes,
  navigate,
  goBack,
  initRouter,
  showScreen,
  getCurrentScreen,
};