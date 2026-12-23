import { test, expect } from './obscura.fixture.js';

// Use sequential execution to avoid IndexedDB conflicts between tests
test.describe.configure({ retries: 0, workers: 1 });

// Helper to wait for lazy-loaded screen to be fully rendered
async function waitForScreen(page, screenId, timeout = 60000) {
  await page.waitForSelector(`#${screenId}.screen:visible`, { timeout });
  await page.waitForTimeout(1000);
}

// Helper to wait for specific text content inside a screen
async function waitForScreenContent(page, screenId, text, timeout = 60000) {
  await waitForScreen(page, screenId, timeout);
  await page.locator(`#${screenId}`).getByText(text).first().waitFor({ state: 'visible', timeout: timeout - 1000 });
}

// Helper to add a material through the MaterialSheet
async function addMaterialViaSheet(page, { material = 'Tecido Voal 100% algodão', quantidade = '2', valor = '25' } = {}) {
  await page.click('button:has-text("Adicionar Material")');
  await page.waitForSelector('.sheet form', { timeout: 5000 });
  await page.selectOption('.sheet select[name="insumoId"]', { label: material });
  await page.fill('.sheet input[name="quantidade"]', quantidade);
  await page.fill('.sheet input[name="valorUnitario"]', valor);
  await page.click('.sheet button[type="submit"]');
  await page.waitForTimeout(400);
}

// Helper to wait for seed data to be loaded
async function waitForSeed(page) {
  // Wait for seed log to appear in console
  await page.waitForFunction(() => {
    return window.__seedDone === true;
  }, { timeout: 30000 }).catch(() => {});
  // Also wait a bit more for signals to propagate
  await page.waitForTimeout(1000);
}

