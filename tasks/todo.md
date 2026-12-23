# Tasks: Migração Visual Furrow + Preact

> **Source:** tasks/plan.md | **Format:** Discrete tasks, single session, explicit acceptance, verification command

---

## Slice 0: Design System Foundation (Vanilla JS)

### Task 0.1: Tokens Furrow CSS
- [ ] **Task:** Criar `precificador-pwa/styles/tokens-furrow.css` com paleta OKLCH, tipografia Red Hat, spacing, raios (10/14/6px), sombras (card/lift), dark mode, reduced motion, semantic aliases
- **Acceptance:** Arquivo completo com todos os tokens do SPEC.md §Tech Stack
- **Verify:** `cat styles/tokens-furrow.css | grep -c "var(--color-" > 30`
- **Files:** `styles/tokens-furrow.css`

### Task 0.2: Componentes Furrow CSS
- [ ] **Task:** Criar `precificador-pwa/styles/components-furrow.css` com: Button (moulded keys), NotebookCard/EntryCard/ReceiptCard, Field (input/select), NumberStepper, ChoiceCard, Stepper, Sheet, Toast, DataTable, FilterChip, SunsetStripeBand
- **Acceptance:** Todos componentes Furrow implementados, zero glassmorphism, zero nested cards
- **Verify:** `grep -c "^\." styles/components-furrow.css > 20`
- **Files:** `styles/components-furrow.css`

### Task 0.3: Global CSS + Main CSS Update
- [ ] **Task:** Criar `styles/global.css` (reset, base, utilities, print, a11y) + Atualizar `styles/main.css` para importar tokens-furrow + components-furrow + layout + global (remover imports antigos)
- **Acceptance:** `main.css` importa apenas 4 arquivos; vanilla `index.html` carrega sem erros
- **Verify:** `cd precificador-pwa && npx serve . -p 3001 & sleep 3 && curl -s http://localhost:3001/ | grep -c "Precificador"`
- **Files:** `styles/global.css`, `styles/main.css`

### Task 0.4: Sloplint Baseline (Vanilla)
- [ ] **Task:** Rodar `npm run sloplint` no vanilla `index.html` com tokens novos; fixar FAILs
- **Acceptance:** Zero FAIL, WARNs apenas justificados (documentados no code)
- **Verify:** `npm run sloplint 2>&1 | grep -c "FAIL" = 0`
- **Files:** `styles/*.css`, `index.html` (vanilla)

---

## Slice 1: Build + Framework Setup

### Task 1.1: Package.json + Vite Config
- [ ] **Task:** Atualizar `package.json` com deps: `preact`, `@preact/signals`, `preact-router`, `goober`, `idb`, `vite`, `@vitejs/plugin-pwa`, `workbox-window`, `vitest`, `@testing-library/preact`, `playwright`, `eslint`, `stylelint`, `pwa-asset-generator`; scripts conforme SPEC.md
- **Acceptance:** `npm install` limpo; `npm run dev` inicia Vite
- **Verify:** `npm install 2>&1 | tail -5`; `npm run dev -- --help | head -10`
- **Files:** `package.json`, `vite.config.js`

### Task 1.2: Vite Config + PWA Plugin
- [ ] **Task:** Configurar `vite.config.js`: Preact plugin, PWA plugin (Workbox generateSW), alias `@/`, build otimizações, dev server port 3000
- **Acceptance:** `npm run dev` → HMR funcionando, PWA manifest gerado
- **Verify:** `npm run dev & sleep 5 && curl -s http://localhost:3000/ | grep -c "modulepreload"`
- **Files:** `vite.config.js`

### Task 1.3: Entry Points (main.jsx, App.jsx, index.html)
- [ ] **Task:** Criar `src/main.jsx` (hydrate), `src/App.jsx` (providers: Theme, Store), `index.html` Vite entry (fonts preload, meta tags, root div)
- **Acceptance:** `npm run dev` renderiza "Precificador da Danielle" sem erros console
- **Verify:** `npm run dev & sleep 3 && curl -s http://localhost:3000/ | grep -c "Precificador"`
- **Files:** `src/main.jsx`, `src/App.jsx`, `index.html`

