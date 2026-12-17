/* ============================================================
   PRECIFICADOR DA DANIELLE — WIZARD LOGIC (Glassmorphism)
   Lógica das 3 etapas de precificação
   ============================================================ */

import { state, recalculate, idb, STORES, subscribe } from './state.js';
import { showToast, formatCurrency } from './components.js';
import { navigate } from './router.js';

// ============================================================
// DOM ELEMENTS — Lazy getters
// ============================================================
function getEls() {
  return {
    // Step 1
    tipo: document.getElementById('step-1-tipo'),
    tamanho: document.getElementById('step-1-tamanho'),
    qtd: document.getElementById('step-1-qtd'),
    btnProx1: document.getElementById('btn-prox-1'),

    // Step 2
    materiaisBody: document.getElementById('materiais-body'),
    btnProx2: document.getElementById('btn-prox-2'),
    btnAddMaterial: document.getElementById('btn-add-material'),

    // Step 3
    horas: document.getElementById('step-3-horas'),
    minhaHora: document.getElementById('step-3-minha-hora'),
    dificuldade: document.getElementById('step-3-dificuldade'),
    margemExtra: document.getElementById('step-3-margem-extra'),
    btnSalvar: document.getElementById('btn-salvar'),
    btnNova: document.getElementById('btn-nova'),

    // Preview elements
    prevMateriais: document.getElementById('prev-materiais'),
    prevHoras: document.getElementById('prev-horas'),
    prevFator: document.getElementById('prev-fator'),
    prevMaoObra: document.getElementById('prev-mao-obra'),
    prevSubtotal: document.getElementById('prev-subtotal'),
    prevLucro: document.getElementById('prev-lucro'),
    prevBase: document.getElementById('prev-base'),
    prevTotal: document.getElementById('prev-total'),
  };
}

// ============================================================
// STEP 1 — O QUE VOU FAZER (Card-based selection)
// ============================================================
function initStep1() {
  const els = getEls();
  const { data } = state;

  // Render Tipo cards
  renderTipoCards();

  // Render Tamanho cards
  renderTamanhoCards();

  // Number stepper (glassmorphism version)
  const stepper = els.qtd.closest('.number-stepper-glass');
  if (stepper) {
    stepper.querySelector('[data-action="decrement"]').addEventListener('click', () => {
      const val = parseInt(els.qtd.value) - 1;
      els.qtd.value = Math.max(1, val);
      state.wizard.step1.quantidade = parseInt(els.qtd.value);
    });
    stepper.querySelector('[data-action="increment"]').addEventListener('click', () => {
      const val = parseInt(els.qtd.value) + 1;
      els.qtd.value = Math.min(999, val);
      state.wizard.step1.quantidade = parseInt(els.qtd.value);
    });
  }
  els.qtd.addEventListener('change', () => {
    state.wizard.step1.quantidade = parseInt(els.qtd.value) || 1;
  });

  // Next button
  els.btnProx1.addEventListener('click', async () => {
    if (!validateStep1()) return;
    await navigate('/materiais');
  });
}

/**
 * Render card-based selection for Tipo de Roupa
 */
function renderTipoCards() {
  const container = document.getElementById('tipo-cards');
  const hiddenSelect = document.getElementById('step-1-tipo');
  if (!container || !hiddenSelect) return;

  const { data } = state;
  const currentTipo = state.wizard.step1.tipo;

  container.innerHTML = data.tipos
    .filter((t) => t.ativo === 'S')
    .map((t) => {
      const isSelected = currentTipo === t.id;
      // Cultural context badge
      let culturalBadge = '';
      if (t.nome === 'Ração') culturalBadge = '<span class="glass-card-badge" style="font-size: 0.6rem;">Oxalá</span>';
      else if (t.nome === 'Festa') culturalBadge = '<span class="glass-card-badge" style="font-size: 0.6rem;">Oxóssi</span>';
      else if (t.nome === 'Santo') culturalBadge = '<span class="glass-card-badge" style="font-size: 0.6rem;">Iemanjá</span>';

      return `
        <article class="glass-card-lg glass-card-interactive ${isSelected ? 'selected' : ''}"
                 role="radio"
                 aria-checked="${isSelected}"
                 tabindex="0"
                 data-tipo-id="${t.id}"
                 style="padding: var(--space-3); text-align: center; min-height: 120px; display: flex; flex-direction: column; justify-content: center;">
          <p class="text-title-sm font-semibold mb-1" style="color: var(--color-text-primary);">${t.nome}</p>
          <p class="text-caption text-secondary mb-2">${culturalBadge}</p>
          <p class="text-caption text-tertiary text-wrap">${t.descricao}</p>
        </article>
      `;
    })
    .join('');

  // Sync hidden select
  hiddenSelect.innerHTML = '<option value="" disabled selected>Selecione um tipo</option>' +
    data.tipos.filter((t) => t.ativo === 'S').map((t) => `<option value="${t.id}">${t.nome} — ${t.descricao}</option>`).join('');

  // Event listeners for cards
  container.querySelectorAll('[data-tipo-id]').forEach((card) => {
    card.addEventListener('click', () => selectTipo(card.dataset.tipoId));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') selectTipo(card.dataset.tipoId);
    });
  });
}

