import { test as base, chromium } from '@playwright/test';

/**
 * Fixture para conectar ao Edge/Chrome via CDP
 * 
 * Uso: nos testes, importe deste arquivo em vez de '@playwright/test'
 * import { test, expect } from './edge.fixture.js';
 * 
 * O endpoint CDP vem da configuração do projeto (playwright.config.js):
 * projects: [{ name: 'edge-cdp', use: { edgeCDP: 'http://127.0.0.1:9222' } }]
 * 
 * Requer que o Edge/Chrome já esteja rodando com remote debugging:
 * `msedge --remote-debugging-port=9222 --user-data-dir=C:\temp\edge-debug`
 * Browser é reutilizado entre testes (worker-scoped) para estabilidade.
 */
let sharedBrowser = null;

export const test = base.extend({
  // Browser fixture worker-scoped (reutiliza conexão entre testes)
  browser: async ({}, use, workerInfo) => {
    const edgeCDP = workerInfo.project.use?.edgeCDP;
    
    if (!edgeCDP) {
      throw new Error(
        'EDGE_CDP não configurado. Inicie Edge/Chrome: ' +
        '`msedge --remote-debugging-port=9222 --user-data-dir=C:\\temp\\edge-debug` ' +
        'e defina EDGE_CDP=http://127.0.0.1:9222 ou use --project=edge-cdp'
      );
    }

    // Reutiliza browser se já conectado
    if (sharedBrowser) {
      console.log('[Edge CDP] Reutilizando browser existente');
      await use(sharedBrowser);
      return;
    }

    // Conecta ao CDP do Edge com retry
    let browser;
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        browser = await chromium.connectOverCDP(edgeCDP, {
          timeout: 60000,
        });
        break;
      } catch (err) {
        lastError = err;
        console.log(`[Edge CDP] Tentativa ${attempt}/3 falhou: ${err.message}. Aguardando 2s...`);
        await new Promise(r => setTimeout(r, 2000));
      }
    }
    
    if (!browser) {
      throw new Error(`Falha ao conectar ao Edge CDP em ${edgeCDP} após 3 tentativas: ${lastError?.message}`);
    }

    sharedBrowser = browser;
    console.log(`[Edge CDP] Conectado com sucesso via CDP: ${edgeCDP}`);
    await use(browser);
    
    // Não fecha o browser - mantém vivo para próximos testes
  },

  // Context isolado por teste
  context: async ({ browser }, use) => {
    const context = await browser.newContext();
    await use(context);
    await context.close();
  },

  // Page padrão já isolada
  page: async ({ context }, use) => {
    const page = await context.newPage();
    page.setDefaultNavigationTimeout(180000);
    page.setDefaultTimeout(120000);
    await use(page);
    await page.close();
  },
});

export { expect } from '@playwright/test';