import { test as base, chromium } from '@playwright/test';

/**
 * Fixture para conectar ao Obscura via CDP
 * 
 * Uso: nos testes, importe deste arquivo em vez de '@playwright/test'
 * import { test, expect } from './obscura.fixture.js';
 * 
 * O endpoint CDP vem da configuração do projeto (playwright.config.js):
 * projects: [{ name: 'obscura', use: { obscuraCDP: 'ws://127.0.0.1:9222' } }]
 * 
 * Fallback: se OBSCURA_CDP não estiver configurado, usa chromium normal
 */
export const test = base.extend({
  // Browser fixture que lê obscuraCDP do project config
  browser: async ({}, use, workerInfo) => {
    // Lê o endpoint do project config via workerInfo.project.use
    const obscuraCDP = workerInfo.project.use?.obscuraCDP;
    
    if (!obscuraCDP) {
      // Fallback para chromium normal se não houver endpoint Obscura
      const browser = await chromium.launch();
      await use(browser);
      await browser.close();
      return;
    }

    // Conecta ao CDP do Obscura com retry e timeout maior
    let browser;
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        browser = await chromium.connectOverCDP(obscuraCDP, {
          timeout: 60000,  // 60s para conexão inicial
        });
        break;
      } catch (err) {
        lastError = err;
        console.log(`[Obscura] Tentativa ${attempt}/3 falhou: ${err.message}. Aguardando 2s...`);
        await new Promise(r => setTimeout(r, 2000));
      }
    }
    
    if (!browser) {
      throw new Error(`Falha ao conectar ao Obscura CDP em ${obscuraCDP} após 3 tentativas: ${lastError?.message}`);
    }

    console.log('[Obscura] Conectado com sucesso via CDP');
    await use(browser);
    await browser.close();
  },

  // Context isolado por teste (opcional, mas recomendado para isolamento)
  context: async ({ browser }, use) => {
    const context = await browser.newContext();
    await use(context);
    await context.close();
  },

  // Page padrão já isolada
  page: async ({ context }, use) => {
    const page = await context.newPage();
    // Timeout maior para navegações SPA no Obscura
    page.setDefaultNavigationTimeout(120000);
    page.setDefaultTimeout(60000);
    await use(page);
    await page.close();
  },
});

export { expect } from '@playwright/test';