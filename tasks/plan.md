# Implementation Plan: Migração Visual Furrow + Preact

> **Source:** SPEC.md approved | **Method:** Vertical slicing + dependency order | **Output:** tasks/todo.md

---

## Dependency Graph

```mermaid
graph TD
    A[Fase 0: Tokens Furrow CSS] --> B[Fase 1: Componentes Furrow CSS]
    B --> C[Fase 2: Vite + Preact Setup]
    C --> D[Fase 3: App Shell + Theme Switcher]
    D --> E[Fase 4: Core Components (Button, Field, Stepper, Card, Chip)]
    E --> F[Fase 5: Screen Components (Home, Wizard, Cadastros, Historico, Config)]
    F --> G[Fase 6: State + Hooks (Signals + IndexedDB)]
    G --> H[Fase 7: Business Logic (pricing, domain, historico)]
    H --> I[Fase 8: Integration + Routing]
    I --> J[Fase 9: PWA + Workbox]
    J --> K[Fase 10: Tests + Sloplint + A11y]
    K --> L[Fase 11: Polish + Performance]
```

---

## Phase Breakdown (Vertical Slices)

### Slice 0: Design System Foundation (Fases 0-1)
**Goal:** Tokens + componentes CSS puros funcionando no vanilla JS atual
**Deliverable:** `styles/tokens-furrow.css`, `styles/components-furrow.css`, `styles/global.css`
**Validation:** `npm run sloplint` clean, visual parity em `index.html` vanilla

### Slice 1: Build + Framework (Fase 2)
**Goal:** Vite + Preact + Signals dev server rodando
**Deliverable:** `vite.config.js`, `package.json` updated, `src/main.jsx`, `src/App.jsx`
**Validation:** `npm run dev` → HMR funcionando, Preact rendering

### Slice 2: App Shell + Theme (Fase 3)
**Goal:** Layout base + theme switcher (auto/light/dark) persistido
**Deliverable:** `AppShell.jsx`, `Header.jsx`, `FooterNav.jsx`, `useTheme.js`, `SunsetStripe.jsx`
**Validation:** Navegação bottom funciona, theme troca instantânea, localStorage persiste

### Slice 3: Core UI Components (Fase 4)
**Goal:** Biblioteca completa componentes Furrow (testada isoladamente)
**Deliverable:** Button, Field, NumberStepper, ChoiceCard, Card variants, Stepper, Chip, Sheet, Toast, DataTable
**Validation:** Vitest component tests ≥70%, Storybook-like visual check

### Slice 4: Screen Components (Fase 5)
**Goal:** 5 telas compostas de core components
**Deliverable:** HomeScreen, PricingWizard (3 steps), CadastrosScreen (5 sheets), HistoricoScreen, ConfigScreen
**Validation:** Cada tela renderiza, navegação funciona, responsive 320-1024px

### Slice 5: State + Business Logic (Fases 6-7)
**Goal:** Signals store + pure functions migradas + IndexedDB
**Deliverable:** `useStore.js`, `usePricing.js`, `useCadastros.js`, `db.js`, `pricing.js`, `domain.js`, `historico.js`
**Validation:** Unit tests ≥90% pure functions, integração store+DB funciona

### Slice 6: Integration + Routing (Fase 8)
**Goal:** App completo funcional (vanilla → Preact migration done)
**Deliverable:** `routes.jsx`, router integration, `index.html` Vite entry
**Validation:** Fluxo completo manual: compra → precificar 3 peças → histórico → CSV

### Slice 7: PWA + Workbox (Fase 9)
**Goal:** Offline-first production ready
**Deliverable:** `vite.config.js` PWA plugin, `manifest.json` template, SW generated
**Validation:** `npm run build` → `npm run preview` → Lighthouse PWA score ≥90

### Slice 8: Quality Gates (Fase 10)
**Goal:** Zero FAIL sloplint, testes verdes, a11y AA
**Deliverable:** Test suites completas, sloplint config, axe-core E2E
**Validation:** `npm run test:run`, `npm run test:e2e:ci`, `npm run sloplint` all pass

### Slice 9: Polish + Performance (Fase 11)
**Goal:** Core Web Vitals targets, motion polish, UX refinements
**Deliverable:** Motion "one moment per screen", sunset stripe, bundle <50kb
**Validation:** Lighthouse CI: LCP<2.5s, INP<200ms, CLS<0.1

---

