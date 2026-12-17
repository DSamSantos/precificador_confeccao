/* ============================================================
   PRECIFICADOR DA DANIELLE — STATE MANAGEMENT
   Proxy-based reactive state com persistência IndexedDB
   ============================================================ */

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
              objectStore.createIndex('chave', 'chave', { unique: true });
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
    if (!this.db) await this.ready;
  }

  // Generic CRUD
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

  // Index queries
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

// Singleton
const idb = new IDBWrapper();

// ============================================================
// REACTIVE STATE (Proxy-based)
// ============================================================
function createReactiveState(initialState) {
  const listeners = new Set();

  const state = new Proxy(initialState, {
    set(target, prop, value) {
      target[prop] = value;
      listeners.forEach((listener) => listener(prop, value, target));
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

  return { state, subscribe, getState, setState };
}

// ============================================================
// APP STATE — Estrutura inicial
// ============================================================
const initialState = {
  // Wizard state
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
      horas: 5,
      minhaHora: 15,
      dificuldade: 'medio',
      margemExtra: 0.10,
    },
  },

  // UI state
  ui: {
    loading: false,
    toast: null,
    modal: null,
    offline: false,
  },

  // Data (carregado do IndexedDB)
  data: {
    insumos: [],
    compras: [],
    tipos: [],
    tamanhos: [],
    padronizacao: [],
    config: {},
    reguaMargem: [],
    historico: [],
  },

  // Computed (não persistido)
  computed: {
    custoMateriais: 0,
    maoDeObra: 0,
    fatorDificuldade: 1,
    subtotal: 0,
    margemLucro: 0,
    precoBase: 0,
    precoSugerido: 0,
    total: 0,
  },
};

// ============================================================
// COMPUTED HELPERS
// ============================================================
function recalculate() {
  const { wizard, data } = state;

  // Ensure wizard and data exist
  if (!wizard || !data) {
    console.warn('[State] recalculate() called with undefined state – returning early');
    return;
  }

  // Custo materiais
  const custoMateriais = Array.isArray(wizard.step2.materiais)
    ? wizard.step2.materiais.reduce((sum, m) => sum + (m.subtotal || 0), 0)
    : 0;

  // Horas e fator da padronização
  // Capitalize first letter of tipo for padrao lookup (padrao uses "Festa-M", "Ração-PP", etc.)
  const tipo = wizard.step1.tipo || '';
  const tipoCapitalized = tipo ? tipo.charAt(0).toUpperCase() + tipo.slice(1) : '';
  const tamanho = typeof wizard.step1.tamanho === 'string' ? wizard.step1.tamanho.toUpperCase() : '';
  const chave = `${tipoCapitalized}-${tamanho}`;
  const padrao = data.padronizacao?.find((p) => p.chave === chave) || {};

  const horas = (wizard.step3.horas || 0) || (padrao?.horas_estimadas || 0);

  // Use override factor from difficulty selection if set, otherwise use padrao factor
  const fator = wizard.step3.fatorDificuldadeOverride ?? wizard.step3.fatorDificuldade ?? (padrao?.fator_dificuldade || 1);

  // Mão de obra
  const maoDeObra = horas * (wizard.step3.minhaHora || 0);

  // Subtotal
  const subtotal = (custoMateriais + maoDeObra) * fator;

  // Margem de lucro via régua
  let margemLucro = 0;
  if (Array.isArray(data.reguaMargem)) {
    for (const regra of data.reguaMargem) {
      if (fator <= regra.fatorMax) {
        margemLucro = regra.margemLucro;
        break;
      }
    }
  }

  // Preços
  const precoBase = subtotal * (1 + (margemLucro || 0));
  const precoSugerido = Math.max(precoBase * (1 + (wizard.step3.margemExtra || 0)), data.config?.valor_min_peca || 0);
  const total = (precoSugerido || 0) * (wizard.step1.quantidade || 0);

  state.computed = {
    custoMateriais,
    horas,
    fatorDificuldade: fator,
    maoDeObra,
    subtotal,
    margemLucro,
    precoBase,
    precoSugerido,
    total,
  };
}

// ============================================================
// PERSISTÊNCIA — Auto-save no IndexedDB
// ============================================================
const STORAGE_KEYS = {
  WIZARD: 'wizard',
  CONFIG: 'config',
};

async function saveToIDB() {
  try {
    // Salva wizard
    await idb.put(STORES.CONFIG, { id: 'wizard', ...state.wizard });
    // Salva config
    await idb.put(STORES.CONFIG, { id: 'config', ...state.data.config });
  } catch (err) {
    console.error('[State] Auto-save failed:', err);
  }
}

async function loadFromIDB() {
  try {
    // Carrega wizard
    const wizard = await idb.get(STORES.CONFIG, 'wizard');
    if (wizard) state.wizard = wizard;

    // Carrega config
    const config = await idb.get(STORES.CONFIG, 'config');
    if (config) state.data.config = config;

    // Carrega dados de referência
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

// ============================================================
// SUBSCRIBE AUTO-SAVE + RECALCULATE
// ============================================================
subscribe((prop) => {
  if (prop.startsWith('wizard.') || prop.startsWith('data.config')) {
    recalculate();
    saveToIDB();
  }
});

// ============================================================
// EXPORTS
// ============================================================
export {
  state,
  subscribe,
  getState,
  setState,
  recalculate,
  loadFromIDB,
  saveToIDB,
  idb,
  STORES,
};