test.describe('Precificador da Danielle - Fluxos E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('header h1:has-text("Precificador da Danielle")', { timeout: 60000 });
    // Wait for seed to complete
    await waitForSeed(page);
  });

  test.describe('Home Screen', () => {
    test('should display hero with title and CTA', async ({ page }) => {
      await expect(page.locator('header h1')).toContainText('Precificador da Danielle');
      await expect(page.locator('button:has-text("Nova Peça")')).toBeVisible();
    });

    test('should show quick actions', async ({ page }) => {
      await expect(page.locator('button:has-text("Precificar")')).toBeVisible();
      await expect(page.locator('button:has-text("Cadastrar")')).toBeVisible();
      await expect(page.locator('button:has-text("Histórico")')).toBeVisible();
    });

    test('should navigate to precificar via bottom nav', async ({ page }) => {
      await page.click('footer a[href="#/precificar"]');
      await page.waitForTimeout(1000);
      await waitForScreen(page, 'screen-precificar');
      await expect(page.locator('text="ETAPA 1 - O QUE VOU FAZER"')).toBeVisible();
    });
  });

  test.describe('Precificar Wizard - 3 Steps', () => {
    test('should complete full precification flow (Ração P)', async ({ page }) => {
      // Navigate to precificar from home
      await page.click('button:has-text("Nova Peça")');
      await page.waitForTimeout(1000);
      await waitForScreenContent(page, 'screen-precificar', 'ETAPA 1 - O QUE VOU FAZER');

      // Step 1: O que vou fazer
      await expect(page.locator('text="ETAPA 1 - O QUE VOU FAZER"')).toBeVisible();
      await page.click('button.choice-card--tipo:has-text("Ração")'); // Tipo
      await page.waitForTimeout(500);
      await page.click('button.choice-card--tamanho:has-text("P")'); // Tamanho P (exact match for "PCriança")
      await page.waitForTimeout(500);
      
      // Wait for button to be enabled
      const nextBtn = page.locator('button:has-text("Próximo: Materiais")');
      await expect(nextBtn).toBeEnabled({ timeout: 10000 });
      await nextBtn.click();

      // Step 2: Materiais
      await waitForScreenContent(page, 'screen-precificar', 'ETAPA 2 - MATERIAIS QUE VOU USAR');
      await expect(page.locator('text="ETAPA 2 - MATERIAIS QUE VOU USAR"')).toBeVisible();
      await addMaterialViaSheet(page);
      await expect(page.locator('text="Tecido Voal 100% algodão"')).toBeVisible();
      await expect(page.locator('text="R$ 50,00"').first()).toBeVisible();

      // Edit material quantity (2 -> 3) and confirm subtotal updates
      await page.click('button[aria-label^="Editar material"]');
      await page.waitForSelector('.sheet form', { timeout: 5000 });
      await page.fill('.sheet input[name="quantidade"]', '3');
      await page.click('.sheet button[type="submit"]');
      await page.waitForTimeout(400);
      await expect(page.locator('text="R$ 75,00"').first()).toBeVisible();

      // Proceed to next step
      await page.click('button:has-text("Próximo: Trabalho")');

      // Step 3: Trabalho
      await waitForScreenContent(page, 'screen-precificar', 'ETAPA 3 - MEU TRABALHO E LUCRO');
      await expect(page.locator('text="ETAPA 3 - MEU TRABALHO E LUCRO"')).toBeVisible();
      // Use default values for horas (5), valorHora (15), margemExtra (10)
      // Only change dificuldade to Fácil
      await page.click('button.choice-card--dificuldade:has-text("Fácil")');

      // Verify preview
      await expect(page.locator('text="RECIBO DE PRECIFICAÇÃO"')).toBeVisible();
      await expect(page.locator('text="Preço Sugerido"')).toBeVisible();

      // Save
      await page.click('button:has-text("Salvar no Histórico")');
      await page.waitForTimeout(500);

      // Manually navigate to historico (app doesn't auto-navigate after save)
      await page.click('footer a[href="#/historico"]');
      await page.waitForTimeout(1000);
      await waitForScreen(page, 'screen-historico');
      await expect(page.locator('text="HISTÓRICO"')).toBeVisible();
    });

    test('should complete full precification flow (Festa M)', async ({ page }) => {
      await page.click('button:has-text("Nova Peça")');
      await page.waitForTimeout(1000);
      await waitForScreenContent(page, 'screen-precificar', 'ETAPA 1 - O QUE VOU FAZER');

      await page.click('button.choice-card--tipo:has-text("Festa")');
      await page.waitForTimeout(500);
      // Click "M" tamanho - use exact text match for "MCriança/Adulto"
      await page.click('button.choice-card--tamanho:has-text("MCriança/Adulto")');
      await page.waitForTimeout(500);
      // quantidade defaults to 1, no need to change
      
      const nextBtn1 = page.locator('button:has-text("Próximo: Materiais")');
      await expect(nextBtn1).toBeEnabled({ timeout: 10000 });
      await nextBtn1.click();

      await waitForScreenContent(page, 'screen-precificar', 'ETAPA 2 - MATERIAIS QUE VOU USAR');
      await addMaterialViaSheet(page, { material: 'Tecido Crepe', quantidade: '1,5', valor: '40' });
      await expect(page.locator('text="R$ 60,00"').first()).toBeVisible();
      await page.click('button:has-text("Próximo: Trabalho")');

      await waitForScreenContent(page, 'screen-precificar', 'ETAPA 3 - MEU TRABALHO E LUCRO');
      // Use default values for horas (5), valorHora (15), margemExtra (10)
      // Only change dificuldade to Médio
      await page.click('button.choice-card--dificuldade:has-text("Médio")');

      await expect(page.locator('text="RECIBO DE PRECIFICAÇÃO"')).toBeVisible();
      await page.click('button:has-text("Salvar no Histórico")');
      await page.waitForTimeout(500);
      // Manually navigate to historico
      await page.click('footer a[href="#/historico"]');
      await page.waitForTimeout(1000);
      await waitForScreen(page, 'screen-historico');
      await expect(page.locator('text="HISTÓRICO"')).toBeVisible();
    });

    test('should complete full precification flow (Santo G)', async ({ page }) => {
      await page.click('button:has-text("Nova Peça")');
      await page.waitForTimeout(1000);
      await waitForScreenContent(page, 'screen-precificar', 'ETAPA 1 - O QUE VOU FAZER');

      await page.click('button.choice-card--tipo:has-text("Santo")');
      await page.waitForTimeout(500);
      // Click "G" tamanho - use exact text match for "GAdulto"
      await page.click('button.choice-card--tamanho:has-text("GAdulto")');
      await page.waitForTimeout(500);
      // quantidade defaults to 1
      
      const nextBtn1 = page.locator('button:has-text("Próximo: Materiais")');
      await expect(nextBtn1).toBeEnabled({ timeout: 10000 });
      await nextBtn1.click();

      await waitForScreenContent(page, 'screen-precificar', 'ETAPA 2 - MATERIAIS QUE VOU USAR');
      await page.click('button:has-text("Adicionar Material")');
      await page.waitForSelector('.sheet form', { timeout: 5000 });
      // Confirm is disabled until required fields are valid
      await expect(page.locator('.sheet button[type="submit"]')).toBeDisabled();
      await expect(page.locator('.sheet select[name="insumoId"]')).toHaveValue('');
      // Close via Cancelar and add a valid material
      await page.click('.sheet button:has-text("Cancelar")');
      await addMaterialViaSheet(page, { material: 'Tecido Linho', quantidade: '1', valor: '55' });
      await expect(page.locator('text="R$ 55,00"').first()).toBeVisible();

      // Remove the material and add it back to validate actions
      await page.click('button[aria-label^="Remover material"]');
      await expect(page.locator('text="Tecido Linho"')).toHaveCount(0);
      await addMaterialViaSheet(page, { material: 'Tecido Linho', quantidade: '1', valor: '55' });

      await page.click('button:has-text("Próximo: Trabalho")');

      await waitForScreenContent(page, 'screen-precificar', 'ETAPA 3 - MEU TRABALHO E LUCRO');
      // Use default values for horas (5), valorHora (15), margemExtra (10)
      // Only change dificuldade to Alto
      await page.click('button.choice-card--dificuldade:has-text("Alto")');

      await expect(page.locator('text="RECIBO DE PRECIFICAÇÃO"')).toBeVisible();
      await page.click('button:has-text("Salvar no Histórico")');
      await page.waitForTimeout(500);
      // Manually navigate to historico
      await page.click('footer a[href="#/historico"]');
      await page.waitForTimeout(1000);
      await waitForScreen(page, 'screen-historico');
      await expect(page.locator('text="HISTÓRICO"')).toBeVisible();
    });
  });

  test.describe('Cadastros', () => {
    test('should add a new insumo', async ({ page }) => {
      await page.click('footer a[href="#/cadastrar"]');
      await page.waitForTimeout(1000);
      await waitForScreen(page, 'screen-cadastrar');

      // Click Insumos section to open sheet
      await page.locator('.ruled-item h3:has-text("Insumos")').first().click();
      await page.waitForTimeout(2000); // wait for sheet animation

      // Wait for sheet to show Insumos form (check for "Novo Insumo" title or nome input)
      await page.waitForFunction(() => {
        const sheetContent = document.querySelector('.sheet-content');
        return sheetContent && (sheetContent.textContent.includes('Novo Insumo') || sheetContent.textContent.includes('Insumo'));
      }, { timeout: 5000 });

      // Open sheet to add new insumo - click "Novo" button in sheet
      await page.locator('.sheet-content button:has-text("Novo")').click();
      await page.waitForSelector('input[name="nome"]');

      await page.fill('input[name="nome"]', 'Tecido Teste E2E');
      await page.selectOption('select[name="categoria"]', 'Tecido');
      await page.selectOption('select[name="unidade"]', 'm');
      await page.click('button:has-text("Salvar Insumo")');

      await page.waitForTimeout(500);
      await expect(page.locator('text="Tecido Teste E2E"')).toBeVisible();
    });

    test('should register a compra', async ({ page }) => {
      await page.click('footer a[href="#/cadastrar"]');
      await page.waitForTimeout(1000);
      await waitForScreen(page, 'screen-cadastrar');

      await page.locator('.ruled-item h3:has-text("Compras")').first().click();
      await page.waitForTimeout(2000); // wait for sheet animation

      // Wait for sheet to show Compras form
      await page.waitForFunction(() => {
        const sheetContent = document.querySelector('.sheet-content');
        return sheetContent && (sheetContent.textContent.includes('Nova Compra') || sheetContent.textContent.includes('Compras'));
      }, { timeout: 5000 });

      // Open sheet to add new compra - click "Novo" button in sheet
      await page.locator('.sheet-content button:has-text("Novo")').click();
      await page.waitForSelector('input[name="data"]');

      await page.fill('input[name="data"]', new Date().toISOString().split('T')[0]);
      await page.selectOption('select[name="insumo"]', { index: 1 });
      await page.fill('input[name="quantidade"]', '10');
      await page.fill('input[name="valorTotal"]', '150');
      await page.fill('input[name="fornecedor"]', 'Fornecedor Teste');
      await page.click('button:has-text("Salvar Compra")');

      await page.waitForTimeout(500);
      await expect(page.locator('text="Fornecedor Teste"')).toBeVisible();
    });
  });

  test.describe('Histórico', () => {
    test('should display empty state when no precificacoes', async ({ page }) => {
      await page.click('footer a[href="#/historico"]');
      await page.waitForTimeout(1000);
      await waitForScreen(page, 'screen-historico');

      // Should show empty state message
      await expect(page.locator('text="Nenhum preço salvo ainda"')).toBeVisible();
      await expect(page.locator('button:has-text("Precificar Minha Primeira Peça")')).toBeVisible();
    });

    test('should filter by tipo after saving', async ({ page }) => {
      // First create a precificacao
      await page.click('button:has-text("Nova Peça")');
      await page.waitForTimeout(1000);
      await waitForScreenContent(page, 'screen-precificar', 'ETAPA 1 - O QUE VOU FAZER');
      await page.click('button.choice-card--tipo:has-text("Ração")');
      await page.waitForTimeout(500);
      // Click "P" tamanho (not "PP") - use exact text match for "PCriança"
      await page.click('button.choice-card--tamanho:has-text("PCriança")');
      await page.waitForTimeout(500);
      // quantidade defaults to 1
      const nextBtn1 = page.locator('button:has-text("Próximo: Materiais")');
      await expect(nextBtn1).toBeEnabled({ timeout: 10000 });
      await nextBtn1.click();
      await waitForScreenContent(page, 'screen-precificar', 'ETAPA 2 - MATERIAIS QUE VOU USAR');
      // Add a material (required for next step)
      await addMaterialViaSheet(page);
      await page.click('button:has-text("Próximo: Trabalho")');
      await waitForScreenContent(page, 'screen-precificar', 'ETAPA 3 - MEU TRABALHO E LUCRO');
      // Use default values for horas (5), valorHora (15), margemExtra (10)
      // Only change dificuldade to Fácil
      await page.click('button.choice-card--dificuldade:has-text("Fácil")');
      await page.click('button:has-text("Salvar no Histórico")');
      await page.waitForTimeout(500);

      // Now go to historico
      await page.click('footer a[href="#/historico"]');
      await page.waitForTimeout(1000);
      await waitForScreen(page, 'screen-historico');

      // Should show table with data
      await expect(page.locator('.data-table')).toBeVisible();
      
      // Filter by tipo - open chip and select a tipo without matching records
      await page.locator('button.filter-chip:has-text("Por Tipo")').first().click();
      const tipoSelect = page.locator('select[name="filtroTipo"]');
      await expect(tipoSelect).toBeVisible();
      await tipoSelect.selectOption('Festa');
      await expect(page.locator('.data-table')).toHaveCount(0);

      // Selecting the saved tipo brings the record back
      await tipoSelect.selectOption('Ração');
      await expect(page.locator('.data-table')).toBeVisible();
    });
  });

  test.describe('Configurações', () => {
    test('should change theme', async ({ page }) => {
      // Navigate directly to config via hash (no footer link for config)
      await page.evaluate(() => window.location.hash = '#/config');
      await page.waitForTimeout(1000);
      await waitForScreen(page, 'screen-config');

      // Change theme through the real select control
      const themeSelect = page.locator('select[name="temaVisual"]');
      await expect(themeSelect).toBeVisible();
      await themeSelect.selectOption('light');
      await expect(page.locator('html')).toHaveAttribute('data-color-mode', 'light');

      await themeSelect.selectOption('dark');
      await expect(page.locator('html')).toHaveAttribute('data-color-mode', 'dark');
    });

    test('should change color mode', async ({ page }) => {
      // Navigate directly to config via hash (no footer link for config)
      await page.evaluate(() => window.location.hash = '#/config');
      await page.waitForTimeout(1000);
      await waitForScreen(page, 'screen-config');

      // Change color mode through the real select control
      const colorSelect = page.locator('select[name="modoCor"]');
      await expect(colorSelect).toBeVisible();
      await colorSelect.selectOption('dark');
      await expect(page.locator('html')).toHaveAttribute('data-color-mode', 'dark');

      await colorSelect.selectOption('auto');
      await expect(page.locator('html')).not.toHaveAttribute('data-color-mode', /.+/);
    });
  });
});