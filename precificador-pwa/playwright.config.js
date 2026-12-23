import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright config com suporte a Edge/Chrome via CDP (ws://127.0.0.1:9222)
 * 
 * Para rodar com Edge/Chrome CDP:
 * 1. Inicie Edge/Chrome: `msedge --remote-debugging-port=9222 --user-data-dir=C:\temp\edge-debug`
 * 2. Rode os testes: `npm run test:e2e -- --project=edge-cdp`
 * 
 * Ou use a variável de ambiente: `EDGE_CDP=ws://127.0.0.1:9222 npm run test:e2e`
 */
const useEdgeCDP = process.env.EDGE_CDP || process.env.npm_config_edge_cdp;

const projects = [
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'] },
  },
  {
    name: 'mobile-chrome',
    use: { ...devices['Pixel 5'] },
  },
];

// Projeto Edge CDP: conecta no Edge rodando com --remote-debugging-port
if (useEdgeCDP) {
  projects.unshift({
    name: 'edge-cdp',
    use: {
      ...devices['Desktop Chrome'],
      // Conecta via fixture personalizada (veja tests/e2e/edge.fixture.js)
      // Use HTTP endpoint (http://127.0.0.1:9222), Playwright descobre WebSocket automaticamente
      edgeCDP: useEdgeCDP.replace(/^ws:/, 'http:'),
      actionTimeout: 30000,
      navigationTimeout: 120000,
    },
  });
}

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects,
  webServer: {
    command: 'npx vite --port 3000',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
  timeout: 60000,
  expect: {
    timeout: 10000,
  },
});