---

## Slice 2: App Shell + Theme Switcher

### Task 2.1: Theme Hook + CSS Variables
- [ ] **Task:** Criar `src/hooks/useTheme.js`: `applyColorMode(mode)`, `localStorage` persist, `data-color-mode` attribute, init no `App.jsx`
- **Acceptance:** 3 modos (auto/light/dark), troca instantânea, persiste reload
- **Verify:** Manual: devtools Application → LocalStorage `color-mode`; `document.documentElement.dataset.colorMode`
- **Files:** `src/hooks/useTheme.js`, `src/App.jsx`

### Task 2.2: AppShell + Header + FooterNav + SunsetStripe
- [ ] **Task:** Criar componentes layout: `AppShell.jsx` (shell + safe-area), `Header.jsx` (logo + título), `FooterNav.jsx` (4 itens: Início, Precificar, Cadastrar, Histórico), `SunsetStripe.jsx` (4px gradient tangerine)
- **Acceptance:** Layout mobile-first, bottom nav fixa alcance polegar, sunset stripe visível
- **Verify:** `npm run dev` → mobile viewport 375px → nav bottom, stripe 4px
- **Files:** `src/components/layout/*.jsx`

### Task 2.3: Routing (Hash Router)
- [ ] **Task:** Criar `src/routes.jsx` com hash router: `/` (Home), `/precificar` (Wizard), `/cadastrar` (Cadastros), `/historico`, `/config`; integrar no `App.jsx`
- **Acceptance:** Navegação bottom nav funciona, URL hash atualiza, browser back/forward funciona
- **Verify:** Manual: click nav items → hash muda → tela troca
- **Files:** `src/routes.jsx`, `src/App.jsx`

---

## Slice 3: Core UI Components (7 components - parallelizable)

### Task 3.1: Button (Moulded Keys)
- [ ] **Task:** `src/components/common/Button.jsx` + `Button.module.css` — variants: primary/secondary/ghost/destructive, sizes: md/lg/fullWidth, moulded keys 48px/56px, focus-visible, aria
- **Acceptance:** Renderiza todos variants, touch targets corretos, focus ring tangerine
- **Verify:** `npm run test:run src/components/common/Button.test.jsx`
- **Files:** `src/components/common/Button.jsx`, `Button.module.css`, `Button.test.jsx`

### Task 3.2: Field (Input + Select)
- [ ] **Task:** `src/components/common/Field.jsx` + `Field.module.css` — label inside box 52px, floating label, mono para números, native select styled, validation states, aria
- **Acceptance:** Input/select 52px, label anima, mono tabular-nums, focus ring
- **Verify:** `npm run test:run src/components/common/Field.test.jsx`
- **Files:** `src/components/common/Field.jsx`, `Field.module.css`, `Field.test.jsx`

### Task 3.3: NumberStepper (Moulded)
- [ ] **Task:** `src/components/common/NumberStepper.jsx` + `NumberStepper.module.css` — buttons 48x48px tangerine, input 72px mono, aria-label ±, keyboard ArrowUp/Down, min/max
- **Acceptance:** Stepper visual Furrow, acessível, valores tabular-nums
- **Verify:** `npm run test:run src/components/common/NumberStepper.test.jsx`
- **Files:** `src/components/common/NumberStepper.jsx`, `NumberStepper.module.css`, `NumberStepper.test.jsx`

### Task 3.4: ChoiceCard (Radio Cards)
- [ ] **Task:** `src/components/common/ChoiceCard.jsx` + `ChoiceCard.module.css` — variants: tipo (row), tamanho (compact), dificuldade (3 cards), selected state tangerine border, role=radio, aria
- **Acceptance:** 3 variants, selected = tangerine border + soft bg, keyboard nav
- **Verify:** `npm run test:run src/components/common/ChoiceCard.test.jsx`
- **Files:** `src/components/common/ChoiceCard.jsx`, `ChoiceCard.module.css`, `ChoiceCard.test.jsx`

