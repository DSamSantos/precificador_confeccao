/* ============================================================
   PRECIFICADOR DA DANIELLE — WIZARD LOGIC
   Lógica das 3 etapas de precificação
   ============================================================ */

import { state, recalculate, idb, STORES, subscribe, notifyChange } from './state.js';
import { showToast, formatCurrency, vibrate } from './components.js';
import { navigate } from './router.js';
import { hojeISO } from './domain.js';
import {
  encontrarPadrao,
  regraDaMargem,
  nivelParaDificuldade,
  margemDoNivel,
  valorUnitarioAplicado,
} from './pricing.js';

const DIFICULDADE_FALLBACK = { facil: 0.30, medio: 0.40, alto: 0.50 };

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
// STEP 1 — O QUE VOU FAZER
// ============================================================
function initStep1() {
  const els = getEls();

  renderTipoCards();
  renderTamanhoCards();

  // Number stepper
  const stepper = els.qtd?.closest('.number-stepper');
  if (stepper) {
    const decrement = stepper.querySelector('[data-action="decrement"]');
    const increment = stepper.querySelector('[data-action="increment"]');
    decrement?.addEventListener('click', () => {
      els.qtd.value = Math.max(1, parseInt(els.qtd.value, 10) - 1);
      state.wizard.step1.quantidade = parseInt(els.qtd.value, 10);
      recalculate();
    });
    increment?.addEventListener('click', () => {
      els.qtd.value = Math.min(999, parseInt(els.qtd.value, 10) + 1);
      state.wizard.step1.quantidade = parseInt(els.qtd.value, 10);
      recalculate();
    });
  }
  els.qtd?.addEventListener('change', () => {
    const qtd = Math.max(1, Math.min(999, parseInt(els.qtd.value, 10) || 1));
    els.qtd.value = qtd;
    state.wizard.step1.quantidade = qtd;
    recalculate();
  });

  els.btnProx1?.addEventListener('click', async () => {
    if (!validateStep1()) return;
    vibrate([30]);
    await navigate('/materiais');
  });
}

function getTipoNome(tipoId) {
  return state.data.tipos.find((t) => t.id === tipoId)?.nome || '';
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
  const ativos = data.tipos.filter((t) => t.ativo === 'S');

  container.innerHTML = ativos.map((t) => {
    const isSelected = currentTipo === t.id;
    let culturalBadge = '';
    if (t.nome === 'Ração' || t.id === 'TIP-001') culturalBadge = 'Oxalá';
    else if (t.nome === 'Festa' || t.id === 'TIP-002') culturalBadge = 'Oxóssi';
    else if (t.nome === 'Santo' || t.id === 'TIP-003') culturalBadge = 'Iemanjá';

    return `
      <article class="card card-interactive choice-card ${isSelected ? 'selected' : ''}"
               role="radio"
               aria-checked="${isSelected}"
               tabindex="0"
               data-tipo-id="${t.id}">
        <p class="text-title-sm font-semibold mb-1">${t.nome}</p>
        ${culturalBadge ? `<p class="text-overline text-secondary mb-2">${culturalBadge}</p>` : ''}
        <p class="text-caption text-tertiary">${t.descricao}</p>
      </article>
    `;
  }).join('');

  hiddenSelect.innerHTML = '<option value="" disabled>Selecione um tipo</option>' +
    ativos.map((t) => `<option value="${t.id}">${t.nome} — ${t.descricao}</option>`).join('');
  hiddenSelect.value = currentTipo || '';

  container.querySelectorAll('[data-tipo-id]').forEach((card) => {
    const select = () => selectTipo(card.dataset.tipoId);
    card.addEventListener('click', select);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select();
      }
    });
  });
}

