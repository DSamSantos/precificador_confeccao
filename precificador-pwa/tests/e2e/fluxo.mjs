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
const ROOT = new URL('../../', import.meta.url);
const lerArquivo = (rel) => fs.readFileSync(new URL(rel, ROOT), 'utf8');
const existeArquivo = (rel) => fs.existsSync(new URL(rel, ROOT));
const REFS_PROIBIDAS = /Oxal\u00e1|Ox\u00f3ssi|Iemanj\u00e1|Xang\u00f4|Oxum|Oxumar\u00ea|Orix\u00e1/i;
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
const respostasRuins = [];
let monitorarRede = true;
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') logs.push(`[${m.type()}] ${m.text()}`);
});
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
page.on('response', (r) => {
  if (monitorarRede && r.status() >= 400) respostasRuins.push(`${r.status()} ${r.url()}`);
});
page.on('requestfailed', (r) => {
  if (monitorarRede) respostasRuins.push(`FALHA ${r.url()} (${r.failure()?.errorText || 'sem rede'})`);
});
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
  (screenId) => {
    const active = document.querySelector('.screen.active');
    return active?.id === screenId
      && !document.querySelector('.screen.exiting, .screen.exiting-reverse, .screen.entering-reverse');
  },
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
const pesosTitulos = (seletor) => page.$$eval(seletor, (els) => els.filter((el) => {
  const r = el.getBoundingClientRect();
  const s = getComputedStyle(el);
  return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
}).map((el) => ({
  tag: el.tagName,
  texto: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 48),
  peso: getComputedStyle(el).fontWeight,
})));
const assertTitulos700 = async (seletor) => {
  const titulos = await pesosTitulos(seletor);
  assert.ok(titulos.length > 0, `nenhum título visível em ${seletor}`);
  for (const t of titulos) assert.equal(t.peso, '700', `${t.tag} "${t.texto}" deveria estar em 700 (está ${t.peso})`);
  return titulos.length;
};
const rgb = (valor) => {
  const m = String(valor).match(/rgba?\(([^)]+)\)/);
  assert.ok(m, `cor inválida: ${valor}`);
  return m[1].split(',').slice(0, 3).map((n) => Number(n.trim()));
};
const luminanciaRelativa = (valor) => {
  const canais = rgb(valor).map((v) => v / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * canais[0] + 0.7152 * canais[1] + 0.0722 * canais[2];
};
const contraste = (a, b) => {
  const la = luminanciaRelativa(a);
  const lb = luminanciaRelativa(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};
const estiloStepper = () => page.$eval('#step-1-qtd', (el) => {
  const cs = getComputedStyle(el);
  const stepper = el.closest('.number-stepper');
  const csStepper = getComputedStyle(stepper);
  const r = el.getBoundingClientRect();
  return {
    color: cs.color,
    fondo: csStepper.backgroundColor,
    valor: el.value,
    alto: r.height,
    ancho: r.width,
    peso: cs.fontWeight,
  };
});
const semOverflowHorizontal = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

let etapa = 'início';
const passos = [];

try {
  etapa = 'estrutura PWA e identidade';
  assert.equal(existeArquivo('icons/logo.svg'), false, 'icons/logo.svg antigo deve ser removido');
  assert.equal(existeArquivo('logo.jpg'), true, 'logo.jpg deve existir');
  const manifest = JSON.parse(lerArquivo('manifest.json'));
  const assetsManifest = [
    ...manifest.icons.map((i) => i.src),
    ...manifest.shortcuts.flatMap((s) => s.icons.map((i) => i.src)),
    ...manifest.screenshots.map((s) => s.src),
  ];
  for (const asset of assetsManifest) assert.equal(existeArquivo(asset), true, `asset do manifest ausente: ${asset}`);
  const sw = lerArquivo('sw.js');
  assert.ok(sw.includes('/logo.jpg'), 'SW deve cachear /logo.jpg');
  assert.ok(!sw.includes('logo.svg'), 'SW não deve referenciar logo.svg');
  assert.match(sw, /precificador-v\d+\.\d+\.\d+/, 'SW deve manter versão de cache');
  for (const rel of [
    'index.html', 'manifest.json', 'sw.js',
    'scripts/app.js', 'scripts/wizard.js', 'scripts/cadastros.js', 'scripts/components.js',
    'scripts/state.js', 'scripts/domain.js', 'scripts/pricing.js', 'scripts/historico.js',
    'styles/tokens.css', 'styles/components.css', 'styles/layout.css', 'styles/main.css',
    'styles/tokens-raizes-vivas.css',
  ]) {
    const conteudo = lerArquivo(rel);
    assert.ok(!REFS_PROIBIDAS.test(conteudo), `referência proibida encontrada em ${rel}`);
    assert.ok(!conteudo.includes('glass-'), `uso/token glass-* encontrado em ${rel}`);
  }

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

  etapa = 'home, identidade e títulos';
  await waitScreen('screen-inicio');
  const logo = await page.$eval('#screen-inicio img[src="logo.jpg"]', (el) => {
    const r = el.getBoundingClientRect();
    return {
      completa: el.complete,
      larguraNatural: el.naturalWidth,
      larguraAttr: el.getAttribute('width'),
      alturaAttr: el.getAttribute('height'),
      larguraRender: r.width,
      alturaRender: r.height,
    };
  });
  assert.ok(logo.completa && logo.larguraNatural > 0, 'logo.jpg não carregou no header');
  assert.equal(logo.larguraAttr, '48');
  assert.equal(logo.alturaAttr, '48');
  assert.ok(logo.larguraRender > 0 && logo.alturaRender > 0, 'logo.jpg sem dimensões visíveis');
  const semRefsNoDom = await page.evaluate(() => {
    const texto = document.body.innerText;
    const html = document.documentElement.innerHTML;
    const re = /Oxal\u00e1|Ox\u00f3ssi|Iemanj\u00e1|Xang\u00f4|Oxum|Oxumar\u00ea|Orix\u00e1/i;
    return !re.test(texto) && !re.test(html);
  });
  assert.equal(semRefsNoDom, true, 'referência proibida encontrada no DOM');
  const titulosDoc = await page.$$eval('h1, h2, h3, .card-title', (els) => els.map((el) => ({
    tag: el.tagName,
    texto: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 48),
    peso: getComputedStyle(el).fontWeight,
  })));
  assert.ok(titulosDoc.length >= 10, 'poucos títulos encontrados no documento');
  for (const t of titulosDoc) assert.equal(t.peso, '700', `${t.tag} "${t.texto}" deveria estar em 700 (está ${t.peso})`);
  const stripe = await page.$eval('.app-footer', (el) => getComputedStyle(el, '::before').backgroundImage);
  assert.match(stripe, /linear-gradient/, 'sunset stripe ausente no rodapé');
  assert.equal(await semOverflowHorizontal(), true, 'overflow horizontal na Home');
  await assertTitulos700('#screen-inicio h1');
  passos.push('home: logo.jpg, títulos 700, sunset stripe e sem referências proibidas');

  // ---------- 1. Cadastrar compra ----------
  etapa = 'cadastrar compra';
  await go('#/cadastrar', 'screen-cadastrar');
  const insumosCard = await text('#screen-cadastrar [data-section="insumos"]');
  assert.ok(insumosCard.includes('Tecidos, linhas, aviamentos, elásticos'), 'citação deve permanecer no card Insumos');
  assert.equal(await semOverflowHorizontal(), true, 'overflow horizontal em Cadastros');
  await assertTitulos700('#screen-cadastrar h2, #screen-cadastrar h3');
  await click('#screen-cadastrar [data-section="compras"]');
  await page.waitForSelector('#btn-nova-compra', { visible: true });
  await click('#btn-nova-compra');
  await page.waitForSelector('#form-compra');
  await assertTitulos700('.sheet-header h2');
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
  await assertTitulos700('#screen-1 h2');
  const stepClaro = await estiloStepper();
  const contrasteClaro = contraste(stepClaro.color, stepClaro.fondo);
  assert.ok(contrasteClaro >= 4.5, `contraste do stepper no claro insuficiente: ${contrasteClaro.toFixed(2)}`);
  assert.ok(luminanciaRelativa(stepClaro.color) > luminanciaRelativa(stepClaro.fondo), 'valor da quantidade deve ser claro sobre fundo escuro');
  assert.ok(stepClaro.alto >= 44, `input do stepper abaixo de 44px: ${stepClaro.alto}`);
  assert.equal(await semOverflowHorizontal(), true, 'overflow horizontal na Etapa 1');
  await click('#tipo-cards [data-tipo-id="TIP-002"]');
  await click('#tamanho-cards [data-tamanho="M"]');
  await click('#btn-prox-1');
  await waitScreen('screen-2');
  await sleep(500);
  await assertTitulos700('#screen-2 h2');
  const botaoMaterial = await page.$eval('#btn-add-material', (el) => {
    const r = el.getBoundingClientRect();
    return {
      tag: el.tagName,
      texto: el.textContent.replace(/\s+/g, ' ').trim(),
      alto: r.height,
      ancho: r.width,
      cursor: getComputedStyle(el).cursor,
    };
  });
  assert.equal(botaoMaterial.tag, 'BUTTON', '#btn-add-material deve ser um <button> real');
  assert.equal(botaoMaterial.texto, 'Toque aqui para adicionar materiais');
  assert.ok(!botaoMaterial.texto.includes('Tecidos, linhas, aviamentos, elásticos'), 'citação não deve estar no botão de materiais');
  assert.ok(botaoMaterial.alto >= 48, `botão de materiais abaixo de 48px: ${botaoMaterial.alto}`);
  assert.ok(botaoMaterial.ancho >= 300, `botão de materiais não é full-width: ${botaoMaterial.ancho}`);
  assert.equal(botaoMaterial.cursor, 'pointer');
  assert.equal(await semOverflowHorizontal(), true, 'overflow horizontal na Etapa 2');
  assert.match(await text('#materiais-body'), /Nenhum material adicionado/, 'placeholder inicial de materiais ausente');
  const linhasAntes = await page.$$eval('#materiais-body tr[data-index]', (rows) => rows.length);
  assert.equal(linhasAntes, 0);
  await click('#btn-add-material');
  await sleep(250);
  const linhasDepois = await page.$$eval('#materiais-body tr[data-index]', (rows) => rows.length);
  assert.equal(linhasDepois, 1, 'clique no botão de materiais deve adicionar uma linha');
  await page.select('#materiais-body select[data-field="insumo"]', 'INS-001');
  await sleep(250);
  await setValue('#materiais-body input[data-field="quantidade"]', '2');
  await sleep(250);
  await click('#btn-prox-2');
  await waitScreen('screen-3');
  await sleep(500);
  await assertTitulos700('#screen-3 h2');
  assert.equal(await semOverflowHorizontal(), true, 'overflow horizontal na Etapa 3');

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
  await assertTitulos700('#screen-historico h2');
  assert.equal(await semOverflowHorizontal(), true, 'overflow horizontal no Histórico');
  const alturasChips = await page.$$eval('#historico-filtros .filter-chip', (els) => els.map((el) => el.getBoundingClientRect().height));
  assert.ok(alturasChips.length >= 4 && alturasChips.every((h) => h >= 44), `chips de filtro abaixo de 44px: ${alturasChips.join(', ')}`);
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

  // ---------- 8. Dark mode: contraste e títulos ----------
  etapa = 'tema escuro';
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
  await go('#/precificar', 'screen-1');
  await sleep(300);
  await assertTitulos700('#screen-1 h2');
  const stepEscuro = await estiloStepper();
  const contrasteEscuro = contraste(stepEscuro.color, stepEscuro.fondo);
  assert.ok(contrasteEscuro >= 4.5, `contraste do stepper no escuro insuficiente: ${contrasteEscuro.toFixed(2)}`);
  assert.ok(luminanciaRelativa(stepEscuro.color) > luminanciaRelativa(stepEscuro.fondo), 'valor da quantidade deve ser claro sobre fundo escuro no dark');
  assert.equal(await semOverflowHorizontal(), true, 'overflow horizontal no dark mode');
  passos.push(`stepper com texto claro e contraste AA (claro ${contrasteClaro.toFixed(2)}:1 / escuro ${contrasteEscuro.toFixed(2)}:1)`);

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