### Task 3.5: Cards (NotebookCard, EntryCard, ReceiptCard)
- [ ] **Task:** `src/components/common/Card.jsx` + `Card.module.css` — 3 variants: notebook (grid 8px + ink rules), entry (lift shadow, open state), receipt (ruled lines, 2px total rule, mono prices)
- **Acceptance:** Notebook grid visível, entry lift shadow, receipt ruled + mono prices
- **Verify:** `npm run test:run src/components/common/Card.test.jsx`
- **Files:** `src/components/common/Card.jsx`, `Card.module.css`, `Card.test.jsx`

### Task 3.6: Stepper + Chip + Sheet + Toast + DataTable
- [ ] **Task:** Componentes restantes: `Stepper.jsx` (pill indicators), `Chip.jsx` (filter chips), `Sheet.jsx` (bottom sheet native), `Toast.jsx` (non-blocking), `DataTable.jsx` (mobile card list / desktop ruled)
- **Acceptance:** Stepper progress visual, chips filter, sheet drag handle, toast auto-dismiss, table responsive
- **Verify:** `npm run test:run src/components/common/{Stepper,Chip,Sheet,Toast,DataTable}.test.jsx`
- **Files:** `src/components/common/{Stepper,Chip,Sheet,Toast,DataTable}.jsx` + modules + tests

---

## Slice 4: Screen Components (5 screens - parallelizable after Slice 3)

### Task 4.1: HomeScreen
- [ ] **Task:** `src/components/screens/HomeScreen.jsx` — Hero (ReceiptCard), última peça (EntryCard), ações rápidas (ChoiceCard interativos), resumo (NotebookCard ruled grid), empty state
- **Acceptance:** Hero visível 1280x800 sem scroll, ações rápidas touch-friendly, resumo sem nested cards
- **Verify:** `npm run dev` → `/` → visual check + `npm run test:run src/components/screens/HomeScreen.test.jsx`
- **Files:** `src/components/screens/HomeScreen.jsx`, `HomeScreen.test.jsx`

### Task 4.2: PricingWizard (3 Steps)
- [ ] **Task:** `src/components/screens/PricingWizard.jsx` — Stepper progress, Step1 (Tipo/Tamanho ChoiceCards + NumberStepper), Step2 (DataTable materiais + add), Step3 (Field horas/hora + ChoiceCard dificuldade + ReceiptCard preview sempre visível), nav buttons
- **Acceptance:** 3 steps navegáveis, preview sempre visível step3, valores sugeridos pré-preenchidos
- **Verify:** `npm run test:run src/components/screens/PricingWizard.test.jsx`
- **Files:** `src/components/screens/PricingWizard.jsx`, `PricingWizard.test.jsx`

### Task 4.3: CadastrosScreen (5 Sheets)
- [ ] **Task:** `src/components/screens/CadastrosScreen.jsx` — NotebookCard ruled list (5 rows), cada row abre Sheet: Compras, Insumos, Tipos, Tamanhos, Padrões; sheets com forms Field + DataTable
- **Acceptance:** Tela principal = ruled list (não cards), sheets funcionais, CRUD básico por sheet
- **Verify:** `npm run test:run src/components/screens/CadastrosScreen.test.jsx`
- **Files:** `src/components/screens/CadastrosScreen.jsx`, `CadastrosScreen.test.jsx`

### Task 4.4: HistoricoScreen
- [ ] **Task:** `src/components/screens/HistoricoScreen.jsx` — Header (NotebookCard), FilterChips (Todos/Mês/Tipo/Faixa), DataTable (mobile card list / desktop ruled), actions (editar/duplicar/excluir), empty state, export CSV
- **Acceptance:** Filtros funcionam, table responsive, export CSV RFC 4180, actions abrem wizard/edit
- **Verify:** `npm run test:run src/components/screens/HistoricoScreen.test.jsx`
- **Files:** `src/components/screens/HistoricoScreen.jsx`, `HistoricoScreen.test.jsx`

