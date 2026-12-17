/* ============================================================
   PRECIFICADOR DA DANIELLE — APP BOOTSTRAP (Glassmorphism)
   Inicialização, PWA install, service worker, seed data
   ============================================================ */

import { loadFromIDB, recalculate, idb, STORES, state } from './state.js';
import { initWizard } from './wizard.js';
import { initRouter, navigate } from './router.js';
import { showToast, initOnlineListener, vibrate, showLoading, createActionCard, formatCurrency, formatDate } from './components.js';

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
    initCadastrarScreen();
    initHistoricoScreen();
    initConfigScreen();

    // 9. Setup PWA install prompt
    setupPWAInstall();

    // 10. Register service worker
    registerSW();

    // 11. Online/offline listeners
    initOnlineListener();

    // 12. Vibrate on load (feedback tátil)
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

// ============================================================
// HOME SCREEN (Início) — Redesign Mobile-First
// ============================================================
const HOME_ACTIONS = [
  { id: 'precificar', icon: '💰', title: 'PRECIFICAR', subtitle: 'Nova peça', desc: 'Calcule o preço passo a passo', route: '/precificar', cultural: 'Oxalá — simplicidade' },
  { id: 'cadastrar', icon: '📦', title: 'CADASTRAR', subtitle: 'Compras / Insumos', desc: 'Tecidos, linhas, aviamentos', route: '/cadastrar', cultural: 'Oxóssi — organização' },
  { id: 'historico', icon: '📋', title: 'HISTÓRICO', subtitle: 'Ver preços anteriores', desc: 'Consulte peças precificadas', route: '/historico', cultural: 'Iemanjá — memória' },
  { id: 'config', icon: '⚙️', title: 'CONFIG', subtitle: 'Ajustes', desc: 'Hora, margem, regras', route: '/config', cultural: 'Xangô — justiça' },
];