/**
 * Select tipo and update UI
 */
function selectTipo(tipoId) {
  state.wizard.step1.tipo = tipoId;
  document.getElementById('step-1-tipo').value = tipoId;

  // Update visual selection
  document.querySelectorAll('#tipo-cards [data-tipo-id]').forEach((card) => {
    const isSelected = card.dataset.tipoId === tipoId;
    card.classList.toggle('selected', isSelected);
    card.setAttribute('aria-checked', isSelected);
  });

  vibrate([20]); // Haptic feedback

  // Trigger recalculation if both tipo and tamanho selected
  if (state.wizard.step1.tipo && state.wizard.step1.tamanho) {
    recalculate();
  }
}

/**
 * Render card-based selection for Tamanho
 */
function renderTamanhoCards() {
  const container = document.getElementById('tamanho-cards');
  const hiddenSelect = document.getElementById('step-1-tamanho');
  if (!container || !hiddenSelect) return;

  const { data } = state;
  const currentTamanho = state.wizard.step1.tamanho;

  container.innerHTML = data.tamanhos
    .filter((t) => t.ativo !== 'N') // all sizes are active
    .map((t) => {
      const isSelected = currentTamanho === t.tamanho;
      return `
        <article class="glass-card-sm glass-card-interactive ${isSelected ? 'selected' : ''}"
                 role="radio"
                 aria-checked="${isSelected}"
                 tabindex="0"
                 data-tamanho="${t.tamanho}"
                 style="padding: var(--space-3) var(--space-2); text-align: center; min-height: 80px; display: flex; flex-direction: column; justify-content: center;">
          <p class="text-label font-semibold" style="color: var(--color-text-primary);">${t.tamanho}</p>
          <p class="text-overline text-tertiary">${t.faixa_etaria}</p>
        </article>
      `;
    })
    .join('');

  // Sync hidden select
  hiddenSelect.innerHTML = '<option value="" disabled selected>Selecione um tamanho</option>' +
    data.tamanhos.map((t) => `<option value="${t.tamanho}">${t.tamanho} (${t.faixa_etaria})</option>`).join('');

  // Event listeners for cards
  container.querySelectorAll('[data-tamanho]').forEach((card) => {
    card.addEventListener('click', () => selectTamanho(card.dataset.tamanho));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') selectTamanho(card.dataset.tamanho);
    });
  });
}

/**
 * Select tamanho and update UI
 */
function selectTamanho(tamanho) {
  state.wizard.step1.tamanho = tamanho;
  document.getElementById('step-1-tamanho').value = tamanho;

  // Update visual selection
  document.querySelectorAll('#tamanho-cards [data-tamanho]').forEach((card) => {
    const isSelected = card.dataset.tamanho === tamanho;
    card.classList.toggle('selected', isSelected);
    card.setAttribute('aria-checked', isSelected);
  });

  vibrate([20]); // Haptic feedback

  // Trigger recalculation if both tipo and tamanho selected
  if (state.wizard.step1.tipo && state.wizard.step1.tamanho) {
    recalculate();
  }
}

function validateStep1() {
  const els = getEls();
  if (!state.wizard.step1.tipo) {
    showToast('Selecione o tipo de roupa', 'warning');
    els.tipo.focus();
    return false;
  }
  if (!state.wizard.step1.tamanho) {
    showToast('Selecione o tamanho', 'warning');
    els.tamanho.focus();
    return false;
  }
  return true;
}