function selectTipo(tipoId) {
  state.wizard.step1.tipo = tipoId;
  const hiddenSelect = document.getElementById('step-1-tipo');
  if (hiddenSelect) hiddenSelect.value = tipoId;

  document.querySelectorAll('#tipo-cards [data-tipo-id]').forEach((card) => {
    const isSelected = card.dataset.tipoId === tipoId;
    card.classList.toggle('selected', isSelected);
    card.setAttribute('aria-checked', String(isSelected));
  });

  vibrate([20]);
  applyPadraoDefaults();
  recalculate();
  notifyChange('wizard');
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
  const tamanhos = [...data.tamanhos]
    .filter((t) => t.ativo !== 'N')
    .sort((a, b) => (Number(a.ordem) || 0) - (Number(b.ordem) || 0));

  container.innerHTML = tamanhos
    .map((t) => {
      const isSelected = currentTamanho === t.tamanho;
      return `
        <article class="card card-interactive choice-card ${isSelected ? 'selected' : ''}"
                 role="radio"
                 aria-checked="${isSelected}"
                 tabindex="0"
                 data-tamanho="${t.tamanho}">
          <p class="text-label font-semibold">${t.tamanho}</p>
          <p class="text-overline text-tertiary">${t.faixa_etaria}</p>
        </article>
      `;
    })
    .join('');

  hiddenSelect.innerHTML = '<option value="" disabled>Selecione um tamanho</option>' +
    tamanhos.map((t) => `<option value="${t.tamanho}">${t.tamanho} (${t.faixa_etaria})</option>`).join('');
  hiddenSelect.value = currentTamanho || '';

  container.querySelectorAll('[data-tamanho]').forEach((card) => {
    const select = () => selectTamanho(card.dataset.tamanho);
    card.addEventListener('click', select);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select();
      }
    });
  });
}

function selectTamanho(tamanho) {
  state.wizard.step1.tamanho = tamanho;
  const hiddenSelect = document.getElementById('step-1-tamanho');
  if (hiddenSelect) hiddenSelect.value = tamanho;

  document.querySelectorAll('#tamanho-cards [data-tamanho]').forEach((card) => {
    const isSelected = card.dataset.tamanho === tamanho;
    card.classList.toggle('selected', isSelected);
    card.setAttribute('aria-checked', String(isSelected));
  });

  vibrate([20]);
  applyPadraoDefaults();
  recalculate();
  notifyChange('wizard');
}

/**
 * Aplica padrão (horas, fator → nível de dificuldade/margem) para o
 * Tipo × Tamanho selecionado. O fator sempre vem da Padronizacao;
 * a dificuldade escolhida pelo usuário só sobrescreve a margem.
 */
function applyPadraoDefaults() {
  const { step1, step3 } = state.wizard;
  if (!step1.tipo || !step1.tamanho) return;

  const padrao = encontrarPadrao(state.data, step1.tipo, step1.tamanho);
  if (!padrao) return;

  step3.horas = Number(padrao.horas_estimadas) || step3.horas || 0;
  step3.margemLucroOverride = null;

  const regra = regraDaMargem(padrao.fator_dificuldade, state.data.reguaMargem);
  const dificuldade = nivelParaDificuldade(regra.nivel);
  if (dificuldade) step3.dificuldade = dificuldade;

  const els = getEls();
  if (els.horas) els.horas.value = step3.horas;
  renderDificuldadeCards();
}

function validateStep1() {
  if (!state.wizard.step1.tipo) {
    showToast('Selecione o tipo de roupa', 'warning');
    document.querySelector('#tipo-cards [data-tipo-id]')?.focus();
    return false;
  }
  if (!state.wizard.step1.tamanho) {
    showToast('Selecione o tamanho', 'warning');
    document.querySelector('#tamanho-cards [data-tamanho]')?.focus();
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

  if (els.btnAddMaterial) {
    const add = () => {
      addMaterial();
      vibrate([20]);
    };
    els.btnAddMaterial.addEventListener('click', add);
    els.btnAddMaterial.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        add();
      }
    });
  }

  els.btnProx2?.addEventListener('click', () => {
    const materiais = state.wizard.step2.materiais;
    if (materiais.length === 0) {
      showToast('Adicione pelo menos um material', 'warning');
      return;
    }
    if (materiais.some((m) => !m.insumo)) {
      showToast('Selecione o insumo de cada material', 'warning');
      return;
    }
    vibrate([30]);
    navigate('/trabalho');
  });
}

