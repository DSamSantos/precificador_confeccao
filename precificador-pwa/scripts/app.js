/* ============================================================
   PRECIFICADOR DA DANIELLE — APP BOOTSTRAP (Glassmorphism)
   Inicialização, PWA install, service worker, seed data
   ============================================================ */

import { loadFromIDB, recalculate, idb, STORES, state, notifyChange, DEFAULT_CONFIG } from './state.js';
import { initWizard, syncWizardUI, refreshWizardData } from './wizard.js';
import { initCadastrosScreen } from './cadastros.js';
import { initRouter, navigate } from './router.js';
import { showToast, initOnlineListener, vibrate, showLoading, createActionCard, formatCurrency, formatDate, escapeHtml } from './components.js';
import { hojeISO } from './domain.js';
import {
  FAIXAS_PRECO,
  filtrarHistorico,
  gerarCSVHistorico,
  mesAtualISO,
  ordenarHistorico,
  tiposDisponiveis,
} from './historico.js';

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
    { id: 'COM-001', data: '2026-09-01', insumo: 'INS-001', quantidade: 10, valor_total: 120, fornecedor: 'Fornecedor A', observacao: '' },
    { id: 'COM-002', data: '2026-09-01', insumo: 'INS-005', quantidade: 20, valor_total: 40, fornecedor: 'Fornecedor A', observacao: '' },
    { id: 'COM-003', data: '2026-09-02', insumo: 'INS-006', quantidade: 5, valor_total: 15, fornecedor: 'Fornecedor B', observacao: '' },
  ],
  [STORES.CONFIG]: [
    { id: 'config', ...DEFAULT_CONFIG },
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

    // 3. Load saved theme (before recalculate to avoid flash)
    loadSavedTheme();

    // 4. Recalculate computed values
    recalculate();

    // 5. Initialize router
    initRouter();

    // 5. Initialize wizard
    initWizard();

    // 6. Initialize dashboard/home screen
    initHomeScreen();

    // 7. Initialize footer navigation
    initFooterNav();

    // 8. Initialize other screens
    initCadastrosScreen();
    initHistoricoScreen();
    initConfigScreen();

    // 9. Setup PWA install prompt
    setupPWAInstall();

    // 10. Register service worker
    registerSW();

    // 11. Online/offline listeners
    initOnlineListener();

    // 12. Atualiza telas quando dados mudam (ex.: salvar precificação, cadastros)
    window.addEventListener('precificador:changed', () => {
      updateHomeSummary();
      updateUltimaPeca();
      renderHistorico();
      refreshWizardData();
    });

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

// ============================================================
// HOME SCREEN (Início) — Redesign Mobile-First
// ============================================================
const HOME_ACTIONS = [
  { id: 'precificar', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10" /><line x1="12" y1="6" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>', title: 'PRECIFICAR', subtitle: 'Nova peça', desc: 'Calcule o preço passo a passo', route: '/precificar' },
  { id: 'cadastrar', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>', title: 'CADASTRAR', subtitle: 'Compras / Insumos', desc: 'Tecidos, linhas, aviamentos', route: '/cadastrar' },
  { id: 'historico', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>', title: 'HISTÓRICO', subtitle: 'Ver preços anteriores', desc: 'Consulte peças precificadas', route: '/historico' },
  { id: 'config', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>', title: 'CONFIG', subtitle: 'Ajustes', desc: 'Hora, margem, regras', route: '/config' },
];

function initHomeScreen() {
  // Renderiza grid 2-col de ações rápidas
  renderHomeActions();

  // Botão Nova Peça no header
  const btnNovaPeca = document.getElementById('btn-nova-peca-inicio');
  if (btnNovaPeca) {
    btnNovaPeca.addEventListener('click', () => navigate('/precificar'));
  }

  // Botão ir para cadastros do estado vazio
  const btnIrCadastrar = document.getElementById('btn-ir-cadastrar');
  if (btnIrCadastrar) {
    btnIrCadastrar.addEventListener('click', () => navigate('/cadastrar'));
  }

  // Botão ver histórico da última peça
  const btnVerHistorico = document.getElementById('btn-ver-historico');
  if (btnVerHistorico) {
    btnVerHistorico.addEventListener('click', () => navigate('/historico'));
  }

  // Botão ir precificar (fallback)
  const btnIrPrecificar = document.getElementById('btn-ir-precificar');
  if (btnIrPrecificar) {
    btnIrPrecificar.addEventListener('click', () => navigate('/precificar'));
  }

  // Atualiza resumo carrossel e última peça
  updateHomeSummary();
  updateUltimaPeca();
}

/**
 * Renderiza grid 2-col de ações rápidas
 */
function renderHomeActions() {
  const container = document.getElementById('acoes-rapidas');
  if (!container) return;

  container.innerHTML = HOME_ACTIONS.map((action) => `
    <article class="card card-elevated card-interactive"
             tabindex="0" role="button"
             aria-label="${action.title}: ${action.desc}"
             data-action="${action.id}">
      <div class="flex items-center gap-3 mb-2 card-header-compact">
        <span class="text-title-md" aria-hidden="true">${action.icon}</span>
        <div class="flex-1 min-w-0">
          <h3 class="card-title syllable-safe">${action.title}</h3>
          <p class="card-subtitle">${action.subtitle}</p>
        </div>
      </div>
      <p class="card-content text-secondary mb-2">${action.desc}</p>
    </article>
  `).join('');

  // Event listeners para cada action card
  container.querySelectorAll('[data-action]').forEach((card) => {
    const actionId = card.dataset.action;
    const action = HOME_ACTIONS.find((a) => a.id === actionId);
    if (action) {
      card.addEventListener('click', () => {
        vibrate([30]); // Haptic feedback
        navigate(action.route);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          vibrate([30]);
          navigate(action.route);
        }
      });
    }
  });
}

/**
 * Atualiza o resumo rápido (carrossel) na tela inicial
 */
function updateHomeSummary() {
  const { data } = state;

  document.getElementById('resumo-insumos').textContent = data.insumos.filter((i) => i.ativo === 'S').length;
  document.getElementById('resumo-tipos').textContent = data.tipos.filter((t) => t.ativo === 'S').length;

  const ultimaCompra = [...data.compras].sort(
    (a, b) =>
      String(b.data || '').localeCompare(String(a.data || '')) ||
      String(b.id || '').localeCompare(String(a.id || ''))
  )[0];
  document.getElementById('resumo-ultima-compra').textContent = ultimaCompra ? formatDate(ultimaCompra.data) : '-';

  document.getElementById('resumo-pecas').textContent = data.historico.length;
}

/**
 * Atualiza card da última peça precificada
 */
function updateUltimaPeca() {
  const { data } = state;
  const ultimaPecaEl = document.getElementById('ultima-peca');
  const emptyStateEl = document.getElementById('empty-state');

  if (data.historico.length > 0) {
    const ultima = ordenarHistorico(data.historico)[0];
    document.getElementById('ultima-peca-tipo').textContent = `${ultima.tipo} · ${ultima.tamanho} · ${ultima.qtd} un`;
    document.getElementById('ultima-peca-preco').textContent = formatCurrency(ultima.preco_sugerido);
    if (ultimaPecaEl) ultimaPecaEl.style.display = 'block';
    if (emptyStateEl) emptyStateEl.style.display = 'none';
  } else {
    if (ultimaPecaEl) ultimaPecaEl.style.display = 'none';
    if (emptyStateEl) emptyStateEl.style.display = 'block';
  }
}

// ============================================================
// FOOTER NAVIGATION
// ============================================================
function initFooterNav() {
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.nav;
      const routes = {
        'inicio': '/inicio',
        'precificar': '/precificar',
        'cadastrar': '/cadastrar',
        'historico': '/historico',
      };
      if (routes[target]) navigate(routes[target]);
    });
  });
}