// ============================================================
// STEP 2 — MATERIAIS
// ============================================================
function initStep2() {
  const els = getEls();
  renderMateriais();

  // Add material button (glass card interactive)
  if (els.btnAddMaterial) {
    els.btnAddMaterial.addEventListener('click', addMaterial);
    els.btnAddMaterial.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') addMaterial();
    });
  }

  // Next button
  els.btnProx2.addEventListener('click', () => {
    if (state.wizard.step2.materiais.length === 0) {
      showToast('Adicione pelo menos um material', 'warning');
      return;
    }
    navigate('/trabalho');
  });
}

function renderMateriais() {
  const els = getEls();
  const { materiais } = state.wizard.step2;
  const { insumos } = state.data;

  if (!els.materiaisBody) return;

  els.materiaisBody.innerHTML = materiais.map((m, idx) => {
    const insumo = insumos.find((i) => i.id === m.insumo);
    const insumoNome = insumo?.nome || m.insumo;
    const unidade = insumo?.unidade || m.unidade || 'un';
    return `
      <tr data-index="${idx}">
        <td data-label="Material">
          <select class="select-glass" aria-label="Material ${idx + 1}" data-field="insumo" data-index="${idx}">
            <option value="">Selecione</option>
            ${insumos.map((i) => `<option value="${i.id}" ${m.insumo === i.id ? 'selected' : ''}>${i.nome}</option>`).join('')}
          </select>
        </td>
        <td data-label="Qtd">
          <div class="number-stepper-glass" role="group" aria-label="Quantidade do material ${idx + 1}">
            <button type="button" aria-label="Diminuir" data-action="decrement" data-field="quantidade" data-index="${idx}">−</button>
            <input type="number" value="${m.quantidade}" min="0.01" max="9999" step="0.01" readonly aria-label="Quantidade" data-field="quantidade" data-index="${idx}" />
            <button type="button" aria-label="Aumentar" data-action="increment" data-field="quantidade" data-index="${idx}">+</button>
          </div>
        </td>
        <td data-label="Unidade">${unidade}</td>
        <td data-label="Valor Unit."><span class="text-body font-medium">${formatCurrency(m.valorUnitario)}</span></td>
        <td data-label="Subtotal"><span class="text-body font-semibold" style="color: var(--color-brand-500)">${formatCurrency(m.subtotal)}</span></td>
      </tr>
    `;
  }).join('');

  // Bind events
  els.materiaisBody.querySelectorAll('select[data-field="insumo"]').forEach((el) => {
    el.addEventListener('change', (e) => {
      const idx = parseInt(e.target.dataset.index);
      updateMaterial(idx, { insumo: e.target.value });
    });
  });

  els.materiaisBody.querySelectorAll('[data-field="quantidade"]').forEach((el) => {
    const idx = parseInt(el.dataset.index);
    const stepper = el.closest('.number-stepper-glass');
    if (!stepper) return;
    stepper.querySelector('[data-action="decrement"]').addEventListener('click', () => {
      const val = parseFloat(el.value) - 0.01;
      el.value = Math.max(0.01, Math.round(val * 100) / 100);
      updateMaterial(idx, { quantidade: parseFloat(el.value) });
    });
    stepper.querySelector('[data-action="increment"]').addEventListener('click', () => {
      const val = parseFloat(el.value) + 0.01;
      el.value = Math.min(9999, Math.round(val * 100) / 100);
      updateMaterial(idx, { quantidade: parseFloat(el.value) });
    });
    el.addEventListener('change', () => {
      updateMaterial(idx, { quantidade: parseFloat(el.value) || 0.01 });
    });
  });
}

function addMaterial() {
  state.wizard.step2.materiais.push({
    insumo: '',
    quantidade: 1,
    unidade: 'un',
    valorUnitario: 0,
    subtotal: 0,
  });
  renderMateriais();
}

function updateMaterial(idx, changes) {
  const material = state.wizard.step2.materiais[idx];
  if (!material) return;

  Object.assign(material, changes);

  // Lookup valor unitário aplicado
  if (changes.insumo || !material.valorUnitario) {
    const insumo = state.data.insumos.find((i) => i.id === material.insumo);
    if (insumo) {
      material.unidade = insumo.unidade;
      // Aplicar regra: maior preço pago ou último
      const compras = state.data.compras.filter((c) => c.insumo === insumo.nome);
      if (compras.length) {
        if (state.data.config.regra_valor_insumo === 'ultimo') {
          material.valorUnitario = compras[compras.length - 1].valor_total / compras[compras.length - 1].quantidade;
        } else {
          material.valorUnitario = Math.max(...compras.map((c) => c.valor_total / c.quantidade));
        }
      }
    }
  }

  // Recalculate subtotal
  material.subtotal = (material.quantidade || 0) * (material.valorUnitario || 0);

  renderMateriais();
  recalculate();
}

