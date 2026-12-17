/* ============================================================
   PRECIFICADOR DA DANIELLE — APP BOOTSTRAP
   Inicialização, PWA install, service worker, seed data
   ============================================================ */

import { loadFromIDB, recalculate, idb, STORES, state } from './state.js';
import { initWizard } from './wizard.js';
import { initRouter } from './router.js';
import { showToast, initOnlineListener, vibrate } from './components.js';

// ============================================================
// SEED DATA — Migração do seed.py
// ============================================================
const SEED_DATA = {
  [STORES.INSUMOS]: [
    { id: 'INS-001', nome: 'Tecido Voal 100% algodão', categoria: 'Tecido', unidade: 'm', ativo: 'S' },
    { id: 'INS-002', nome: 'Tecido Oxford', categoria: 'Tecido', unidade: 'm', ativo: 'S' },
    { id: 'INS-003', nome: 'Tecido Cetim', categoria: 'Tecido', unidade: 'm', ativo: 'S' },
    { id: 'INS-004', nome: 'Renda Guipir', categoria: 'Aviamento', unidade: 'm', ativo: 'S' },
    { id: 'INS-005', nome: 'Linha de Costura', categoria: 'Linha', unidade: 'un', ativo: 'S' },
    { id: 'INS-006', nome: 'Elástico 2cm', categoria: 'Elástico', unidade: 'm', ativo: 'S' },
    { id: 'INS-007', nome: 'Fita de Viés', categoria: 'Aviamento', unidade: 'm', ativo: 'S' },
    { id: 'INS-008', nome: 'Botões', categoria: 'Aviamento', unidade: 'un', ativo: 'S' },
    { id: 'INS-009', nome: 'Colchetes', categoria: 'Aviamento', unidade: 'un', ativo: 'S' },
    { id: 'INS-010', nome: 'Pérolas', categoria: 'Aviamento', unidade: 'un', ativo: 'S' },
  ],
  [STORES.TIPOS]: [
    { id: 'TIP-001', nome: 'Ração', descricao: 'Roupas simples, sem muitos detalhes, geralmente brancas.', ativo: 'S' },
    { id: 'TIP-002', nome: 'Festa', descricao: 'Roupas detalhadas, tecidos e acabamentos rebuscados.', ativo: 'S' },
    { id: 'TIP-003', nome: 'Santo', descricao: 'Roupas para médium; tecidos refinados, sobreposições e acabamentos rebuscados.', ativo: 'S' },
  ],
  [STORES.TAMANHOS]: [
    { id: 'TAM-001', tamanho: 'PP', faixa_etaria: 'Bebê', ordem: 1 },
    { id: 'TAM-002', tamanho: 'P', faixa_etaria: 'Criança', ordem: 2 },
    { id: 'TAM-003', tamanho: 'M', faixa_etaria: 'Criança', ordem: 3 },
    { id: 'TAM-004', tamanho: 'G', faixa_etaria: 'Adulto', ordem: 4 },
    { id: 'TAM-005', tamanho: 'GG', faixa_etaria: 'Adulto', ordem: 5 },
  ],
  [STORES.PADRONIZACAO]: [
    { id: 'PAD-001', tipo: 'Ração', tamanho: 'PP', horas_estimadas: 1.5, fator_dificuldade: 1.0, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Ração-PP' },
    { id: 'PAD-002', tipo: 'Ração', tamanho: 'P', horas_estimadas: 2.0, fator_dificuldade: 1.0, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Ração-P' },
    { id: 'PAD-003', tipo: 'Ração', tamanho: 'M', horas_estimadas: 2.5, fator_dificuldade: 1.1, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Ração-M' },
    { id: 'PAD-004', tipo: 'Ração', tamanho: 'G', horas_estimadas: 3.0, fator_dificuldade: 1.2, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Ração-G' },
    { id: 'PAD-005', tipo: 'Ração', tamanho: 'GG', horas_estimadas: 3.5, fator_dificuldade: 1.3, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Ração-GG' },
    { id: 'PAD-006', tipo: 'Festa', tamanho: 'PP', horas_estimadas: 3.0, fator_dificuldade: 1.2, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Festa-PP' },
    { id: 'PAD-007', tipo: 'Festa', tamanho: 'P', horas_estimadas: 4.0, fator_dificuldade: 1.3, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Festa-P' },
    { id: 'PAD-008', tipo: 'Festa', tamanho: 'M', horas_estimadas: 5.0, fator_dificuldade: 1.4, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Festa-M' },
    { id: 'PAD-009', tipo: 'Festa', tamanho: 'G', horas_estimadas: 6.0, fator_dificuldade: 1.5, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Festa-G' },
    { id: 'PAD-010', tipo: 'Festa', tamanho: 'GG', horas_estimadas: 7.0, fator_dificuldade: 1.6, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Festa-GG' },
    { id: 'PAD-011', tipo: 'Santo', tamanho: 'PP', horas_estimadas: 5.0, fator_dificuldade: 1.5, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Santo-PP' },
    { id: 'PAD-012', tipo: 'Santo', tamanho: 'P', horas_estimadas: 6.5, fator_dificuldade: 1.7, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Santo-P' },
    { id: 'PAD-013', tipo: 'Santo', tamanho: 'M', horas_estimadas: 8.0, fator_dificuldade: 1.9, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Santo-M' },
    { id: 'PAD-014', tipo: 'Santo', tamanho: 'G', horas_estimadas: 9.5, fator_dificuldade: 2.1, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Santo-G' },
    { id: 'PAD-015', tipo: 'Santo', tamanho: 'GG', horas_estimadas: 11.0, fator_dificuldade: 2.4, observacao: 'Padrão inicial ajustável pela costureira', chave: 'Santo-GG' },
  ],
  [STORES.COMPRAS]: [
    { id: 'COM-001', data: '2026-09-01', insumo: 'Tecido Voal 100% algodão', quantidade: 10, valor_total: 120, fornecedor: 'Fornecedor A', observacao: '' },
    { id: 'COM-002', data: '2026-09-01', insumo: 'Linha de Costura', quantidade: 20, valor_total: 40, fornecedor: 'Fornecedor A', observacao: '' },
    { id: 'COM-003', data: '2026-09-02', insumo: 'Elástico 2cm', quantidade: 5, valor_total: 15, fornecedor: 'Fornecedor B', observacao: '' },
  ],
  [STORES.CONFIG]: [
    { id: 'config', chave: 'valor_hora_base', valor: 15.0, descricao: 'Valor da hora de mão de obra (R$)' },
    { id: 'config', chave: 'regra_valor_insumo', valor: 'maior', descricao: 'maior preço pago ou último (maior|ultimo)' },
    { id: 'config', chave: 'valor_min_peca', valor: 0.0, descricao: 'Piso mínimo por peça (R$)' },
  ],
  [STORES.REGUA_MARGEM]: [
    { id: 'RM-001', nivel: 'Fácil', fatorMax: 1.0, margemLucro: 0.30 },
    { id: 'RM-002', nivel: 'Médio', fatorMax: 1.5, margemLucro: 0.40 },
    { id: 'RM-003', nivel: 'Alto', fatorMax: 99, margemLucro: 0.50 },
  ],
  [STORES.HISTORICO]: [
    { id: 'PRC-001', data: '2026-09-01', tipo: 'Festa', tamanho: 'M', faixa_etaria: 'Criança', qtd: 1, custo_insumos: 35, mao_de_obra: 75, fator: 1.4, subtotal: 154, margem_lucro: 0.40, preco_base: 215.60, margem_extra: 0.10, preco_sugerido: 237.16, total: 237.16 },
  ],
};

// ============================================================
// INITIALIZATION
// ============================================================
async function initApp() {
  console.log('[App] Inicializando Precificador da Danielle...');

  // Show loading
  const hideLoading = showLoading('Carregando dados...');

  try {
    // 1. Seed database if empty
    await seedDatabase();

    // 2. Load data from IndexedDB
    await loadFromIDB();

    // 3. Recalculate computed values
    recalculate();

    // 4. Initialize router
    initRouter();

    // 5. Initialize wizard
    initWizard();

    // 6. Setup PWA install prompt
    setupPWAInstall();

    // 7. Register service worker
    registerSW();

    // 8. Online/offline listeners
    initOnlineListener();

    // 9. Vibrate on load (feedback tátil)
    vibrate([30]);

    hideLoading();
    showToast('Bem-vinda, Danielle! ✨', 'success');

    console.log('[App] Inicialização completa');
  } catch (err) {
    hideLoading();
    console.error('[App] Erro na inicialização:', err);
    showToast('Erro ao carregar app', 'error');
  }
}

/**
 * Popula IndexedDB com seed data se vazio
 */
async function seedDatabase() {
  const storeNames = Object.keys(SEED_DATA);

  for (const storeName of storeNames) {
    const count = await idb.getAll(storeName);
    if (count.length === 0) {
      console.log(`[App] Seeding ${storeName}...`);
      for (const item of SEED_DATA[storeName]) {
        await idb.put(storeName, item);
      }
    }
  }
}

/**
 * PWA Install Prompt
 */
let deferredPrompt = null;

function setupPWAInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    showInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    console.log('[PWA] App installed');
    deferredPrompt = null;
    hideInstallButton();
    showToast('App instalado! 🎉', 'success');
  });
}

function showInstallButton() {
  // Create install banner
  if (document.getElementById('install-banner')) return;

  const banner = document.createElement('div');
  banner.id = 'install-banner';
  banner.className = 'fixed bottom-20 left-4 right-4 md:left-auto md:right-4 md:bottom-24 max-w-sm bg-primary rounded-lg shadow-4 p-4 z-50 animate-slide-up';
  banner.innerHTML = `
    <div class="flex items-start gap-3">
      <div class="w-10 h-10 rounded-lg bg-brand-100 flex items-center justify-center flex-shrink-0">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-brand-500">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      </div>
      <div class="flex-1">
        <p class="text-label font-medium">Instalar App</p>
        <p class="text-caption text-secondary">Adicione à tela inicial para usar offline</p>
      </div>
      <button id="btn-install" class="btn btn-sm btn-primary">Instalar</button>
      <button id="btn-dismiss" class="btn btn-sm btn-ghost" aria-label="Dispensar">✕</button>
    </div>
  `;

  document.body.appendChild(banner);

  document.getElementById('btn-install').addEventListener('click', installApp);
  document.getElementById('btn-dismiss').addEventListener('click', () => {
    banner.remove();
  });
}

function hideInstallButton() {
  const banner = document.getElementById('install-banner');
  if (banner) banner.remove();
}

async function installApp() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome === 'accepted') {
    showToast('Instalando...', 'info');
  }
  deferredPrompt = null;
  hideInstallButton();
}

/**
 * Service Worker Registration
 */
function registerSW() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
      .then((reg) => {
        console.log('[SW] Registered:', reg.scope);
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              showToast('Nova versão disponível!', 'info');
            }
          });
        });
      })
      .catch((err) => console.error('[SW] Registration failed:', err));
  }
}

// ============================================================
// BOOTSTRAP
// ============================================================
document.addEventListener('DOMContentLoaded', initApp);

// Export for debugging
window.PrecificadorApp = { state, recalculate };