### Task 4.5: ConfigScreen
- [ ] **Task:** `src/components/screens/ConfigScreen.jsx` — Sections NotebookCard ruled: Aparência (Theme select Furrow Light/Dark/Auto + Modo cor auto/light/dark), Parâmetros (Field hora, select regra, Field piso), Régua Lucro (DataTable editable inline), Restaurar padrões (Button secondary)
- **Acceptance:** Theme select 3 opções Furrow, modo cor 3 opções, régua editável, restaurar funciona
- **Verify:** `npm run test:run src/components/screens/ConfigScreen.test.jsx`
- **Files:** `src/components/screens/ConfigScreen.jsx`, `ConfigScreen.test.jsx`

---

## Slice 5: State + Business Logic

### Task 5.1: IndexedDB Wrapper (idb)
- [ ] **Task:** `src/lib/db.js` — stores: `compras`, `insumos`, `tipos`, `tamanhos`, `padroes`, `precificacoes`, `config`; indexes; version migration helper
- **Acceptance:** CRUD básico funciona, indexes para queries (tipo+tamanho, data), version upgrade safe
- **Verify:** `npm run test:run src/lib/db.test.js`
- **Files:** `src/lib/db.js`, `db.test.js`

### Task 5.2: Signals Store (useStore)
- [ ] **Task:** `src/hooks/useStore.js` — `@preact/signals` global: `state`, `actions` (CRUD per entity), `selectors` (derived), `persist` (auto-save IndexedDB), `hydrate` (init async)
- **Acceptance:** Reatividade fina (componentes só re-renderizam quando seu signal muda), auto-save 300ms debounce, hydration antes de render
- **Verify:** `npm run test:run src/hooks/useStore.test.js`
- **Files:** `src/hooks/useStore.js`, `useStore.test.js`

### Task 5.3: Pricing Hook (usePricing)
- [ ] **Task:** `src/hooks/usePricing.js` — wizard state (step, formData), `calculatePreview` (derived signal), `saveToHistory` (action), integra `pricing.js` pure functions
- **Acceptance:** Preview atualiza tempo real, step navigation, save grava no store + IndexedDB
- **Verify:** `npm run test:run src/hooks/usePricing.test.js`
- **Files:** `src/hooks/usePricing.js`, `usePricing.test.js`

### Task 5.4: Cadastros Hook (useCadastros)
- [ ] **Task:** `src/hooks/useCadastros.js` — sheet state (activeSheet, formData), CRUD actions per entity, validação `validators.js`
- **Acceptance:** 5 sheets gerenciados, forms validados, ações persistem no store
- **Verify:** `npm run test:run src/hooks/useCadastros.test.js`
- **Files:** `src/hooks/useCadastros.js`, `useCadastros.test.js`

### Task 5.5: Pure Functions Migration
- [ ] **Task:** Migrar `scripts/pricing.js` → `src/lib/pricing.js`, `scripts/domain.js` → `src/lib/domain.js`, `scripts/historico.js` → `src/lib/historico.js`; manter APIs, adicionar JSDoc types
- **Acceptance:** Testes unitários existentes (`npm test` vanilla) passam com novos arquivos; golden master precificação idêntico
- **Verify:** `npm run test:run src/lib/{pricing,domain,historico}.test.js`
- **Files:** `src/lib/pricing.js`, `domain.js`, `historico.js`, `formatters.js`, `validators.js` + tests

---

## Slice 6: Integration + Routing

### Task 6.1: Wire Screens to Store + Router
- [ ] **Task:** Conectar `PricingWizard` → `usePricing`, `CadastrosScreen` → `useCadastros`, `HistoricoScreen` → `useStore` selectors, `ConfigScreen` → `useStore` config + `useTheme`
- **Acceptance:** Todas telas consomem store, navegação funciona, estado persiste navegação
- **Verify:** `npm run dev` → fluxo manual completo
- **Files:** `src/components/screens/*.jsx`, `src/routes.jsx`