function initHomeScreen() {
  // Renderiza grid 2-col de ações rápidas
  renderHomeActions();

  // Botão Nova Peça no header
  const btnNovaPeca = document.getElementById('btn-nova-peca-inicio');
  if (btnNovaPeca) {
    btnNovaPeca.addEventListener('click', () => navigate('/precificar'));
  }

  // Botão ir precificar do estado vazio cultural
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
 * Renderiza grid 2-col de ações rápidas com badges culturais
 */
function renderHomeActions() {
  const container = document.getElementById('acoes-rapidas');
  if (!container) return;

  container.innerHTML = HOME_ACTIONS.map((action) => `
    <article class="glass-card glass-card-lg glass-card-interactive"
             tabindex="0" role="button"
             aria-label="${action.title}: ${action.desc}"
             data-action="${action.id}"
             style="min-height: 140px; display: flex; flex-direction: column;">
      <div class="glass-card-header">
        <span class="icon" style="font-size: 2.25rem; background: var(--glass-bg-hover-card);">${action.icon}</span>
        <div class="flex-1 min-w-0">
          <h3 class="glass-card-title">${action.title}</h3>
          <p class="glass-card-subtitle">${action.subtitle}</p>
        </div>
      </div>
      <p class="glass-card-content text-caption text-secondary flex-1">${action.desc}</p>
      <div class="glass-card-actions">
        <span class="glass-card-badge" style="font-size: 0.65rem;">${action.cultural}</span>
      </div>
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

  const ultimaCompra = data.compras[0];
  document.getElementById('resumo-ultima-compra').textContent = ultimaCompra ? formatDate(ultimaCompra.data) : '—';

  document.getElementById('resumo-pecas').textContent = data.historico.length;
}

/**
 * Atualiza card da última peça precificada
 */
function updateUltimaPeca() {
  const { data } = state;
  const ultimaPecaEl = document.getElementById('ultima-peca');
  const emptyStateEl = document.getElementById('empty-state-cultural');

  if (data.historico.length > 0) {
    const ultima = data.historico[0];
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
// CADASTRAR SCREEN
// ============================================================
function initCadastrarScreen() {
  // Cards interativos para navegar para seções específicas
  const cards = document.querySelectorAll('#screen-cadastrar .glass-card-interactive');
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      // Por enquanto, só mostra toast indicando que será implementado
      const title = card.querySelector('.glass-card-title')?.textContent || 'esta seção';
      showToast(`${title} — Em desenvolvimento 🚧`, 'info');
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') card.click();
    });
  });
}

// ============================================================
// HISTÓRICO SCREEN — Com Filtros e Ações
// ============================================================
let historicoFilter = 'todos';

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

  filterContainer.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      historicoFilter = chip.dataset.filter;
      // Update visual state
      filterContainer.querySelectorAll('.filter-chip').forEach((c) => {
        c.classList.toggle('active', c.dataset.filter === historicoFilter);
        c.setAttribute('aria-pressed', c.dataset.filter === historicoFilter);
      });
      renderHistorico();
    });
  });
}

function renderHistorico() {
  const { historico } = state.data;
  const tbody = document.getElementById('historico-body');
  const emptyState = document.getElementById('historico-vazio');

  if (!tbody) return;

  // Apply filter
  let filtered = historico;
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  switch (historicoFilter) {
    case 'mes':
      filtered = historico.filter((h) => h.data.startsWith(thisMonth));
      break;
    case 'tipo':
      // Sort by tipo
      filtered = [...historico].sort((a, b) => a.tipo.localeCompare(b.tipo));
      break;
    case 'faixa':
      // Sort by total (price range)
      filtered = [...historico].sort((a, b) => b.total - a.total);
      break;
    default:
      filtered = historico;
  }

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';

  tbody.innerHTML = filtered.map((h) => `
    <tr data-id="${h.id}">
      <td data-label="Data">${formatDate(h.data)}</td>
      <td data-label="Tipo"><span class="glass-card-badge" style="font-size: 0.65rem; background: var(--color-brand-100); color: var(--color-brand-500);">${h.tipo}</span></td>
      <td data-label="Tam" class="text-center">${h.tamanho}</td>
      <td data-label="Qtd" class="text-center">${h.qtd}</td>
      <td data-label="Base" class="text-right">${formatCurrency(h.preco_base)}</td>
      <td data-label="Sugerido" class="text-right">${formatCurrency(h.preco_sugerido)}</td>
      <td data-label="Total" class="text-right"><strong style="color: var(--color-brand-500);">${formatCurrency(h.total)}</strong></td>
      <td data-label="Ações" class="text-center">
        <div class="flex gap-1 justify-center">
          <button type="button" class="btn-glass btn-glass-ghost btn-glass-sm" data-action="editar" data-id="${h.id}" aria-label="Editar ${h.tipo} ${h.tamanho}" style="min-width: 36px; min-height: 36px; padding: 0 var(--space-2);">✏️</button>
          <button type="button" class="btn-glass btn-glass-ghost btn-glass-sm" data-action="duplicar" data-id="${h.id}" aria-label="Duplicar ${h.tipo} ${h.tamanho}" style="min-width: 36px; min-height: 36px; padding: 0 var(--space-2);">📋</button>
          <button type="button" class="btn-glass btn-glass-ghost btn-glass-sm" data-action="excluir" data-id="${h.id}" aria-label="Excluir ${h.tipo} ${h.tamanho}" style="min-width: 36px; min-height: 36px; padding: 0 var(--space-2); color: var(--color-error-500);">🗑️</button>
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
      showToast('Dados carregados para edição ✏️', 'info');
      break;
    case 'duplicar':
      // Criar novo item baseado no histórico
      const novo = { ...item, id: `PRC-${Date.now()}`, data: new Date().toISOString().split('T')[0] };
      await idb.put(STORES.HISTORICO, novo);
      state.data.historico.unshift(novo);
      renderHistorico();
      updateHomeSummary();
      showToast('Peça duplicada! 📋', 'success');
      break;
    case 'excluir':
      if (confirm(`Excluir "${item.tipo} ${item.tamanho}" do histórico?`)) {
        await idb.delete(STORES.HISTORICO, id);
        state.data.historico = state.data.historico.filter((h) => h.id !== id);
        renderHistorico();
        updateHomeSummary();
        showToast('Peça excluída 🗑️', 'success');
      }
      break;
  }
}

/**
 * Preenche o wizard com dados do histórico para edição
 */
function populateWizardFromHistorico(item) {
  // Reset wizard first
  state.wizard = {
    step1: { tipo: '', tamanho: '', quantidade: 1 },
    step2: { materiais: [] },
    step3: { horas: 5, minhaHora: state.data.config.valor_hora_base || 15, dificuldade: 'medio', margemExtra: 0.1 },
  };

  // Set step 1 values
  const tipo = state.data.tipos.find((t) => t.nome === item.tipo);
  const tamanho = state.data.tamanhos.find((t) => t.tamanho === item.tamanho);
  if (tipo) state.wizard.step1.tipo = tipo.id;
  if (tamanho) state.wizard.step1.tamanho = tamanho.tamanho;
  state.wizard.step1.quantidade = item.qtd;

  // Set step 3 values
  state.wizard.step3.horas = item.mao_de_obra / (state.data.config.valor_hora_base || 15);
  state.wizard.step3.minhaHora = state.data.config.valor_hora_base || 15;
  state.wizard.step3.margemExtra = item.margem_extra;
  state.wizard.step3.fatorDificuldadeOverride = item.fator;

  // Re-render step 1 cards if visible
  renderTipoCards();
  renderTamanhoCards();
  renderDificuldadeCards();

  recalculate();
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

  const headers = ['Data', 'Tipo', 'Tamanho', 'Faixa Etária', 'Qtd', 'Custo Insumos', 'Mão de Obra', 'Fator', 'Subtotal', 'Margem Lucro %', 'Preço Base', 'Margem Extra %', 'Preço Sugerido', 'Total'];
  const rows = historico.map((h) => [
    h.data,
    h.tipo,
    h.tamanho,
    h.faixa_etaria,
    h.qtd,
    formatCurrency(h.custo_insumos),
    formatCurrency(h.mao_de_obra),
    h.fator,
    formatCurrency(h.subtotal),
    `${(h.margem_lucro * 100).toFixed(0)}%`,
    formatCurrency(h.preco_base),
    `${(h.margem_extra * 100).toFixed(0)}%`,
    formatCurrency(h.preco_sugerido),
    formatCurrency(h.total),
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `historico-precificador-${new Date().toISOString().split('T')[0]}.csv`;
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
      await idb.put(STORES.CONFIG, { id: 'config', chave: 'valor_hora_base', valor: parseFloat(configHora.value), descricao: 'Valor da hora de mão de obra (R$)' });
      state.data.config.valor_hora_base = parseFloat(configHora.value);
      recalculate();
      showToast('Hora atualizada', 'success');
    });
  }

  if (configRegra) {
    configRegra.addEventListener('change', async () => {
      await idb.put(STORES.CONFIG, { id: 'config', chave: 'regra_valor_insumo', valor: configRegra.value, descricao: 'maior preço pago ou último (maior|ultimo)' });
      state.data.config.regra_valor_insumo = configRegra.value;
      showToast('Regra atualizada', 'success');
    });
  }

  if (configMin) {
    configMin.addEventListener('change', async () => {
      await idb.put(STORES.CONFIG, { id: 'config', chave: 'valor_min_peca', valor: parseFloat(configMin.value), descricao: 'Piso mínimo por peça (R$)' });
      state.data.config.valor_min_peca = parseFloat(configMin.value);
      recalculate();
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
  document.getElementById('config-hora').value = config.valor_hora_base || 15;
  document.getElementById('config-regra').value = config.regra_valor_insumo || 'maior';
  document.getElementById('config-min').value = config.valor_min_peca || 0;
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
  // Deleta config e re-seed
  await idb.delete(STORES.CONFIG, 'config');
  await seedDatabase();
  await loadFromIDB();
  loadConfigValues();
  renderRegrasLucro();
  recalculate();
  showToast('Padrões restaurados!', 'success');
}

/**
 * Inicializa seletor de tema
 */
function initThemeSelector() {
  const themeSelect = document.getElementById('config-tema');
  if (!themeSelect) return;

  // Carrega tema salvo
  const savedTheme = localStorage.getItem('theme') || 'axe-original';
  themeSelect.value = savedTheme;
  applyTheme(savedTheme);

  themeSelect.addEventListener('change', async () => {
    const newTheme = themeSelect.value;
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme);
    showToast(`Tema alterado para: ${themeSelect.options[themeSelect.selectedIndex].text}`, 'success');
    vibrate([20]);
  });
}

/**
 * Aplica tema ao documento
 */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  // Atualiza meta theme-color para PWA
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    if (theme === 'raizes-vivas') {
      metaThemeColor.setAttribute('content', '#FDF8F3');
    } else {
      metaThemeColor.setAttribute('content', '#FAF6F0');
    }
  }
}

/**
 * Carrega tema salvo na inicialização
 */
function loadSavedTheme() {
  const savedTheme = localStorage.getItem('theme') || 'axe-original';
  applyTheme(savedTheme);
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
    showToast('App instalado! 🎉', 'success');
  });
}

function showInstallButton() {
  // Create install banner using glass card
  if (document.getElementById('install-banner')) return;

  const banner = document.createElement('div');
  banner.id = 'install-banner';
  banner.className = 'fixed bottom-20 left-4 right-4 md:left-auto md:right-4 md:bottom-24 max-w-sm z-50 animate-slide-up';
  banner.innerHTML = `
    <div class="glass-card glass-card-lg p-4">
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
        <button id="btn-install" class="btn-glass btn-glass-primary btn-glass-sm">Instalar</button>
        <button id="btn-dismiss" class="btn-glass btn-glass-ghost btn-glass-sm" aria-label="Dispensar">✕</button>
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