/* ============================================================
   PRECIFICADOR DA DANIELLE — STATE MANAGEMENT
   Estado reativo (Proxy) + persistência IndexedDB + auto-save
   ============================================================ */

import { calcularPreco, encontrarPadrao } from './pricing.js';
import { showToast } from './components.js';

const DB_NAME = 'PrecificadorDB';
const DB_VERSION = 1;
const STORES = {
  INSUMOS: 'insumos',
  COMPRAS: 'compras',
  TIPOS: 'tipos',
  TAMANHOS: 'tamanhos',
  PADRONIZACAO: 'padronizacao',
  CONFIG: 'config',
  REGUA_MARGEM: 'reguaMargem',
  HISTORICO: 'historico',
};

export const DEFAULT_CONFIG = {
  valor_hora_base: 15,
  regra_valor_insumo: 'maior',
  valor_min_peca: 0,
};

// ============================================================
// INDEXEDDB WRAPPER
// ============================================================
class IDBWrapper {
  constructor() {
    this.db = null;
    this.ready = this.init();
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        Object.values(STORES).forEach((store) => {
          if (!db.objectStoreNames.contains(store)) {
            const objectStore = db.createObjectStore(store, { keyPath: 'id' });
            if (store === 'config') {
              objectStore.createIndex('chave', 'chave', { unique: false });
            }
            if (store === 'compras') {
              objectStore.createIndex('insumo', 'insumo', { unique: false });
              objectStore.createIndex('data', 'data', { unique: false });
            }
            if (store === 'padronizacao') {
              objectStore.createIndex('chave', 'chave', { unique: true });
            }
            if (store === 'historico') {
              objectStore.createIndex('data', 'data', { unique: false });
            }
          }
        });
      };
    });
  }

  async ensureReady() {
    await this.ready;
  }

  async getAll(storeName) {
    await this.ensureReady();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async get(storeName, id) {
    await this.ensureReady();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async put(storeName, item) {
    await this.ensureReady();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const request = store.put(item);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async delete(storeName, id) {
    await this.ensureReady();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async clear(storeName) {
    await this.ensureReady();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const request = store.clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getByIndex(storeName, indexName, value) {
    await this.ensureReady();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const index = store.index(indexName);
      const request = index.getAll(value);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
}

const idb = new IDBWrapper();

// ============================================================
// REACTIVE STATE (Proxy de topo)
// Nota: o Proxy observa atribuições de topo (ex.: state.computed = ...,
// state.wizard = ...). Mutações aninhadas (state.wizard.step1.tipo = ...)
// precisam chamar notifyChange()/recalculate() explicitamente.
// ============================================================
function createReactiveState(initialState) {
  const listeners = new Set();

  const state = new Proxy(initialState, {
    set(target, prop, value) {
      target[prop] = value;
      listeners.forEach((listener) => {
        try {
          listener(prop, value, target);
        } catch (err) {
          console.error('[State] listener error:', err);
        }
      });
      return true;
    },
    get(target, prop) {
      return target[prop];
    },
  });

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function getState() {
    return { ...state };
  }

  function setState(partial) {
    Object.assign(state, partial);
  }

  function notifyChange(prop = 'state') {
    listeners.forEach((listener) => {
      try {
        listener(prop, state[prop], state);
      } catch (err) {
        console.error('[State] listener error:', err);
      }
    });
  }

  return { state, subscribe, getState, setState, notifyChange };
}

// ============================================================
// APP STATE — Estrutura inicial
// ============================================================
const initialState = {
  wizard: {
    currentStep: 1,
    step1: {
      tipo: '',
      tamanho: '',
      quantidade: 1,
    },
    step2: {
      materiais: [], // [{ insumo, quantidade, unidade, valorUnitario, subtotal }]
    },
    step3: {
      horas: 0,
      minhaHora: 15,
      dificuldade: '',
      margemLucroOverride: null,
      margemExtra: 0.10,
    },
  },

  ui: {
    loading: false,
    toast: null,
    modal: null,
    offline: false,
  },

  data: {
    insumos: [],
    compras: [],
    tipos: [],
    tamanhos: [],
    padronizacao: [],
    config: { ...DEFAULT_CONFIG },
    reguaMargem: [],
    historico: [],
  },

  computed: {
    custoMateriais: 0,
    horas: 0,
    fatorDificuldade: 1,
    maoDeObra: 0,
    subtotal: 0,
    margemLucro: 0,
    nivel: '',
    precoBase: 0,
    precoSugerido: 0,
    total: 0,
  },
};

const { state, subscribe, getState, setState, notifyChange } = createReactiveState(initialState);

// ============================================================
// WIZARD HELPERS
// ============================================================
function collectWizardState() {
  const { wizard } = state;
  const step1 = wizard.step1 || {};
  const step2 = wizard.step2 || {};
  const step3 = wizard.step3 || {};
  return {
    currentStep: wizard.currentStep || 1,
    step1: {
      tipo: step1.tipo || '',
      tamanho: step1.tamanho || '',
      quantidade: Number(step1.quantidade) || 1,
    },
    step2: {
      materiais: Array.isArray(step2.materiais)
        ? step2.materiais.map((m) => ({
            insumo: m.insumo || '',
            quantidade: Number(m.quantidade) || 0,
            unidade: m.unidade || 'un',
            valorUnitario: Number(m.valorUnitario) || 0,
            subtotal: Number(m.subtotal) || 0,
          }))
        : [],
    },
    step3: {
      horas: Number(step3.horas) || 0,
      minhaHora: Number(step3.minhaHora) || Number(state.data.config?.valor_hora_base) || 15,
      dificuldade: step3.dificuldade || '',
      margemLucroOverride: step3.margemLucroOverride != null ? Number(step3.margemLucroOverride) : null,
      margemExtra: step3.margemExtra != null ? Number(step3.margemExtra) : 0,
    },
  };
}

function normalizeWizard(saved) {
  const base = collectWizardState();
  if (!saved || typeof saved !== 'object') return base;
  const s1 = saved.step1 || {};
  const s2 = saved.step2 || {};
  const s3 = saved.step3 || {};
  return {
    currentStep: saved.currentStep || 1,
    step1: {
      tipo: s1.tipo || '',
      tamanho: s1.tamanho || '',
      quantidade: Number(s1.quantidade) || 1,
    },
    step2: {
      materiais: Array.isArray(s2.materiais) ? s2.materiais : [],
    },
    step3: {
      horas: Number(s3.horas) || 0,
      minhaHora: Number(s3.minhaHora) || 15,
      dificuldade: s3.dificuldade || '',
      margemLucroOverride: s3.margemLucroOverride != null ? Number(s3.margemLucroOverride) : null,
      margemExtra: s3.margemExtra != null ? Number(s3.margemExtra) : 0.10,
    },
  };
}

function normalizeConfig(config) {
  if (!config || typeof config !== 'object') return { ...DEFAULT_CONFIG };
  // Suporta apenas o formato atual (um único registro com id 'config').
  const valido = ['valor_hora_base', 'regra_valor_insumo', 'valor_min_peca']
    .some((k) => config[k] !== undefined);
  if (!valido) return { ...DEFAULT_CONFIG };
  return {
    id: 'config',
    valor_hora_base: Number(config.valor_hora_base) || DEFAULT_CONFIG.valor_hora_base,
    regra_valor_insumo: config.regra_valor_insumo === 'ultimo' ? 'ultimo' : 'maior',
    valor_min_peca: Number(config.valor_min_peca) || 0,
  };
}

// ============================================================
// COMPUTED — Recalcula o preço da peça
// ============================================================
function recalculate() {
  const { wizard, data } = state;
  if (!wizard || !data) return;

  const padrao = encontrarPadrao(data, wizard.step1.tipo, wizard.step1.tamanho);
  const horasInformadas = Number(wizard.step3.horas) || 0;
  const horas = horasInformadas > 0 ? horasInformadas : Number(padrao?.horas_estimadas) || 0;
  const fator = Number(padrao?.fator_dificuldade) || 1;
  const minhaHora = Number(wizard.step3.minhaHora) || Number(data.config?.valor_hora_base) || 15;

  const resultado = calcularPreco({
    materiais: wizard.step2.materiais,
    horas,
    minhaHora,
    fator,
    margemLucroOverride: wizard.step3.margemLucroOverride,
    reguaMargem: data.reguaMargem,
    margemExtra: wizard.step3.margemExtra,
    valorMinPeca: data.config?.valor_min_peca,
    quantidade: wizard.step1.quantidade,
  });

  state.computed = resultado;
}

// ============================================================
// PERSISTÊNCIA — Auto-save no IndexedDB (debounce)
// ============================================================
let saveTimer = null;

function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    saveToIDB();
  }, 250);
}

async function saveToIDB() {
  try {
    await idb.put(STORES.CONFIG, { id: 'wizard', ...collectWizardState() });
    await idb.put(STORES.CONFIG, { id: 'config', ...normalizeConfig(state.data.config) });
  } catch (err) {
    console.error('[State] Auto-save failed:', err);
    showToast('Falha ao salvar automaticamente', 'error');
  }
}

async function loadFromIDB() {
  try {
    const wizard = await idb.get(STORES.CONFIG, 'wizard');
    state.wizard = normalizeWizard(wizard);

    const config = normalizeConfig(await idb.get(STORES.CONFIG, 'config'));
    state.data.config = config;

    state.data.insumos = await idb.getAll(STORES.INSUMOS);
    state.data.compras = await idb.getAll(STORES.COMPRAS);
    state.data.tipos = await idb.getAll(STORES.TIPOS);
    state.data.tamanhos = await idb.getAll(STORES.TAMANHOS);
    state.data.padronizacao = await idb.getAll(STORES.PADRONIZACAO);
    state.data.reguaMargem = await idb.getAll(STORES.REGUA_MARGEM);
    state.data.historico = await idb.getAll(STORES.HISTORICO);
  } catch (err) {
    console.error('[State] Load failed:', err);
  }
}

// Garante persistência do wizard/config sempre que o cálculo rodar
subscribe((prop) => {
  if (prop === 'computed') scheduleSave();
});

export {
  state,
  subscribe,
  getState,
  setState,
  notifyChange,
  recalculate,
  scheduleSave,
  loadFromIDB,
  saveToIDB,
  collectWizardState,
  normalizeConfig,
  idb,
  STORES,
};
