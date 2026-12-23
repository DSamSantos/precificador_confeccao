import { signal, computed, effect } from '@preact/signals';
import { openDB } from 'idb';

/**
 * Global Signals Store with IndexedDB persistence
 * Entities: compras, insumos, tipos, tamanhos, padroes, precificacoes, config
 */

const DB_NAME = 'precificador-db';
const DB_VERSION = 1;
const STORES = ['compras', 'insumos', 'tipos', 'tamanhos', 'padroes', 'precificacoes', 'config'];

// Signal for DB readiness
export const dbReady = signal(false);
export const dbError = signal(null);

// Entity signals (reactive arrays)
export const entities = {
  compras: signal([]),
  insumos: signal([]),
  tipos: signal([]),
  tamanhos: signal([]),
  padroes: signal([]),
  precificacoes: signal([]),
  config: signal({})
};

// Debounced persistence
const persistTimers = new Map();
const PERSIST_DELAY = 300;

function schedulePersist(storeName) {
  clearTimeout(persistTimers.get(storeName));
  persistTimers.set(storeName, setTimeout(() => persistStore(storeName), PERSIST_DELAY));
}

async function persistStore(storeName) {
  if (!dbReady.value) return;
  try {
    const db = await getDB();
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    // Clear and rewrite all (simple approach for small datasets)
    await store.clear();
    for (const item of entities[storeName].value) {
      await store.put(item);
    }
    await tx.done;
  } catch (e) {
    console.error(`[Store] Persist failed for ${storeName}:`, e);
  }
}

// Initialize IndexedDB
let dbPromise = null;

export async function getDB() {
  if (dbPromise) return dbPromise;

  dbPromise = openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      for (const storeName of STORES) {
        if (!db.objectStoreNames.contains(storeName)) {
          const store = db.createObjectStore(storeName, { keyPath: 'id', autoIncrement: true });
          // Common indexes
          if (storeName === 'compras') store.createIndex('insumo', 'insumo');
          if (storeName === 'insumos') store.createIndex('ativo', 'ativo');
          if (storeName === 'padroes') store.createIndex('tipo-tamanho', ['tipo', 'tamanho'], { unique: true });
          if (storeName === 'precificacoes') store.createIndex('data', 'data');
        }
      }
    }
  });

  try {
    const db = await dbPromise;
    dbReady.value = true;
    return db;
  } catch (e) {
    dbError.value = e;
    throw e;
  }
}

// Hydrate all stores from IndexedDB
export async function hydrateStore() {
  const db = await getDB();
  for (const storeName of STORES) {
    try {
      const items = await db.getAll(storeName);
      entities[storeName].value = items;
    } catch (e) {
      console.error(`[Store] Hydrate failed for ${storeName}:`, e);
    }
  }
}

// CRUD Actions
export const actions = {
  // Generic CRUD
  async create(storeName, data) {
    const db = await getDB();
    const id = await db.add(storeName, { ...data, createdAt: Date.now() });
    const newItem = { ...data, id };
    entities[storeName].value = [...entities[storeName].value, newItem];
    return newItem;
  },

  async update(storeName, id, data) {
    const db = await getDB();
    await db.put(storeName, { ...data, id });
    entities[storeName].value = entities[storeName].value.map(item =>
      item.id === id ? { ...item, ...data } : item
    );
  },

  async delete(storeName, id) {
    const db = await getDB();
    await db.delete(storeName, id);
    entities[storeName].value = entities[storeName].value.filter(item => item.id !== id);
  },

  async clear(storeName) {
    const db = await getDB();
    await db.clear(storeName);
    entities[storeName].value = [];
  },

  // Config helpers
  async getConfig(key, defaultValue) {
    const config = entities.config.value.find(c => c.key === key);
    return config ? config.value : defaultValue;
  },

  async setConfig(key, value) {
    const existing = entities.config.value.findIndex(c => c.key === key);
    if (existing >= 0) {
      await actions.update('config', entities.config.value[existing].id, { key, value });
    } else {
      await actions.create('config', { key, value });
    }
  },

  // Seed data (run once)
  async seedIfEmpty() {
    const counts = await Promise.all(STORES.map(s => getDB().then(db => db.count(s))));
    if (counts.every(c => c === 0)) {
      await import('@lib/seed').then(m => m.seedDatabase(actions));
    }
  }
};

// Derived selectors (computed signals)
export const selectors = {
  // Insumos ativos para selects
  insumosAtivos: computed(() => entities.insumos.value.filter(i => i.ativo !== false)),

  // Tipos para selects
  tiposList: computed(() => entities.tipos.value),

  // Tamanhos ordenados
  tamanhosList: computed(() => [...entities.tamanhos.value].sort((a, b) => (a.ordem || 0) - (b.ordem || 0))),

  // Padrões por tipo+tamanho
  padroesMap: computed(() => {
    const map = {};
    for (const p of entities.padroes.value) {
      map[`${p.tipo}-${p.tamanho}`] = p;
    }
    return map;
  }),

  // Precificações ordenadas por data (mais recente primeiro)
  precificacoesRecentes: computed(() =>
    [...entities.precificacoes.value].sort((a, b) => (b.data || 0) - (a.data || 0))
  ),

  // Config como objeto simples
  configObject: computed(() => {
    const obj = {};
    for (const c of entities.config.value) obj[c.key] = c.value;
    return obj;
  })
};

// Initialize on module load
if (typeof window !== 'undefined') {
  hydrateStore().catch(e => {
    dbError.value = e;
    console.error('[Store] Initialization failed:', e);
  });
}

// Export everything
export function useStore() {
  return { entities, actions, selectors, dbReady, dbError };
}