## Risk Mitigation

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Preact migration quebra vanilla JS atual | Média | Alto | Slice 0-1 validam visual ANTES de migrar lógica; feature flag `?dev=1` mantém vanilla acessível |
| CSS Modules + tokens globais conflictam | Baixa | Médio | Convenção: tokens só em `:root` global; components usam `var(--token)` apenas |
| Signals store + IndexedDB race conditions | Média | Alto | `useStore.js` init async → `db.ready` promise; derived signals somente após hydration |
| Workbox precache falha em dev | Baixa | Médio | PWA plugin só no `build`; dev usa `service-worker-mock` ou desabilitado |
| Sloplint FAILs em componentes legados | Alta | Médio | Migrar tela por tela (Slice 4), rodar sloplint após cada tela |
| Bundle size > 50kb | Baixa | Médio | `vite build --mode analyze` monitora; Preact + Signals ~3kb, CSS tokens ~2kb |

---

## Parallelization Opportunities

| Paralelo | Fases | Condição |
|----------|-------|----------|
| Tokens CSS + Componentes CSS | 0 + 1 | Independentes (tokens primeiro, mas componentes podem iniciar com tokens draft) |
| Core Components (Button, Field, etc) | 4 | 7 componentes independentes → podem ser desenvolvidos em paralelo |
| Pure functions tests | 7 | `pricing.js`, `domain.js`, `historico.js` testáveis isoladamente |
| Screen components | 5 | Após core components prontos, 5 telas independentes |

---

## Verification Checkpoints

| Checkpoint | Comando | Critério de Passagem |
|------------|---------|---------------------|
| **CP0** Tokens validados | `npm run sloplint` (vanilla) | Zero FAIL, contrast AA |
| **CP1** Vite + Preact rodando | `npm run dev` | HMR, no console errors |
| **CP2** Theme switcher funciona | Manual + `localStorage` check | 3 modos, persist, instant |
| **CP3** Core components testados | `npm run test:run` | ≥70% coverage, zero failures |
| **CP4** Telas renderizam | `npm run dev` + manual | 5 telas, nav, responsive |
| **CP5** Store + DB integrado | `npm run test:run` integration | CRUD completo, offline ok |
| **CP5** Fluxo E2E manual | `npm run dev` + browser | Compra → 3 peças → CSV <10min |
| **CP7** Build production | `npm run build` | `dist/` gerado, no errors |
| **CP8** Quality gates | `npm run test:run && npm run test:e2e:ci && npm run sloplint` | All pass |
| **CP9** Performance | `npm run pwa:audit` | LCP<2.5s, INP<200ms, CLS<0.1 |

---

## Build Order Summary

```
1. Tokens Furrow CSS (vanilla)
2. Componentes Furrow CSS (vanilla) 
3. Vite + Preact + Signals setup
4. App Shell + Theme Switcher
5. Core UI Components (7) — parallelizable
6. Screen Components (5) — parallelizable after #5
7. State (Signals) + IndexedDB + Pure Functions
8. Integration + Hash Router
9. PWA + Workbox (build only)
10. Tests + Sloplint + A11y
11. Polish + Performance
```

---

## Next Step

Proceed to **Phase 3: Tasks** → generate `tasks/todo.md` with discrete, implementable tasks (each ≤5 files, single session, explicit acceptance criteria).

---

# Plano 2: Correções de UI — Contraste, Cabeçalhos, Stepper, Excluir e Adicionar Material

> **Origem:** relato do usuário (2026-12-23) + SPEC.md (Furrow, WCAG 2.1 AA, mobile-first) | **Método:** fatias verticais, cada tarefa entrega um caminho visível completo | **Escopo:** não altera regras de preço/domínio nem o plano original acima.

## Diagnóstico do código atual