### Task 6.2: Index.html Vite + Manifest Template
- [ ] **Task:** Atualizar `index.html` para Vite (remove scripts manuais, adiciona `%VITE_ASSETS%`), `public/manifest.json` template com shortcuts, theme_color tangerine
- **Acceptance:** `npm run build` gera `dist/index.html` com hashes, manifest correto
- **Verify:** `npm run build && cat dist/index.html | grep -c "modulepreload"`
- **Files:** `index.html`, `public/manifest.json`

---

## Slice 7: PWA + Workbox

### Task 7.1: Workbox Config + SW Generation
- [ ] **Task:** `vite.config.js` PWA plugin: `generateSW`, `runtimeCaching` (cacheFirst static, networkFirst HTML/API), `manifest` auto, `workbox-window` register no `main.jsx`
- **Acceptance:** `npm run build` → `dist/sw.js` gerado, `npm run preview` → offline funcional, Lighthouse PWA ≥90
- **Verify:** `npm run build && npm run preview & sleep 3 && npx lighthouse http://localhost:4173 --only-categories=pwa --output=json | jq .categories.pwa.score`
- **Files:** `vite.config.js`, `src/main.jsx` (SW register)

### Task 7.2: Icons + Splash Screens
- [ ] **Task:** `npm run pwa:icons` (pwa-asset-generator logo.jpg → icons/), splash screens iOS/Android
- **Acceptance:** Todos tamanhos ícones gerados, manifest referencia corretos
- **Verify:** `ls public/icons/ | wc -l > 15`
- **Files:** `public/icons/`, `public/manifest.json`

---

## Slice 8: Quality Gates

### Task 8.1: Unit Tests Complete
- [ ] **Task:** Garantir coverage: pure functions ≥90%, components ≥70%, hooks ≥80%; `vitest.config.js` config
- **Acceptance:** `npm run test:run` → all pass, coverage thresholds met
- **Verify:** `npm run test:run 2>&1 | grep -E "(PASS|FAIL|coverage)"`
- **Files:** `vitest.config.js`, `tests/unit/**/*.test.js`

### Task 8.2: E2E Tests (Playwright)
- [ ] **Task:** `tests/e2e/` specs: `fluxo-precificacao.spec.js` (Ração P, Festa M, Santo G), `cadastros.spec.js`, `historico.spec.js`, `offline.spec.js`; `playwright.config.js` config
- **Acceptance:** `npm run test:e2e:ci` → all pass, 5 fluxos críticos cobertos
- **Verify:** `npm run test:e2e:ci 2>&1 | grep -E "(passed|failed)"`
- **Files:** `playwright.config.js`, `tests/e2e/**/*.spec.js`

### Task 8.3: Sloplint + A11y (axe-core)
- [ ] **Task:** `npm run sloplint` zero FAIL; integrar axe-core no Playwright E2E para WCAG AA
- **Acceptance:** Sloplint clean, axe-core zero violations AA
- **Verify:** `npm run sloplint 2>&1 | grep FAIL`; `npm run test:e2e:ci` inclui a11y
- **Files:** `.sloplint.config.js` (se needed), `playwright.config.js` (axe-core)

---

## Slice 9: Polish + Performance

### Task 9.1: Motion Polish
- [ ] **Task:** Implementar "one moment per screen": slide horizontal wizard (300ms ease-out), slide up sheet (350ms ease-out), fade hero (250ms), toast slide (300ms), choice card border flash (150ms); `prefers-reduced-motion` desabilita todos
- **Acceptance:** Motion suave, purposeful, reduced motion respeitado
- **Verify:** Manual + `npm run test:e2e:ci` (reduced motion profile)
- **Files:** `src/styles/global.css` (transitions), componentes JSX (animate props)