// ============================================================
// STEP 3 — TRABALHO E LUCRO (Radio cards for Dificuldade + Recibo preview)
// ============================================================
function initStep3() {
  const els = getEls();

  // Render Dificuldade radio cards
  renderDificuldadeCards();

  // Load config default
  if (state.data.config.valor_hora_base) {
    els.minhaHora.value = state.data.config.valor_hora_base;
    state.wizard.step3.minhaHora = state.data.config.valor_hora_base;
  }

  els.horas.addEventListener('input', () => {
    state.wizard.step3.horas = parseFloat(els.horas.value) || 0;
    recalculate();
  });

  els.minhaHora.addEventListener('input', () => {
    state.wizard.step3.minhaHora = parseFloat(els.minhaHora.value) || 0;
    recalculate();
  });

  // Hidden select for dificuldade sync
  const hiddenDificuldade = document.getElementById('step-3-dificuldade');
  if (hiddenDificuldade) {
    hiddenDificuldade.addEventListener('change', () => {
      state.wizard.step3.dificuldade = hiddenDificuldade.value;
      recalculate();
    });
  }

  els.margemExtra.addEventListener('input', () => {
    state.wizard.step3.margemExtra = parseFloat(els.margemExtra.value) || 0;
    recalculate();
  });

  // Subscribe to computed changes for preview
  subscribe((prop) => {
    if (prop === 'computed' || prop.startsWith('computed.')) updatePreview();
  });

  // Save button
  els.btnSalvar.addEventListener('click', () => {
    vibrate([40, 50, 40]); // Success pattern
    savePrecificacao();
  });

  // Nova peça button
  els.btnNova.addEventListener('click', () => {
    vibrate([30]);
    resetWizard();
    navigate('/precificar');
  });

  // Next buttons with haptics
  if (els.btnProx1) {
    els.btnProx1.addEventListener('click', () => vibrate([30]));
  }
  if (els.btnProx2) {
    els.btnProx2.addEventListener('click', () => vibrate([30]));
  }

  // Copiar preço button
  const btnCopiar = document.getElementById('btn-copiar-preco');
  if (btnCopiar) {
    btnCopiar.addEventListener('click', copiarPrecoTotal);
  }

  updatePreview();
}

/**
 * Render radio cards for Dificuldade
 */
function renderDificuldadeCards() {
  const container = document.getElementById('dificuldade-cards');
  const hiddenSelect = document.getElementById('step-3-dificuldade');
  if (!container || !hiddenSelect) return;

  const currentDificuldade = state.wizard.step3.dificuldade || 'medio';

  const dificuldades = [
    { value: 'facil', label: 'Fácil', margem: '30%', cor: 'success', orixa: 'Oxalá' },
    { value: 'medio', label: 'Médio', margem: '40%', cor: 'warning', orixa: 'Oxóssi' },
    { value: 'alto', label: 'Alto', margem: '50%', cor: 'error', orixa: 'Xangô' },
  ];

  container.innerHTML = dificuldades.map((d) => {
    const isSelected = currentDificuldade === d.value;
    return `
      <article class="glass-card-lg glass-card-interactive ${isSelected ? 'selected' : ''}"
               role="radio"
               aria-checked="${isSelected}"
               tabindex="0"
               data-dificuldade="${d.value}"
               style="padding: var(--space-4); text-align: center; min-height: 100px; display: flex; flex-direction: column; justify-content: center;">
        <p class="text-title-sm font-semibold mb-1" style="color: var(--color-${d.cor}-500);">${d.label}</p>
        <p class="text-caption text-secondary mb-1">Lucro: ${d.margem}</p>
        <p class="text-overline text-tertiary">${d.orixa}</p>
      </article>
    `;
  }).join('');

  // Event listeners for cards
  container.querySelectorAll('[data-dificuldade]').forEach((card) => {
    card.addEventListener('click', () => selectDificuldade(card.dataset.dificuldade));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') selectDificuldade(card.dataset.dificuldade);
    });
  });

  // Sync hidden select
  hiddenSelect.value = currentDificuldade;
}