| # | Item reportado | Causa raiz encontrada | Arquivos principais |
|---|----------------|-----------------------|---------------------|
| 1 | Contraste em `#acoes-rapidas` (ícones e palavras) | Ícones/textos herdam cor do `<button>`; contraste não garantido em light/dark; `--color-text-brand` = accent puro sobre paper (~2.56:1) | `HomeScreen.jsx`, `tokens-furrow.css`, `components-furrow.css` |
| 2 | Contraste em `Peças` / cards do Resumo Rápido | `bg-info-50` fixo em claro (`oklch(94%…)`) sem override no dark mode → texto claro sobre fundo claro; `bg-warning-50`/`bg-success-100` dependem de aliases | `HomeScreen.jsx`, `tokens-furrow.css`, `layout.css` |
| 3 | `card-header` centralizar título e subtítulo | `CardHeader` sempre renderiza `align-items: flex-start`; sem variante centralizada para cabeçalhos de etapa | `Card.jsx`, `components-furrow.css`, `PricingWizard.jsx` |
| 4 | `number-stepper` excedendo à direita | Stepper do wizard está dentro de `<Field>` (label absoluto) e `.number-stepper` sem limite de largura/`min-width: 0` no input | `NumberStepper.jsx`, `PricingWizard.jsx`, `components-furrow.css` |
| 5 | Contraste em `<span class="text-label font-semibold">P</span>` | `TamanhoCard` não define cor explícita; herda `button` do navegador e não acompanha tokens do tema | `ChoiceCard.jsx`, `components-furrow.css`, `tokens-furrow.css` |
| 6 | Aparência do botão `×` (`btn-destructive btn-sm`) | Em `renderRowActions` o botão usa classes sem `.btn` base; vira um `×` pequeno fora do padrão Furrow | `PricingWizard.jsx`, `components-furrow.css` |
| 7 | "Janela de adicionar material" — seleção inadequada | **Não existe janela/sheet**: "Adicionar Material" só insere uma linha vazia na `DataTable`; não há select de insumo nem edição inline; `updateMaterial` usa índice e `materials` local duplica estado | `PricingWizard.jsx`, `usePricing.js`, `DataTable.jsx`, `Field.jsx`, `Sheet.jsx` |

> **Premissa a validar no review:** "janela de adicionar material" = fluxo de adicionar material da Etapa 2. O plano substitui o botão de linha vazia por um `Sheet` completo. Se existir outra build/janela com modal, confirmar antes da implementação.

## Dependency Graph

```mermaid
graph TD
    A1[A1: Tokens de contraste + tints dark] --> A2[A2: Home — ações rápidas e Resumo/Peças]
    A1 --> A3[A3: ChoiceCard / Tamanho "P"]
    A1 --> B3[B3: Botão excluir Furrow]
    B1[B1: CardHeader centralizado] --> B5[B5: Sheet Adicionar Material + wizard/E2E]
    B2[B2: NumberStepper sem overflow] --> B5
    B3 --> B5
    B4[B4: Field/SelectField revisados] --> B5
    A3 --> B5
    A2 --> C1[C1: Verificação final light/dark + quality gates]
    B1 --> C1
    B2 --> C1
    B3 --> C1
    B5 --> C1
    C1 --> DONE[Checkpoint final: aprovado]
```

## Fatias verticais

### Fase A — Contraste legível em light e dark (Home + seleção de tamanho)

**Objetivo:** todo texto/ícone interativo das áreas reportadas atinge WCAG AA nos dois temas, usando tokens semânticos.

#### Task A1 — Tokens de contraste e superfícies temáticas
- **Entrega:** `--color-text-brand` (ou novo `--color-accent-text`) com contraste ≥4.5:1 em light e dark; tints `--color-info/success/warning/error-*` com variantes dark; superfícies dos KPIs sem cor fixa clara no modo escuro.
- **Aceite:** contraste computado ≥4.5:1 para texto normal e ≥3:1 para UI/ícones; nenhum token claro "vaza" para dark; accent continua sendo cor de preenchimento (não vira cor de texto sem token acessível).
- **Verificação:** script Playwright lê `getComputedStyle` de `.text-brand`, `.text-secondary`, `.choice-card` e KPIs em light e dark e calcula ratio WCAG; `npm run build`.

#### Task A2 — Home: ações rápidas e Resumo Rápido ("Peças")
- **Entrega:** `#acoes-rapidas` com cor explícita nos ícones/palavras (`text-ink`/semântico) e estados hover/focus; KPIs do Resumo (Insumos, Tipos, Última compra, **Peças**) com superfície e texto legíveis nos dois temas; `Peças` deixa de sumir no dark.
- **Aceite:** ícones e labels de `#acoes-rapidas` e todos os KPIs ≥4.5:1 em light/dark; alvos ≥48px; nenhuma caixa aninhada nova; layout 320–430px sem overflow.
- **Verificação:** Playwright em `#/` (390px, light e dark): contraste computado + screenshot; `scrollWidth <= clientWidth`.

