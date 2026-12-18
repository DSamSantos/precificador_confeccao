/* ============================================================
   PRECIFICADOR DA DANIELLE — E2E (roteiro automatizado)
   Requer o dev server rodando em BASE_URL (default http://localhost:3000).
   Usa puppeteer-core + navegador Chromium/Edge já instalado na máquina.

   Uso:
     cd precificador-pwa
     npm run dev            # em outro terminal
     npm run test:e2e

   Variáveis opcionais:
     BASE_URL=http://localhost:3000
     BROWSER_PATH=C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe
   ============================================================ */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const CANDIDATOS_NAVEGADOR = [
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);

const executablePath = CANDIDATOS_NAVEGADOR.find((p) => fs.existsSync(p));
if (!executablePath) {
  console.error('Navegador Chromium/Edge não encontrado. Defina BROWSER_PATH.');
  process.exit(1);
}

const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
});

const page = await browser.newPage();
const logs = [];
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') logs.push(`[${m.type()}] ${m.text()}`);
});
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
page.on('dialog', async (d) => { await d.accept(); });

await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (sel) => page.$eval(sel, (el) => el.textContent.trim());
const click = async (sel) => {
  await page.waitForSelector(sel, { visible: true, timeout: 8000 });
  await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: 'center', behavior: 'instant' }), sel);
  await sleep(100);
  const alvo = await page.evaluate((s) => {
    const el = document.querySelector(s);
    const r = el.getBoundingClientRect();
    const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return { ok: top === el || el.contains(top) };
  }, sel);
  assert.equal(alvo.ok, true, `elemento encoberto ou fora da tela: ${sel}`);
  await page.click(sel);
};
const waitScreen = (id) => page.waitForFunction(
  (screenId) => document.querySelector('.screen.active')?.id === screenId && !document.querySelector('.screen.exiting'),
  { timeout: 8000 },
  id
);
const setValue = async (sel, value) => {
  await page.$eval(sel, (el, v) => {
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
};
const go = async (hash, screenId) => {
  await page.evaluate((h) => { location.hash = h; }, hash);
  await waitScreen(screenId);
  await sleep(400);
};
const rowsTexto = () => page.$$eval('#historico-body tr', (rows) => rows.map((tr) => tr.innerText.replace(/\s+/g, ' ')));
const normalizar = (s) => s.replace(/\u00a0/g, ' ');

let etapa = 'início';
const passos = [];

try {
  etapa = 'limpar dados locais';
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await page.evaluate(async () => {
    const dbs = await indexedDB.databases();
    await Promise.all(dbs.map((d) => new Promise((res) => {
      const req = indexedDB.deleteDatabase(d.name);
      req.onsuccess = req.onerror = req.onblocked = res;
    })));
    localStorage.clear();
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await sleep(1200);

  // ---------- 1. Cadastrar compra ----------
  etapa = 'cadastrar compra';
  await go('#/cadastrar', 'screen-cadastrar');
  await click('#screen-cadastrar [data-section="compras"]');
  await page.waitForSelector('#btn-nova-compra', { visible: true });
  await click('#btn-nova-compra');
  await page.waitForSelector('#form-compra');
  const dataDefault = await page.$eval('#compra-data', (el) => el.value);
  assert.match(dataDefault, /^\d{4}-\d{2}-\d{2}$/);
  await page.select('#compra-insumo', 'INS-001');
  await setValue('#compra-qtd', '2');
  await setValue('#compra-total', '50');
  await setValue('#compra-fornecedor', 'Loja Teste');
  assert.equal(normalizar(await text('#compra-unitario')), 'Valor unitário: R$ 25,00');
  await click('#btn-salvar-compra');
  await sleep(500);
  const compras = await page.$$eval('.sheet tbody tr', (rows) => rows.map((tr) => tr.innerText.replace(/\s+/g, ' ')));
  assert.ok(compras.some((r) => r.includes('Tecido Voal 100% algodão') && r.includes('R$ 25,00') && r.includes('R$ 50,00')));
  await click('.sheet [data-close]');
  await sleep(500);
  passos.push('compra cadastrada (valor unitário R$ 25,00)');

  // ---------- 2. Precificar Festa M com o tecido comprado ----------
  etapa = 'precificar Festa M';
  await go('#/precificar', 'screen-1');
  await click('#tipo-cards [data-tipo-id="TIP-002"]');
  await click('#tamanho-cards [data-tamanho="M"]');
  await click('#btn-prox-1');
  await waitScreen('screen-2');
  await sleep(500);
  await click('#btn-add-material');
  await sleep(250);
  await page.select('#materiais-body select[data-field="insumo"]', 'INS-001');
  await sleep(250);
  await setValue('#materiais-body input[data-field="quantidade"]', '2');
  await sleep(250);
  await click('#btn-prox-2');
  await waitScreen('screen-3');
  await sleep(500);

  assert.equal(await text('#prev-horas'), '5.0h');
  assert.equal(await text('#prev-fator'), '1.4');
  assert.equal(normalizar(await text('#prev-materiais')), 'R$ 50,00');
  assert.equal(normalizar(await text('#prev-subtotal')), 'R$ 175,00');
  assert.equal(normalizar(await text('#prev-base')), 'R$ 245,00');
  assert.equal(normalizar(await text('#prev-total')), 'R$ 269,50');
  await click('#btn-salvar');
  await sleep(500);
  passos.push('Festa M precificada e salva (total R$ 269,50)');

  // ---------- 3. Nova peça: Ração PP (faixa até R$ 100) ----------
  etapa = 'precificar Ração PP';
  await click('#btn-nova');
  await waitScreen('screen-1');
  await sleep(500);
  await click('#tipo-cards [data-tipo-id="TIP-001"]');
  await click('#tamanho-cards [data-tamanho="PP"]');
  await click('#btn-prox-1');
  await waitScreen('screen-2');
  await sleep(500);
  await click('#btn-add-material');
  await sleep(250);
  await page.select('#materiais-body select[data-field="insumo"]', 'INS-006');
  await sleep(250);
  await click('#btn-prox-2');
  await waitScreen('screen-3');
  await sleep(500);
  assert.equal(normalizar(await text('#prev-total')), 'R$ 36,47');
  await click('#btn-salvar');
  await sleep(500);
  passos.push('Ração PP precificada e salva (total R$ 36,47)');

  // ---------- 4. Histórico: lista e filtros reais ----------
  etapa = 'filtros do histórico';
  await go('#/historico', 'screen-historico');
  let linhas = await rowsTexto();
  assert.equal(linhas.length, 3, 'seed + 2 peças salvas');
  assert.ok(linhas.some((l) => l.includes('Festa') && l.includes('R$ 269,50')));
  assert.ok(linhas.some((l) => l.includes('Ração') && l.includes('R$ 36,47')));

  // Este Mês
  await click('#historico-filtros [data-filter="mes"]');
  await sleep(250);
  const mesAtual = new Intl.DateTimeFormat('pt-BR', { month: '2-digit', year: 'numeric' }).format(new Date());
  linhas = await rowsTexto();
  const esperadoMes = await page.evaluate(() => {
    const agora = new Date();
    const prefixo = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}`;
    return window.PrecificadorApp.state.data.historico.filter((h) => String(h.data || '').startsWith(prefixo)).length;
  });
  assert.equal(linhas.length, esperadoMes);
  assert.ok(linhas.length >= 2);
  assert.ok(linhas.every((l) => l.endsWith('✏️ 📋 🗑️') || l.includes('R$')));
  passos.push(`filtro Este Mês → ${linhas.length} peça(s) em ${mesAtual}`);

  // Por Tipo
  await click('#historico-filtros [data-filter="tipo"]');
  await page.waitForSelector('#filtro-tipo', { visible: true });
  const opcoesTipo = await page.$$eval('#filtro-tipo option', (opts) => opts.map((o) => o.value));
  assert.deepEqual(opcoesTipo, ['', 'Festa', 'Ração']);
  await page.select('#filtro-tipo', 'Festa');
  await sleep(250);
  linhas = await rowsTexto();
  assert.equal(linhas.length, 2);
  assert.ok(linhas.every((l) => l.includes('Festa')));
  await page.select('#filtro-tipo', 'Ração');
  await sleep(250);
  linhas = await rowsTexto();
  assert.equal(linhas.length, 1);
  assert.ok(linhas[0].includes('Ração'));
  passos.push('filtro Por Tipo → Festa (2) / Ração (1)');

  // Faixa de Preço
  await click('#historico-filtros [data-filter="faixa"]');
  await page.waitForSelector('#filtro-faixa', { visible: true });
  await page.select('#filtro-faixa', 'ate100');
  await sleep(250);
  linhas = await rowsTexto();
  assert.equal(linhas.length, 1);
  assert.ok(linhas[0].includes('Ração'));
  await page.select('#filtro-faixa', '100a250');
  await sleep(250);
  linhas = await rowsTexto();
  assert.equal(linhas.length, 1);
  assert.ok(linhas[0].includes('R$ 237,16'));
  await page.select('#filtro-faixa', '250a500');
  await sleep(250);
  linhas = await rowsTexto();
  assert.equal(linhas.length, 1);
  assert.ok(linhas[0].includes('R$ 269,50'));
  passos.push('filtro Faixa de Preço → até 100 (1) / 100–250 (1) / 250–500 (1)');

  // Voltar para Todos
  await click('#historico-filtros [data-filter="todos"]');
  await sleep(250);
  linhas = await rowsTexto();
  assert.equal(linhas.length, 3);
  assert.equal(await page.$eval('#historico-filtros-detalhe', (el) => el.hidden), true);

  // ---------- 5. Home atualizada ----------
  etapa = 'home';
  await go('#/inicio', 'screen-inicio');
  assert.equal(await text('#resumo-pecas'), '3');
  assert.ok(normalizar(await text('#ultima-peca-preco')).includes('R$ 36,47'));
  passos.push('home atualizada (3 peças; última R$ 36,47)');

  // ---------- 6. Persistência após reload ----------
  etapa = 'reload';
  await page.reload({ waitUntil: 'networkidle0' });
  await sleep(1200);
  assert.equal(await text('#resumo-pecas'), '3');
  assert.ok(normalizar(await text('#ultima-peca-preco')).includes('R$ 36,47'));
  await go('#/historico', 'screen-historico');
  assert.equal((await rowsTexto()).length, 3);
  passos.push('reload preserva histórico e home');

  // ---------- 7. Offline (Service Worker) ----------
  etapa = 'offline';
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await sleep(600);
  await page.setOfflineMode(true);
  try {
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 });
  } catch (e) {
    logs.push(`[offline-reload] ${e.message}`);
  }
  await sleep(2000);
  const offline = await page.evaluate(() => ({
    title: document.title,
    pecas: document.getElementById('resumo-pecas')?.textContent,
  }));
  await page.setOfflineMode(false);
  assert.equal(offline.title, 'Precificador da Danielle');
  assert.equal(offline.pecas, '3');
  passos.push('offline preserva app e dados');

  assert.deepEqual(logs, [], `Erros/avisos no console: ${logs.join('\n')}`);

  console.log('E2E OK — ' + passos.length + ' verificações:');
  passos.forEach((p) => console.log('  ✔ ' + p));
} catch (err) {
  console.error(`E2E FALHOU na etapa "${etapa}":`, err);
  try {
    const diag = await page.evaluate(() => ({
      active: document.querySelector('.screen.active')?.id,
      hash: location.hash,
      chips: [...document.querySelectorAll('#historico-filtros .filter-chip')].map((c) => `${c.dataset.filter}:${c.getAttribute('aria-pressed')}`),
      rows: [...document.querySelectorAll('#historico-body tr')].map((tr) => tr.innerText.replace(/\s+/g, ' ')),
      vazio: document.getElementById('historico-vazio')?.style.display,
      sheet: !!document.querySelector('.sheet'),
    }));
    console.error('Diagnóstico:', JSON.stringify(diag, null, 2));
  } catch { /* ignore */ }
  if (logs.length) console.error('Console:', logs.join('\n'));
  await browser.close();
  process.exit(1);
}

await browser.close();