function getValorAplicado(insumo) {
  if (!insumo) return 0;
  const regra = state.data.config.regra_valor_insumo === 'ultimo' ? 'ultimo' : 'maior';
  return valorUnitarioAplicado(insumo, state.data.compras, regra);
}

function renderMateriais() {
  const els = getEls();
  const { materiais } = state.wizard.step2;
  const { insumos } = state.data;

  if (!els.materiaisBody) return;

  if (materiais.length === 0) {
    els.materiaisBody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-secondary">Nenhum material adicionado. Toque em "Adicionar material".</td>
      </tr>`;
    return;
  }

  els.materiaisBody.innerHTML = materiais.map((m, idx) => {
    const insumo = insumos.find((i) => i.id === m.insumo);
    const insumoNome = insumo?.nome || m.insumo;
    const unidade = insumo?.unidade || m.unidade || 'un';
    return `
      <tr data-index="${idx}">
        <td data-label="Material">
          <div class="flex gap-2 items-center">
            <select class="select-field" aria-label="Material ${idx + 1}" data-field="insumo" data-index="${idx}">
              <option value="">Selecione</option>
              ${insumos
                .filter((i) => i.ativo !== 'N' || i.id === m.insumo)
                .map((i) => `<option value="${i.id}" ${m.insumo === i.id ? 'selected' : ''}>${i.nome}${i.ativo === 'N' ? ' (inativo)' : ''}</option>`)
                .join('')}
            </select>
            <button type="button" class="btn btn-ghost btn-sm" data-action="remover" data-index="${idx}" aria-label="Remover ${insumoNome}">✕</button>
          </div>
        </td>
        <td data-label="Qtd">
          <div class="number-stepper" role="group" aria-label="Quantidade do material ${idx + 1}">
            <button type="button" aria-label="Diminuir" data-action="decrement" data-field="quantidade" data-index="${idx}">−</button>
            <input type="number" value="${m.quantidade}" min="0.01" max="9999" step="0.01" aria-label="Quantidade" data-field="quantidade" data-index="${idx}" />
            <button type="button" aria-label="Aumentar" data-action="increment" data-field="quantidade" data-index="${idx}">+</button>
          </div>
        </td>
        <td data-label="Unidade">${unidade}</td>
        <td data-label="Valor Unit."><span class="text-body font-medium">${formatCurrency(m.valorUnitario)}</span></td>
        <td data-label="Subtotal"><span class="text-body font-semibold">${formatCurrency(m.subtotal)}</span></td>
      </tr>
    `;
  }).join('');

  els.materiaisBody.querySelectorAll('select[data-field="insumo"]').forEach((el) => {
    el.addEventListener('change', (e) => {
      updateMaterial(parseInt(e.target.dataset.index, 10), { insumo: e.target.value });
    });
  });

  els.materiaisBody.querySelectorAll('.number-stepper').forEach((stepper) => {
    const input = stepper.querySelector('input[data-field="quantidade"]');
    if (!input) return;
    const idx = parseInt(input.dataset.index, 10);
    stepper.querySelector('[data-action="decrement"]')?.addEventListener('click', () => {
      const val = Math.max(0.01, Math.round((parseFloat(input.value) - 0.01) * 100) / 100);
      input.value = val;
      updateMaterial(idx, { quantidade: val });
    });
    stepper.querySelector('[data-action="increment"]')?.addEventListener('click', () => {
      const val = Math.min(9999, Math.round((parseFloat(input.value) + 0.01) * 100) / 100);
      input.value = val;
      updateMaterial(idx, { quantidade: val });
    });
    input.addEventListener('change', () => {
      const val = Math.max(0.01, parseFloat(input.value) || 0.01);
      input.value = val;
      updateMaterial(idx, { quantidade: val });
    });
  });

  els.materiaisBody.querySelectorAll('[data-action="remover"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index, 10);
      state.wizard.step2.materiais.splice(idx, 1);
      renderMateriais();
      recalculate();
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
  if (changes.insumo !== undefined) {
    const insumo = state.data.insumos.find((i) => i.id === material.insumo);
    if (insumo) {
      material.unidade = insumo.unidade;
      material.valorUnitario = getValorAplicado(insumo);
    } else {
      material.unidade = 'un';
      material.valorUnitario = 0;
    }
  }

  material.subtotal = (Number(material.quantidade) || 0) * (Number(material.valorUnitario) || 0);

  renderMateriais();
  recalculate();
  notifyChange('wizard');
}

// ============================================================
// STEP 3 — TRABALHO E LUCRO
// ============================================================
function initStep3() {
  const els = getEls();
  const step3 = state.wizard.step3;

  // Config default para "minha hora"
  if (!step3.minhaHora) {
    step3.minhaHora = Number(state.data.config.valor_hora_base) || 15;
  }

  renderDificuldadeCards();
  syncStep3Inputs();

  els.horas?.addEventListener('input', () => {
    state.wizard.step3.horas = parseFloat(els.horas.value) || 0;
    recalculate();
  });

  els.minhaHora?.addEventListener('input', () => {
    state.wizard.step3.minhaHora = parseFloat(els.minhaHora.value) || 0;
    recalculate();
  });

  const hiddenDificuldade = document.getElementById('step-3-dificuldade');
  if (hiddenDificuldade) {
    hiddenDificuldade.addEventListener('change', () => {
      selectDificuldade(hiddenDificuldade.value);
    });
  }

  els.margemExtra?.addEventListener('input', () => {
    // Campo em porcentagem (ex.: 10 = 10%)
    state.wizard.step3.margemExtra = (parseFloat(els.margemExtra.value) || 0) / 100;
    recalculate();
  });

  subscribe((prop) => {
    if (prop === 'computed' || String(prop).startsWith('computed.')) updatePreview();
  });

  els.btnSalvar?.addEventListener('click', () => {
    vibrate([40, 50, 40]);
    savePrecificacao();
  });

  els.btnNova?.addEventListener('click', () => {
    vibrate([30]);
    resetWizard();
    navigate('/precificar');
  });

  const btnCopiar = document.getElementById('btn-copiar-preco');
  if (btnCopiar) {
    btnCopiar.addEventListener('click', copiarPrecoTotal);
  }

  updatePreview();
}

function syncStep3Inputs() {
  const els = getEls();
  const step3 = state.wizard.step3;
  if (els.horas) els.horas.value = step3.horas || '';
  if (els.minhaHora) els.minhaHora.value = step3.minhaHora || state.data.config.valor_hora_base || 15;
  if (els.margemExtra) els.margemExtra.value = Math.round((Number(step3.margemExtra) || 0) * 100);
  renderDificuldadeCards();
}

/**
 * Render radio cards for Dificuldade
 */
function renderDificuldadeCards() {
  const container = document.getElementById('dificuldade-cards');
  const hiddenSelect = document.getElementById('step-3-dificuldade');
  if (!container || !hiddenSelect) return;

  const current = state.wizard.step3.dificuldade || 'medio';
  const dificuldades = [
    { value: 'facil', label: 'Fácil', cor: 'success', orixa: 'Oxalá' },
    { value: 'medio', label: 'Médio', cor: 'warning', orixa: 'Oxóssi' },
    { value: 'alto', label: 'Alto', cor: 'error', orixa: 'Xangô' },
  ];

  container.innerHTML = dificuldades.map((d) => {
    const isSelected = current === d.value;
    const margem = margemDoNivel(d.value, state.data.reguaMargem, DIFICULDADE_FALLBACK[d.value]);
    return `
      <article class="card card-interactive choice-card ${isSelected ? 'selected' : ''}"
               role="radio"
               aria-checked="${isSelected}"
               tabindex="0"
               data-dificuldade="${d.value}">
        <p class="text-title-sm font-semibold mb-1">${d.label}</p>
        <p class="text-caption text-secondary mb-1">Lucro: ${Math.round(margem * 100)}%</p>
        <p class="text-overline text-tertiary">${d.orixa}</p>
      </article>
    `;
  }).join('');

  container.querySelectorAll('[data-dificuldade]').forEach((card) => {
    const select = () => selectDificuldade(card.dataset.dificuldade);
    card.addEventListener('click', select);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select();
      }
    });
  });

  hiddenSelect.value = current;
}

function selectDificuldade(dificuldade) {
  if (!['facil', 'medio', 'alto'].includes(dificuldade)) return;
  state.wizard.step3.dificuldade = dificuldade;
  // Dificuldade escolhida define a margem de lucro (não altera o fator da padronização)
  state.wizard.step3.margemLucroOverride = margemDoNivel(
    dificuldade,
    state.data.reguaMargem,
    DIFICULDADE_FALLBACK[dificuldade]
  );

  document.querySelectorAll('#dificuldade-cards [data-dificuldade]').forEach((card) => {
    const isSelected = card.dataset.dificuldade === dificuldade;
    card.classList.toggle('selected', isSelected);
    card.setAttribute('aria-checked', String(isSelected));
  });
  const hiddenSelect = document.getElementById('step-3-dificuldade');
  if (hiddenSelect) hiddenSelect.value = dificuldade;

  vibrate([20]);
  recalculate();
  notifyChange('wizard');
}

function updatePreview() {
  const els = getEls();
  const c = state.computed;
  if (!c || !els.prevMateriais) return;

  els.prevMateriais.textContent = formatCurrency(c.custoMateriais);
  if (els.prevHoras) els.prevHoras.textContent = `${Number(c.horas || 0).toFixed(1)}h`;
  if (els.prevFator) els.prevFator.textContent = Number(c.fatorDificuldade || 1).toFixed(1);
  if (els.prevMaoObra) els.prevMaoObra.textContent = formatCurrency(c.maoDeObra);
  if (els.prevSubtotal) els.prevSubtotal.textContent = formatCurrency(c.subtotal);
  if (els.prevLucro) els.prevLucro.textContent = formatCurrency(c.subtotal * (c.margemLucro || 0));
  if (els.prevBase) els.prevBase.textContent = formatCurrency(c.precoBase);
  if (els.prevTotal) els.prevTotal.textContent = formatCurrency(c.total);
}

async function copiarPrecoTotal() {
  const c = state.computed;
  if (!c) return;

  const texto = `R$ ${Number(c.total || 0).toFixed(2).replace('.', ',')}`;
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
    showToast('Escolha o tipo e o tamanho da peça', 'warning');
    return;
  }

  const tipo = data.tipos.find((t) => t.id === wizard.step1.tipo);
  const tamanho = data.tamanhos.find((t) => t.tamanho === wizard.step1.tamanho);

  const preco = {
    id: `PRC-${Date.now()}`,
    data: hojeISO(),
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
    notifyChange('data.historico');
    window.dispatchEvent(new CustomEvent('precificador:changed'));
    showToast('Preço salvo no histórico!', 'success');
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
    step3: {
      horas: 0,
      minhaHora: Number(state.data.config.valor_hora_base) || 15,
      dificuldade: '',
      margemLucroOverride: null,
      margemExtra: 0.10,
    },
  };
  syncWizardUI();
  recalculate();
  notifyChange('wizard');
}

/**
 * Reaplica os valores unitários aplicados aos materiais já adicionados
 * quando compras, insumos ou a regra do valor mudam.
 */
export function refreshWizardData() {
  const { materiais } = state.wizard.step2;
  if (Array.isArray(materiais)) {
    materiais.forEach((material) => {
      const insumo = state.data.insumos.find((i) => i.id === material.insumo);
      if (insumo) {
        material.unidade = insumo.unidade || material.unidade || 'un';
        material.valorUnitario = getValorAplicado(insumo);
      }
      material.subtotal = (Number(material.quantidade) || 0) * (Number(material.valorUnitario) || 0);
    });
  }
  recalculate();
  syncWizardUI();
}

/**
 * Sincroniza todos os controles do wizard com o estado atual.
 * Usado ao editar uma peça do histórico.
 */
export function syncWizardUI() {
  const els = getEls();
  const { step1 } = state.wizard;

  renderTipoCards();
  renderTamanhoCards();
  renderDificuldadeCards();
  renderMateriais();
  syncStep3Inputs();

  if (els.qtd) els.qtd.value = step1.quantidade || 1;
  updatePreview();
}

// ============================================================
// INIT
// ============================================================
export function initWizard() {
  initStep1();
  initStep2();
  initStep3();
}