#### Task A3 — ChoiceCard / Tamanho ("P") com cor explícita
- **Entrega:** `.choice-card` define `color: var(--color-ink)`; estado `.selected` e textos secundários (`text-overline`, descrição) com tokens acessíveis; `TamanhoCard` não depende do `button` do navegador.
- **Aceite:** "P" e demais rótulos ≥4.5:1 em light/dark (normal e selecionado); borda de seleção ≥3:1; foco visível preservado; seleção não depende só de cor (`aria-pressed`).
- **Verificação:** script de contraste em `#/precificar` (Etapa 1) light/dark + screenshot antes/depois.

**Checkpoint CP-A (após A3):** todos os itens de contraste reportados passam no script WCAG em light/dark; `npm test -- --run` verde; nenhum erro de console.

---

### Fase B — Precificar: cabeçalhos, stepper, ações e fluxo de material

**Objetivo:** Etapas 1–3 e o fluxo de adicionar material utilizáveis com uma mão, sem overflow e com componentes Furrow consistentes.

#### Task B1 — `CardHeader` centralizado nas etapas
- **Entrega:** prop/variante (`align="center"` ou `centered`) no `CardHeader` + classe CSS; `PricingWizard` usa nos cabeçalhos "ETAPA 1/2/3" para centralizar título e subtítulo. Demais usos (Home, Histórico, Cadastros) permanecem à esquerda.
- **Aceite:** título e subtítulo centralizados nas 3 etapas; `actions` (ex.: botão Exportar) não são afetados; sem shift de layout entre etapas.
- **Verificação:** screenshots das etapas 1–3 em 390px e 768px; inspeção de `text-align`/alinhamento computado.

#### Task B2 — `NumberStepper` contido no card
- **Entrega:** remover `<Field>` redundante ao redor do `NumberStepper` no wizard; `.number-stepper` com `max-width: 100%`, `box-sizing: border-box`; input com `min-width: 0`/largura flexível; botões com `flex-shrink: 0`; label em fluxo (sem sobrepor); wrapper ocupando 100%.
- **Aceite:** stepper não ultrapassa a borda do card em 320/360/390px nas Etapas 1 e 3; botões continuam 48×48px; label visível; ArrowUp/Down, min/max e aria preservados.
- **Verificação:** Playwright mede `getBoundingClientRect().right <= card.right` e `document.documentElement.scrollWidth <= innerWidth`; screenshot Etapa 1 e 3; teste de teclado.

#### Task B3 — Botão de excluir/remover material no padrão Furrow
- **Entrega:** substituir `className="btn-destructive btn-sm"` por `<Button variant="destructive" size="sm">` (ou classe base `.btn` completa) com ícone `×`/lixeira; CSS `.btn-destructive` coerente com o design (superfície/contorno danger, hover, active, foco, dark mode), alvo ≥44px; `aria-label="Remover material"`.
- **Aceite:** botão renderiza com `btn` + `btn-destructive` + `btn-sm`; 44×44px; contraste ≥3:1 para o ícone e ≥4.5:1 para texto (se houver); focus ring tangerina; `stopPropagation` mantido; remoção funciona em mobile e desktop.
- **Verificação:** E2E de remover material; screenshot da linha da `DataTable` em light/dark.

#### Task B4 — Revisar `Field`/`SelectField` (base do select de material)
- **Entrega:** label do `SelectField` deixa de sobrepor o valor selecionado (padding superior/floating label coerente ou label em fluxo); chevron do select visível em light/dark (SVG/mask com `currentColor`), 52px de altura, full-width, foco tangerina; options legíveis; `Field` com label mantém alinhamento correto. Aplicar classe de label somente quando `label` existir.
- **Aceite:** em Cadastros (sheets), Config, Histórico e novo Sheet de material: label e valor não se sobrepõem; chevron visível nos dois temas; teclado/select nativo funcionam; nenhum select escondido dentro de input.
- **Verificação:** E2E existentes de Cadastros e Config; screenshots de um `SelectField` light/dark; inspeção de `select` computado.