### Task 9.2: Sunset Stripe + Final Visual Polish
- [ ] **Task:** `SunsetStripe.jsx` no footer (4px gradient), revisar todas telas para rhythm (não uniform spacing), signature price display huge (display size)
- **Acceptance:** Stripe visível, rhythm variado, preço destaque hero
- **Verify:** Visual check mobile/desktop
- **Files:** `src/components/layout/SunsetStripe.jsx`, `src/components/screens/*.jsx`

### Task 9.3: Performance Budget
- [ ] **Task:** `vite.config.js` build: code splitting, asset hashing, CSS code splitting, `build.minify: 'esbuild'`, `build.cssCodeSplit: true`; bundle analyzer
- **Acceptance:** `npm run build` → `dist/` < 50kb gzipped JS + CSS; Lighthouse: LCP<2.5s, INP<200ms, CLS<0.1
- **Verify:** `npm run build && npx vite-bundle-analyzer dist/ && npm run pwa:audit`
- **Files:** `vite.config.js`, `package.json` (analyzer script)

---

## Execution Order (Sequential with Parallel Groups)

```
GROUP 0 (Sequential):
  0.1 → 0.2 → 0.3 → 0.4

GROUP 1 (Sequential):
  1.1 → 1.2 → 1.3

GROUP 2 (Sequential):
  2.1 → 2.2 → 2.3

GROUP 3 (Parallel - 7 tasks):
  3.1, 3.2, 3.3, 3.4, 3.5, 3.6 (any order)

GROUP 4 (Parallel - 5 tasks, after GROUP 3):
  4.1, 4.2, 4.3, 4.4, 4.5 (any order)

GROUP 5 (Sequential):
  5.1 → 5.2 → 5.3 → 5.4 → 5.5

GROUP 6 (Sequential):
  6.1 → 6.2

GROUP 7 (Sequential):
  7.1 → 7.2

GROUP 8 (Parallel - 3 tasks):
  8.1, 8.2, 8.3 (any order)

GROUP 9 (Sequential):
  9.1 → 9.2 → 9.3
```

---

## Checkpoint Commands

```bash
# CP0: Tokens validados (após 0.4)
npm run sloplint

# CP1: Vite + Preact (após 1.3)
npm run dev & sleep 3 && curl -s http://localhost:3000/ | grep "Precificador"

# CP2: Theme switcher (após 2.1)
# Manual: devtools → localStorage.color-mode

# CP3: Core components (após GROUP 3)
npm run test:run src/components/common/

# CP4: Telas renderizam (após GROUP 4)
npm run dev # manual check 5 telas

# CP5: Store + DB (após 5.4)
npm run test:run src/hooks/ src/lib/

# CP6: Fluxo E2E manual (após 6.1)
npm run dev # compra → 3 peças → histórico → CSV

# CP7: Build production (após 7.1)
npm run build && npm run preview

# CP8: Quality gates (após GROUP 8)
npm run test:run && npm run test:e2e:ci && npm run sloplint

# CP9: Performance (após 9.3)
npm run pwa:audit
```

---

## Notes for Implementer

- **Start each task** by reading relevant SPEC.md section + this task detail
- **Write tests first** (TDD) for pure functions, hooks, components
- **Commit after each task** with conventional commit: `feat(scope): description`
- **Run verification command** before marking task done
- **Update SPEC.md** if decisions change during implementation
- **Parallel tasks** in same group can be done in any order or simultaneously

---

# Plano 2: Correções de UI — Contraste, Cabeçalhos, Stepper, Excluir e Adicionar Material

> **Source:** `tasks/plan.md` (Plano 2) + relato do usuário (2026-12-23) | **Escopo:** itens reportados; não altera o plano original acima.

## Fase A — Contraste legível em light e dark

### Task A1: Tokens de contraste e tints dark
- [x] **Task:** Ajustar tokens de texto/superfície para WCAG AA em light/dark: token de accent para texto (≥4.5:1), tints `info/success/warning/error` com variantes dark, superfícies dos KPIs sem cor clara fixa no escuro
- **Dependencies:** nenhuma
- **Acceptance:** contraste computado ≥4.5:1 (texto) e ≥3:1 (UI) em light/dark; accent continua cor de preenchimento; nenhum token claro vaza para dark
- **Verify:** script Playwright calcula ratio WCAG de `.text-brand`, `.text-secondary` e KPIs em light/dark; `npm run build`
- **Files:** `styles/tokens-furrow.css`, `styles/layout.css`