// ============================================================
// HISTÓRICO SCREEN — Com Filtros e Ações
// ============================================================
let historicoFilter = 'todos';
let historicoTipo = '';
let historicoFaixa = '';

function initHistoricoScreen() {
  renderHistorico();
  initHistoricoFilters();

  // Botão exportar
  const btnExport = document.getElementById('btn-export-historico');
  if (btnExport) {
    btnExport.addEventListener('click', exportHistorico);
  }
}

function initHistoricoFilters() {
  const filterContainer = document.getElementById('historico-filtros');
  if (!filterContainer) return;

  // Preenche as opções de faixa de preço
  const faixaSelect = document.getElementById('filtro-faixa');
  if (faixaSelect) {
    faixaSelect.innerHTML = '<option value="">Todas as faixas</option>' +
      FAIXAS_PRECO.map((f) => `<option value="${f.id}">${escapeHtml(f.label)}</option>`).join('');
    faixaSelect.addEventListener('change', () => {
      historicoFaixa = faixaSelect.value;
      renderHistorico();
    });
  }

  const tipoSelect = document.getElementById('filtro-tipo');
  if (tipoSelect) {
    tipoSelect.addEventListener('change', () => {
      historicoTipo = tipoSelect.value;
      renderHistorico();
    });
  }

  filterContainer.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      historicoFilter = chip.dataset.filter;
      // Update visual state
      filterContainer.querySelectorAll('.filter-chip').forEach((c) => {
        c.classList.toggle('active', c.dataset.filter === historicoFilter);
        c.setAttribute('aria-pressed', String(c.dataset.filter === historicoFilter));
      });
      atualizarFiltrosDetalhe();
      renderHistorico();
    });
  });

  atualizarFiltrosDetalhe();
}

