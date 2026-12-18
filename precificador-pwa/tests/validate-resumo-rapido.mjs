/* ============================================================
   Validação do Resumo Rápido — #resumo-ultima-compra
   Resoluções: 375×812, 412×915, 430×932 (mobile estreito)
   ============================================================ */
import puppeteer from 'puppeteer-core';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const BROWSER_PATH = process.env.BROWSER_PATH ||
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

const viewports = [
  { width: 375, height: 812, label: '375x812 (iPhone SE/12 mini)' },
  { width: 412, height: 915, label: '412x915 (iPhone 12/13/14 Pro)' },
  { width: 430, height: 932, label: '430x932 (iPhone 14/15/16 Pro)' },
];

const browser = await puppeteer.launch({
  executablePath: BROWSER_PATH,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--force-device-scale-factor=1'],
});

console.log('=== VALIDAÇÃO DO RESUMO RÁPIDO — #resumo-ultima-compra ===\n');

for (const vp of viewports) {
  const page = await browser.newPage();
  await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });

  await page.goto(`${BASE_URL}#/`, { waitUntil: 'networkidle0', timeout: 15000 });
  await page.waitForTimeout(1000);

  const resultado = await page.evaluate((vp) => {
    const card = document.querySelector('#screen-inicio .card.card-elevated[aria-labelledby="resumo-label"]');
    const dataEl = document.getElementById('resumo-ultima-compra');
    const htmlEl = document.documentElement;

    if (!card || !dataEl) {
      return { erro: 'Elemento não encontrado', card: !!card, dataEl: !!dataEl };
    }

    const cardRect = card.getBoundingClientRect();
    const dataRect = dataEl.getBoundingClientRect();
    const overflowHorizontal = htmlEl.scrollWidth > htmlEl.clientWidth;

    const dataStyle = getComputedStyle(dataEl);
    const articleStyle = getComputedStyle(card);
    const gridStyle = document.querySelector('#screen-inicio .grid.grid-cols-2')?.getAttribute('style') || '';

    return {
      label: vp.label,
      dataTexto: dataEl.textContent.trim(),
      dataFontSize: dataStyle.fontSize,
      dataWhiteSpace: dataStyle.whiteSpace,
      dataOverflow: dataStyle.overflow,
      dataTextOverflow: dataStyle.textOverflow,
      dataRight: Math.round(dataRect.right),
      cardRight: Math.round(cardRect.right),
      dataDentroDoCard: dataRect.right <= cardRect.right + 1, // tolerância 1px
      cardOverflow: articleStyle.overflow,
      cardMinWidth: articleStyle.minWidth,
      gridStyle,
      overflowHorizontal,
      viewportWidth: vp.width,
      viewportHeight: vp.height,
    };
  }, vp);

  const r = resultado;
  console.log(`Tela: ${r.label} (${r.viewportWidth}×${r.viewportHeight})`);
  console.log(`  Texto: "${r.dataTexto}"`);
  console.log(`  font-size: ${r.dataFontSize} | white-space: ${r.dataWhiteSpace} | overflow: ${r.dataOverflow} | text-overflow: ${r.dataTextOverflow}`);
  console.log(`  data.right = ${r.dataRight}px | card.right = ${r.cardRight}px | dentro do card: ${r.dataDentroDoCard ? '✅' : '❌'}`);
  console.log(`  card overflow: ${r.cardOverflow} | card min-width: ${r.cardMinWidth}`);
  console.log(`  grid style: ${r.gridStyle}`);
  console.log(`  overflow horizontal página: ${r.overflowHorizontal ? 'SIM ❌' : 'NÃO ✅'}`);
  console.log('');

  await page.close();
}

await browser.close();