### Task A2: Home — contraste em `#acoes-rapidas` e Resumo/"Peças"
- [x] **Task:** Definir cor explícita e acessível para ícones/labels de `#acoes-rapidas` e para os 4 KPIs do Resumo Rápido (Insumos, Tipos, Última compra, Peças) nos dois temas, preservando hover/focus e alvos ≥48px
- **Dependencies:** A1
- **Acceptance:** ícones/labels das ações e KPIs ≥4.5:1 em light/dark; "Peças" legível no dark; sem overflow em 320–430px; sem cards aninhados
- **Verify:** Playwright em `#/` (390px, light/dark) com contraste computado + screenshot; `scrollWidth <= innerWidth`
- **Files:** `src/components/screens/HomeScreen.jsx`, `styles/components-furrow.css`

### Task A3: ChoiceCard / Tamanho "P" com cor explícita
- [x] **Task:** Definir `color: var(--color-ink)` em `.choice-card`, ajustar estado selecionado e textos secundários (`text-overline`, descrições) para tokens acessíveis; `TamanhoCard` deixa de herdar cor do `button`
- **Dependencies:** A1
- **Acceptance:** "P" e demais rótulos ≥4.5:1 em light/dark (normal e selecionado); borda de seleção ≥3:1; foco visível; seleção indicada por `aria-pressed`, não só cor
- **Verify:** script de contraste em `#/precificar` Etapa 1 light/dark + screenshot
- **Files:** `src/components/common/ChoiceCard.jsx`, `styles/components-furrow.css`

**Checkpoint CP-A:** script WCAG nos itens de contraste passa em light/dark; `npm test -- --run` verde; console sem erros de página.

## Fase B — Precificar: cabeçalhos, stepper, ações e material

### Task B1: `CardHeader` centralizado nas etapas
- [x] **Task:** Adicionar variante centralizada ao `CardHeader` (`align="center"`/classe CSS) e usá-la nos cabeçalhos ETAPA 1/2/3 do `PricingWizard` (título + subtítulo)
- **Dependencies:** nenhuma
- **Acceptance:** título/subtítulo centralizados nas 3 etapas; `actions` e headers de Home/Histórico/Cadastros inalterados; sem shift de layout
- **Verify:** screenshots das etapas 1–3 em 390px e 768px; conferir alinhamento computado
- **Files:** `src/components/common/Card.jsx`, `styles/components-furrow.css`, `src/components/screens/PricingWizard.jsx`

### Task B2: `NumberStepper` sem overflow à direita
- [x] **Task:** Remover `<Field>` redundante ao redor do `NumberStepper` no wizard; limitar `.number-stepper` a 100% (`max-width`, `box-sizing`), input com `min-width: 0`/flex, botões `flex-shrink: 0`, label em fluxo
- **Dependencies:** nenhuma
- **Acceptance:** stepper não ultrapassa o card em 320/360/390px nas Etapas 1 e 3; botões 48×48px; label visível sem sobreposição; ArrowUp/Down e min/max mantidos
- **Verify:** Playwright valida `stepper.right <= card.right` e `scrollWidth <= innerWidth`; teste de teclado; screenshots Etapas 1 e 3
- **Files:** `src/components/common/NumberStepper.jsx`, `src/components/screens/PricingWizard.jsx`, `styles/components-furrow.css`