/**
 * Map dificuldade to factor for margin lookup
 */
const DIFICULDADE_FACTOR_MAP = {
  facil: 1.0,
  medio: 1.5,
  alto: 2.0,
};

/**
 * Select dificuldade and update UI
 */
function selectDificuldade(dificuldade) {
  state.wizard.step3.dificuldade = dificuldade;
  // Set factor override for margin lookup based on difficulty
  state.wizard.step3.fatorDificuldadeOverride = DIFICULDADE_FACTOR_MAP[dificuldade];
  document.getElementById('step-3-dificuldade').value = dificuldade;

  // Update visual selection
  document.querySelectorAll('#dificuldade-cards [data-dificuldade]').forEach((card) => {
    const isSelected = card.dataset.dificuldade === dificuldade;
    card.classList.toggle('selected', isSelected);
    card.setAttribute('aria-checked', isSelected);
  });

  vibrate([20]); // Haptic feedback

  recalculate();
}

function updatePreview() {
  const els = getEls();
  const c = state.computed;
  if (!c) return;

  // Recibo-style preview elements
  els.prevMateriais.textContent = formatCurrency(c.custoMateriais);
  els.prevHoras.textContent = `${c.horas.toFixed(1)}h`;
  els.prevFator.textContent = c.fatorDificuldade.toFixed(1);
  els.prevMaoObra.textContent = formatCurrency(c.maoDeObra);
  els.prevSubtotal.textContent = formatCurrency(c.subtotal);
  els.prevLucro.textContent = formatCurrency(c.subtotal * c.margemLucro);
  els.prevBase.textContent = formatCurrency(c.precoBase);
  els.prevTotal.textContent = formatCurrency(c.total);
}

/**
 * Copia o preço total para a área de transferência
 */
async function copiarPrecoTotal() {
  const c = state.computed;
  if (!c) return;

  const texto = `R$ ${c.total.toFixed(2).replace('.', ',')}`;
  try {
    await navigator.clipboard.writeText(texto);
    showToast('Preço copiado! 📋', 'success');
  } catch (err) {
    console.error('Erro ao copiar:', err);
    showToast('Erro ao copiar', 'error');
  }
}

async function savePrecificacao() {
  const { wizard, data, computed } = state;

  if (!wizard.step1.tipo || !wizard.step1.tamanho) {
    showToast('Dados incompletos', 'error');
    return;
  }

  const tipo = data.tipos.find((t) => t.id === wizard.step1.tipo);
  const tamanho = data.tamanhos.find((t) => t.tamanho === wizard.step1.tamanho);

  const preco = {
    id: `PRC-${Date.now()}`,
    data: new Date().toISOString().split('T')[0],
    tipo: tipo?.nome || wizard.step1.tipo,
    tamanho: tamanho?.tamanho || wizard.step1.tamanho,
    faixa_etaria: tamanho?.faixa_etaria || '',
    qtd: wizard.step1.quantidade,
    custo_insumos: computed.custoMateriais,
    mao_de_obra: computed.maoDeObra,
    fator: computed.fatorDificuldade,
    subtotal: computed.subtotal,
    margem_lucro: computed.margemLucro,
    preco_base: computed.precoBase,
    margem_extra: wizard.step3.margemExtra,
    preco_sugerido: computed.precoSugerido,
    total: computed.total,
  };

  try {
    await idb.put(STORES.HISTORICO, preco);
    state.data.historico.unshift(preco);
    showToast('Preço salvo no histórico!', 'success');

    // Trigger print (disabled in preview to avoid blocking)
    // window.print();
  } catch (err) {
    console.error('Save failed:', err);
    showToast('Erro ao salvar', 'error');
  }
}

function resetWizard() {
  state.wizard = {
    currentStep: 1,
    step1: { tipo: '', tamanho: '', quantidade: 1 },
    step2: { materiais: [] },
    step3: { horas: 5, minhaHora: state.data.config.valor_hora_base || 15, dificuldade: 'medio', margemExtra: 0.10 },
  };
  recalculate();
}

// ============================================================
// INIT
// ============================================================
export function initWizard() {
  initStep1();
  initStep2();
  initStep3();
}