/** Mostra/oculta os selects de Tipo e Faixa conforme o chip ativo. */
function atualizarFiltrosDetalhe() {
  const detalhe = document.getElementById('historico-filtros-detalhe');
  const tipoWrap = document.getElementById('filtro-tipo-wrap');
  const faixaWrap = document.getElementById('filtro-faixa-wrap');
  if (!detalhe) return;

  const mostrarTipo = historicoFilter === 'tipo';
  const mostrarFaixa = historicoFilter === 'faixa';
  detalhe.hidden = !(mostrarTipo || mostrarFaixa);
  if (tipoWrap) tipoWrap.hidden = !mostrarTipo;
  if (faixaWrap) faixaWrap.hidden = !mostrarFaixa;
}

/** Atualiza as opções do select de Tipo com os tipos presentes no histórico. */
function atualizarOpcoesTipoHistorico(historico) {
  const tipoSelect = document.getElementById('filtro-tipo');
  if (!tipoSelect) return;

  const tipos = tiposDisponiveis(historico);
  if (historicoTipo && !tipos.some((t) => t.toLowerCase() === historicoTipo.toLowerCase())) {
    historicoTipo = '';
  }

  tipoSelect.innerHTML = '<option value="">Todos os tipos</option>' +
    tipos.map((t) => `<option value="${escapeHtml(t)}" ${t.toLowerCase() === historicoTipo.toLowerCase() ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('');
  tipoSelect.value = historicoTipo;
}

function renderHistorico() {
  const { historico } = state.data;
  const tbody = document.getElementById('historico-body');
  const emptyState = document.getElementById('historico-vazio');

  if (!tbody) return;

  atualizarOpcoesTipoHistorico(historico);

  const filtered = filtrarHistorico(historico, historicoFilter, {
    mesAtual: mesAtualISO(),
    tipo: historicoTipo,
    faixaId: historicoFaixa,
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    if (emptyState) {
      const temHistorico = historico.length > 0;
      const titulo = document.getElementById('historico-vazio-titulo');
      const texto = document.getElementById('historico-vazio-texto');
      if (titulo) titulo.textContent = temHistorico ? 'Nenhuma peça encontrada' : 'Nenhum preço salvo ainda';
      if (texto) {
        texto.textContent = temHistorico
          ? 'Ajuste ou limpe os filtros para ver suas peças precificadas.'
          : 'Sua primeira peça precificada aparecerá aqui automaticamente.';
      }
      emptyState.style.display = 'block';
    }
    return;
  }

  if (emptyState) emptyState.style.display = 'none';

  tbody.innerHTML = filtered.map((h) => `
    <tr data-id="${escapeHtml(h.id)}">
      <td data-label="Data">${formatDate(h.data)}</td>
      <td data-label="Tipo"><span class="text-caption font-semibold text-brand">${escapeHtml(h.tipo)}</span></td>
      <td data-label="Tam" class="text-center">${escapeHtml(h.tamanho)}</td>
      <td data-label="Qtd" class="text-center">${escapeHtml(h.qtd)}</td>
      <td data-label="Base" class="text-right">${formatCurrency(h.preco_base)}</td>
      <td data-label="Sugerido" class="text-right">${formatCurrency(h.preco_sugerido)}</td>
      <td data-label="Total" class="text-right"><strong style="color: var(--color-text-brand);">${formatCurrency(h.total)}</strong></td>
      <td data-label="Ações" class="text-center">
        <div class="flex gap-1 justify-center">
          <button type="button" class="btn btn-ghost btn-sm touch-comfort" data-action="editar" data-id="${escapeHtml(h.id)}" aria-label="Editar ${escapeHtml(h.tipo)} ${escapeHtml(h.tamanho)}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg></button>
          <button type="button" class="btn btn-ghost btn-sm touch-comfort" data-action="duplicar" data-id="${escapeHtml(h.id)}" aria-label="Duplicar ${escapeHtml(h.tipo)} ${escapeHtml(h.tamanho)}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg></button>
          <button type="button" class="btn btn-ghost btn-sm touch-comfort" data-action="excluir" data-id="${escapeHtml(h.id)}" aria-label="Excluir ${escapeHtml(h.tipo)} ${escapeHtml(h.tamanho)}" style="color: var(--color-error-500);"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg></button>
        </div>
      </td>
    </tr>
  `).join('');

  // Bind action buttons
  tbody.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      handleHistoricoAction(action, id);
    });
  });
}

async function handleHistoricoAction(action, id) {
  const { historico } = state.data;
  const item = historico.find((h) => h.id === id);
  if (!item) return;

  switch (action) {
    case 'editar':
      // Preencher wizard com dados do histórico e navegar para precificar
      populateWizardFromHistorico(item);
      await navigate('/precificar');
      showToast('Dados carregados para edição', 'info');
      break;
    case 'duplicar':
      // Criar novo item baseado no histórico
      const novo = { ...item, id: `PRC-${Date.now()}`, data: hojeISO() };
      await idb.put(STORES.HISTORICO, novo);
      state.data.historico = [novo, ...state.data.historico];
      window.dispatchEvent(new CustomEvent('precificador:changed'));
      showToast('Peça duplicada!', 'success');
      break;
    case 'excluir':
      if (confirm(`Excluir "${item.tipo} ${item.tamanho}" do histórico?`)) {
        await idb.delete(STORES.HISTORICO, id);
        state.data.historico = state.data.historico.filter((h) => h.id !== id);
        window.dispatchEvent(new CustomEvent('precificador:changed'));
        showToast('Peça excluída', 'success');
      }
      break;
  }
}

/**
 * Preenche o wizard com dados do histórico para edição
 */
function populateWizardFromHistorico(item) {
  const minhaHora = state.data.config.valor_hora_base || 15;
  const dificuldadePorMargem = (margem) => {
    if (margem <= 0.30) return 'facil';
    if (margem <= 0.40) return 'medio';
    return 'alto';
  };

  // O histórico não guarda a lista de materiais; restaura parâmetros e horas.
  state.wizard = {
    currentStep: 1,
    step1: { tipo: '', tamanho: '', quantidade: item.qtd || 1 },
    step2: { materiais: [] },
    step3: {
      horas: minhaHora > 0 ? (Number(item.mao_de_obra) || 0) / minhaHora : 0,
      minhaHora,
      dificuldade: dificuldadePorMargem(Number(item.margem_lucro) || 0),
      margemLucroOverride: Number(item.margem_lucro) || null,
      margemExtra: Number(item.margem_extra) || 0,
    },
  };

  // Set step 1 values
  const tipo = state.data.tipos.find((t) => t.nome === item.tipo);
  const tamanho = state.data.tamanhos.find((t) => t.tamanho === item.tamanho);
  if (tipo) state.wizard.step1.tipo = tipo.id;
  if (tamanho) state.wizard.step1.tamanho = tamanho.tamanho;

  syncWizardUI();
  recalculate();
  notifyChange('wizard');
}

/**
 * Exporta histórico para CSV
 */
async function exportHistorico() {
  const { historico } = state.data;

  if (historico.length === 0) {
    showToast('Nenhum dado para exportar', 'warning');
    return;
  }

  // BOM para o Excel reconhecer UTF-8 (acentos e R$)
  const csv = `\uFEFF${gerarCSVHistorico(historico)}`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `historico-precificador-${hojeISO()}.csv`;
  a.click();
  URL.revokeObjectURL(url);

  showToast('Histórico exportado!', 'success');
}

// ============================================================
// CONFIG SCREEN
// ============================================================
function initConfigScreen() {
  // Load config values
  loadConfigValues();
  renderRegrasLucro();

  // Theme selector
  initThemeSelector();

  // Config inputs
  const configHora = document.getElementById('config-hora');
  const configRegra = document.getElementById('config-regra');
  const configMin = document.getElementById('config-min');

  if (configHora) {
    configHora.addEventListener('change', async () => {
      const valor = parseFloat(configHora.value) || DEFAULT_CONFIG.valor_hora_base;
      state.data.config.valor_hora_base = valor;
      state.data.config.id = 'config';
      await idb.put(STORES.CONFIG, { id: 'config', ...state.data.config });
      state.wizard.step3.minhaHora = valor;
      recalculate();
      window.dispatchEvent(new CustomEvent('precificador:changed'));
      showToast('Hora atualizada', 'success');
    });
  }

  if (configRegra) {
    configRegra.addEventListener('change', async () => {
      state.data.config.regra_valor_insumo = configRegra.value === 'ultimo' ? 'ultimo' : 'maior';
      state.data.config.id = 'config';
      await idb.put(STORES.CONFIG, { id: 'config', ...state.data.config });
      window.dispatchEvent(new CustomEvent('precificador:changed'));
      showToast('Regra atualizada', 'success');
    });
  }

  if (configMin) {
    configMin.addEventListener('change', async () => {
      state.data.config.valor_min_peca = Math.max(0, parseFloat(configMin.value) || 0);
      state.data.config.id = 'config';
      await idb.put(STORES.CONFIG, { id: 'config', ...state.data.config });
      recalculate();
      window.dispatchEvent(new CustomEvent('precificador:changed'));
      showToast('Piso atualizado', 'success');
    });
  }

  // Restaurar padrões
  const btnRestore = document.getElementById('btn-restaurar-padroes');
  if (btnRestore) {
    btnRestore.addEventListener('click', restoreDefaults);
  }
}

function loadConfigValues() {
  const { config } = state.data;
  const hora = document.getElementById('config-hora');
  const regra = document.getElementById('config-regra');
  const min = document.getElementById('config-min');
  if (hora) hora.value = config.valor_hora_base ?? DEFAULT_CONFIG.valor_hora_base;
  if (regra) regra.value = config.regra_valor_insumo || 'maior';
  if (min) min.value = config.valor_min_peca ?? 0;
}

function renderRegrasLucro() {
  const { reguaMargem } = state.data;
  const tbody = document.getElementById('regras-lucro-body');
  if (!tbody) return;

  tbody.innerHTML = reguaMargem.map((r) => `
    <tr>
      <td data-label="Nível">${r.nivel}</td>
      <td data-label="Fator Máx" class="text-center">${r.fatorMax}</td>
      <td data-label="Margem Lucro %" class="text-center">${(r.margemLucro * 100).toFixed(0)}%</td>
    </tr>
  `).join('');
}

async function restoreDefaults() {
  // Deleta config e re-seed (somente config é restaurada)
  await idb.delete(STORES.CONFIG, 'config');
  await seedDatabase();
  state.data.config = { id: 'config', ...DEFAULT_CONFIG };
  await idb.put(STORES.CONFIG, { id: 'config', ...state.data.config });
  state.wizard.step3.minhaHora = DEFAULT_CONFIG.valor_hora_base;
  loadConfigValues();
  renderRegrasLucro();
  recalculate();
  window.dispatchEvent(new CustomEvent('precificador:changed'));
  showToast('Padrões restaurados!', 'success');
}

/**
 * Inicializa seletor de tema
 */
function initThemeSelector() {
  const themeSelect = document.getElementById('config-tema');
  const modeSelect = document.getElementById('config-modo');
  
  if (!themeSelect) return;

  // Carrega tema salvo
  const savedTheme = localStorage.getItem('theme') || 'axe-original';
  themeSelect.value = savedTheme;
  applyTheme(savedTheme);

  // Carrega modo de cor salvo
  const savedMode = localStorage.getItem('theme-mode') || 'auto';
  if (modeSelect) {
    modeSelect.value = savedMode;
    applyThemeMode(savedMode);
  }

  themeSelect.addEventListener('change', async () => {
    const newTheme = themeSelect.value;
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme);
    showToast(`Tema alterado para: ${themeSelect.options[themeSelect.selectedIndex].text}`, 'success');
    vibrate([20]);
  });

  if (modeSelect) {
    modeSelect.addEventListener('change', () => {
      const newMode = modeSelect.value;
      localStorage.setItem('theme-mode', newMode);
      applyThemeMode(newMode);
      showToast(`Modo de cor: ${modeSelect.options[modeSelect.selectedIndex].text}`, 'success');
      vibrate([20]);
    });
  }
}

/**
 * Aplica tema ao documento
 */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  // Atualiza meta theme-color para PWA
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) metaThemeColor.setAttribute('content', '#C45A2A');
}

/**
 * Aplica modo de cor (light/dark/auto)
 */
function applyThemeMode(mode) {
  const html = document.documentElement;
  if (mode === 'auto') {
    html.removeAttribute('data-color-mode');
  } else {
    html.setAttribute('data-color-mode', mode);
  }
}

/**
 * Carrega tema e modo salvos na inicialização
 */
function loadSavedTheme() {
  const savedTheme = localStorage.getItem('theme') || 'axe-original';
  applyTheme(savedTheme);
  
  const savedMode = localStorage.getItem('theme-mode') || 'auto';
  applyThemeMode(savedMode);
}

// ============================================================
// PWA INSTALL PROMPT
// ============================================================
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
    showToast('App instalado!', 'success');
  });
}

function showInstallButton() {
  if (document.getElementById('install-banner')) return;

  const banner = document.createElement('div');
  banner.id = 'install-banner';
  banner.style.cssText = 'position:fixed;left:1rem;right:1rem;bottom:5.5rem;z-index:60;max-width:24rem;margin-left:auto;';
  banner.innerHTML = `
    <div class="card card-elevated card-outlined">
      <div class="flex items-start gap-3">
        <div class="flex-1">
          <p class="text-label font-semibold">Instalar App</p>
          <p class="text-caption text-secondary">Adicione à tela inicial para usar offline</p>
        </div>
        <button id="btn-install" class="btn btn-primary btn-sm">Instalar</button>
        <button id="btn-dismiss" class="btn btn-ghost btn-sm touch-comfort" aria-label="Dispensar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg></button>
      </div>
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

// ============================================================
// SERVICE WORKER REGISTRATION
// ============================================================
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