### Task B3: Botão de excluir/remover material no padrão Furrow
- [x] **Task:** Trocar `btn-destructive btn-sm` sem `.btn` por `<Button variant="destructive" size="sm">` (classe base completa), com ícone `×`/lixeira e `aria-label="Remover material"`; estilizar `.btn-destructive` coerente com Furrow (hover/active/focus/dark), alvo ≥44px
- **Dependencies:** A1
- **Acceptance:** botão com `btn btn-destructive btn-sm`; alvo 44×44px; contraste ícone ≥3:1; focus ring tangerina; remoção funciona em mobile/desktop
- **Verify:** E2E de remover material; screenshot da linha da `DataTable` em light/dark
- **Files:** `src/components/screens/PricingWizard.jsx`, `styles/components-furrow.css`

### Task B4: Revisar `Field`/`SelectField`
- [x] **Task:** Corrigir label do select/field para não sobrepor o valor (classe de label apenas quando `label` existir; padding/fluxo adequado); chevron visível em light/dark; 52px, full-width, foco tangerina, options legíveis
- **Dependencies:** A1 (tokens)
- **Acceptance:** em Cadastros/Config/Histórico/Sheet material, label e valor não se sobrepõem; chevron visível nos dois temas; select nativo acessível por teclado; sem select dentro de input
- **Verify:** E2E de Cadastros e Config; screenshots de `SelectField` light/dark
- **Files:** `src/components/common/Field.jsx`, `styles/components-furrow.css`

### Task B5: Fluxo completo "Adicionar Material" em Sheet
- [x] **Task:** Substituir inserção de linha vazia por `Sheet` "Adicionar material": `SelectField` de insumos ativos, unidade automática, valor unitário via `getValorUnitarioAplicado` + `regraValorInsumo`, quantidade, subtotal ao vivo, validação; permitir editar/remover material; corrigir `updateMaterial` por `id`; exibir lista de materiais com ações; atualizar E2E para o novo fluxo
- **Dependencies:** B1, B2, B3, B4, A3
- **Acceptance:** botão abre Sheet (não cria linha vazia); seleção de material funciona por toque/teclado; subtotal e preview atualizam; Confirmar desabilitado até dados válidos; estados vazio/erro presentes; fecha por Cancelar/Escape/backdrop; sem erros de console; E2E Ração/Festa/Santo + editar/remover verdes
- **Verify:** `npm run test:e2e -- --project=chromium`; screenshots Sheet vazio/preenchido/erro e Etapa 2 com material em light/dark; unit test se houver função pura extraída
- **Files:** `src/components/screens/PricingWizard.jsx`, `src/components/common/` (novo `MaterialSheet` ou afim), `src/hooks/usePricing.js`, `styles/components-furrow.css`, `tests/e2e/fluxo.spec.js`

**Checkpoint CP-B (após B1–B4):** cabeçalhos centralizados, stepper contido, botão e selects revisados; E2E Home/Cadastros/Config verdes.

**Checkpoint CP-C (após B5):** fluxo de material (adicionar → editar → remover) + precificação 3 etapas verdes em E2E; preview atualizado.

## Fase C — Validação final

### Task C1: Verificação integrada (UI + a11y + regressão)
- [x] **Task:** Rodar validação completa dos 6 itens reportados com evidências (ratios de contraste, overflow, screenshots light/dark) e corrigir regressões remanescentes
- **Dependencies:** A2, A3, B1–B5
- **Acceptance:** contraste AA nos itens reportados; sem overflow horizontal em 320/360/390px; todos E2E verdes; sloplint sem FAIL/WARN novos; build ok
- **Verify:** `npm test -- --run`; `npm run build`; `npm run test:e2e -- --project=chromium`; `npm run sloplint`; script Playwright de contraste/overflow; conferência visual em `http://localhost:3000`
- **Files:** `tests/e2e/fluxo.spec.js`, ajustes pontuais se necessários

**Checkpoint Final:** todos os comandos acima verdes e os 6 itens reportados conferidos visualmente em light/dark.

## Ordem de execução

```
Fase A:  A1 → (A2, A3 em paralelo)                                   [CP-A]
Fase B:  B1, B2, B3, B4 em paralelo após A1                          [CP-B]
         B5 após B1–B4 e A3                                          [CP-C]
Fase C:  C1                                                          [CP-Final]
```