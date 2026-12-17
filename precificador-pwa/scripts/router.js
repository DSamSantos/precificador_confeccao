/* ============================================================
   PRECIFICADOR DA DANIELLE — ROUTER
   Hash-based router simples com transições de tela
   ============================================================ */

const routes = {
  '/': 'screen-1',
  '/precificar': 'screen-1',
  '/materiais': 'screen-2',
  '/trabalho': 'screen-3',
  '/cadastros': 'cadastros',
  '/historico': 'historico',
  '/config': 'config',
};

const screens = {
  'screen-1': document.getElementById('screen-1'),
  'screen-2': document.getElementById('screen-2'),
  'screen-3': document.getElementById('screen-3'),
  'cadastros': document.getElementById('cadastros'),
  'historico': document.getElementById('historico'),
  'config': document.getElementById('config'),
};

let currentScreen = 'screen-1';
let transitioning = false;

function getScreenElement(screenId) {
  return screens[screenId];
}

function showScreen(screenId, direction = 'forward') {
  if (transitioning) return Promise.resolve();
  const targetScreen = getScreenElement(screenId);
  const currentScreenEl = getScreenElement(currentScreen);

  if (!targetScreen || targetScreen === currentScreenEl) return Promise.resolve();

  transitioning = true;

  return new Promise((resolve) => {
    // Prepara tela de destino
    targetScreen.classList.remove('exiting', 'exiting-reverse', 'entering-reverse');
    targetScreen.classList.add('active');

    if (direction === 'back') {
      // Animação reversa
      currentScreenEl.classList.add('exiting-reverse');
      targetScreen.classList.add('entering-reverse');

      currentScreenEl.addEventListener('animationend', function handler() {
        currentScreenEl.classList.remove('active', 'exiting-reverse');
        targetScreen.classList.remove('entering-reverse');
        currentScreenEl.removeEventListener('animationend', handler);
        currentScreen = screenId;
        transitioning = false;
        resolve();
      }, { once: true });
    } else {
      // Animação forward
      currentScreenEl.classList.add('exiting');

      currentScreenEl.addEventListener('animationend', function handler() {
        currentScreenEl.classList.remove('active', 'exiting');
        currentScreenEl.removeEventListener('animationend', handler);
        currentScreen = screenId;
        transitioning = false;
        resolve();
      }, { once: true });
    }
  });
}

function navigate(path, direction = 'forward') {
  const screenId = routes[path] || 'screen-1';
  history.pushState(null, '', path);
  return showScreen(screenId, direction);
}

function goBack() {
  history.back();
}

// Handle browser back/forward
window.addEventListener('popstate', () => {
  const path = location.pathname + location.search + location.hash;
  const screenId = routes[path] || routes['/'];
  // Determine direction based on history (simplified)
  showScreen(screenId, 'back');
});

// Initial load
function initRouter() {
  const path = location.pathname + location.search + location.hash;
  const screenId = routes[path] || routes['/'];
  showScreen(screenId);
}

// Exports
export {
  routes,
  navigate,
  goBack,
  initRouter,
  showScreen,
  currentScreen: () => currentScreen,
};