#### Task B5 — Fluxo completo "Adicionar Material" em Sheet
- **Entrega:**
  - Novo `MaterialSheet` (ou bloco no wizard) usando `Sheet`: `SelectField` com insumos ativos (`selectors.insumosAtivos`), placeholder "Selecione o material"; estado vazio orienta cadastrar insumo.
  - Ao selecionar: preenche unidade do insumo e valor unitário via `getValorUnitarioAplicado(compras, insumoId, config.regraValorInsumo)` (editável; helper se sem compras); quantidade com `NumberStepper`/campo numérico decimal; subtotal ao vivo = qtd × valor; validação (insumo obrigatório, qtd > 0, valor ≥ 0).
  - Confirmar adiciona material ao `formData` (`insumo`, `insumoId`, `quantidade`, `unidade`, `valorUnitario`, `subtotal`) e fecha o Sheet; editar linha reabre o Sheet preenchido e atualiza; remover usa o botão B3.
  - Corrigir `updateMaterial` para atualizar por `id`/índice de forma consistente (eliminar duplicidade `materials` local vs signal quando possível); `DataTable`/lista de materiais exibe nome, qtd, un, valor unit., subtotal e ações; preview da Etapa 3 reflete o custo.
  - Atualizar `tests/e2e/fluxo.spec.js`: abrir Sheet, selecionar "Tecido Voal 100% algodão", confirmar, validar linha e subtotal, editar/remover; manter fluxo completo Ração/Festa/Santo.
- **Aceite:** "Adicionar Material" não cria mais linha vazia; seleção de insumo funciona por toque e teclado; subtotal/preço recalculam ao vivo; Sheet fecha por Cancelar/Escape/backdrop; botão Confirmar desabilitado até dados válidos; sem erros no console; E2E completo verde.
- **Verificação:** `npm run test:e2e -- --project=chromium` (fluxo completo + cadastros); screenshots do Sheet vazio/preenchido/erro e da Etapa 2 com material em light/dark; unit test para cálculo/valor unitário se extraído para função pura.

**Checkpoint CP-B (após B1–B4):** cabeçalhos centralizados, stepper sem overflow, botão e selects revisados; E2E de Home/Cadastros/Config verdes.

**Checkpoint CP-C (após B5):** fluxo completo de material (adicionar → editar → remover) + precificação 3 etapas verdes em E2E; preview atualizado.

---

### Fase C — Validação final

#### Task C1 — Verificação integrada (UI + a11y + regressão)
- **Entrega:** relatório de validação dos 6 itens reportados com evidências (screenshots light/dark, ratios de contraste, ausência de overflow) e correções finais se algo falhar.
- **Aceite:**
  - Contraste WCAG AA nos itens reportados (texto ≥4.5:1, UI ≥3:1) em light/dark.
  - Sem overflow horizontal em 320/360/390px nas telas Início e Precificar.
  - Todos os fluxos E2E (Home, Wizard 3 peças, Cadastros, Histórico/Config) verdes.
  - `npm run sloplint` sem FAIL/WARN novos; `npm run build` ok.
- **Verificação:** `npm test -- --run`; `npm run build`; `npm run test:e2e -- --project=chromium`; `npm run sloplint`; script Playwright de contraste/overflow; conferência visual das telas em `http://localhost:3000`.

**Checkpoint Final (CP-Final):** todos os comandos acima verdes e 6 itens reportados conferidos visualmente em light/dark.

## Riscos e decisões

| Risco / decisão | Mitigação |
|-----------------|-----------|
| E2E atual assume "Adicionar Material" + avançar sem preencher | Atualizar o spec junto com o Sheet (Task B5), mantendo os 3 fluxos de precificação |
| `--color-text-brand` afetar outros usos de `.text-brand` | Token acessível com contraste AA; revisar usos em Home/Wizard/Histórico via script de contraste |
| Correção de `Field` impactar Cadastros/Config/Histórico | Rodar E2E existentes no CP-B e revisar screenshots dos sheets/forms |
| `updateMaterial` por índice vs id | Refatorar para atualização estável por `id` dentro de `usePricing` e remover estado duplicado |
| Escopo do "Adicionar Material" | Confirmar premissa do Sheet no review do plano antes de implementar |

## Build Order

```
1. A1 (tokens) → A2 (Home) e A3 (ChoiceCard)  [CP-A]
2. B1 (CardHeader) e B2 (NumberStepper) e B3 (botão) e B4 (SelectField) em paralelo após A1  [CP-B]
3. B5 (Sheet Adicionar Material + wizard + E2E) após B1–B4  [CP-C]
4. C1 (validação integrada)  [CP-Final]
```

## Next Step

Revisar este plano e aprovar; em seguida executar `tasks/todo.md` (seção "Plano 2") na ordem acima.