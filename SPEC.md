# Spec: Migração Visual Completa — Tema Furrow (Hallmark) + Anti-Slop

## Objective

**O que estamos construindo:** Substituição completa do design system atual ("Mistral AI" + "Raízes Vivas") pelo tema **Furrow** do Hallmark, aplicando princípios **anti-slop** em todas as 6 telas do PWA, com suporte nativo a **light/dark mode**, foco em **mobile-first app feel**, **uso com uma mão** e **menos cliques**.

**Por que:** O design system atual tem inconsistências (glassmorphism excessivo, nested cards, paleta não coesa, motion genérico). O tema Furrow traz: sistema tipográfico editorial (Red Hat), paleta OKLCH semântica, componentes "moulded keys" paper-like, motion purposeful, e regras de contraste/acessibilidade rigorosas.

**Usuário:** Danielle Corrêa — costureira autônoma, casa de axé, **não-tech**, usa Android, contexto: celular, uma mão, offline, luz variável, pressa.

**Sucesso:** Danielle completa fluxo completo (cadastrar compra → precificar 3 peças → ver histórico → exportar CSV) sem ajuda em < 10 min total.

---

## Tech Stack

| Camada | Escolha | Justificativa |
|--------|---------|---------------|
| **Framework** | **Preact + Signals** (via `preact` + `@preact/signals`) | ~3kb gzipped, API React-like, Signals reativos nativos, compatível com PWA atual, zero build step com `esm.sh`/import maps, migração incremental de vanilla JS |
| **CSS** | CSS Custom Properties (tokens Furrow) + CSS Modules (opcional) | Single source of truth, theming nativo light/dark, sem runtime overhead |
| **Fonts** | Red Hat Display + Text + Mono (Google Fonts, `preload`) | Furrow spec, editorial + legível, fallback `system-ui` |
| **State** | `@preact/signals` + IndexedDB (idb wrapper) | Reatividade fina, offline-first, persistência automática |
| **Routing** | `preact-router` ou hash router nativo | SPA feel, history API, offline compatible |
| **PWA** | Service Worker (Workbox `generateSW`) + Manifest | Offline-first, installável, background sync futuro |
| **Testes** | `vitest` (unit) + `playwright` (E2E) | Modernos, rápidos, compatíveis com Preact |
| **Dev Server** | `vite` (HMR, PWA plugin) | Substitui `npx serve`, build otimizado para prod |
| **Build** | `vite build` (prod) | Code splitting, asset hashing, PWA manifest auto |

> **Decisão arquitetural:** Migração de vanilla JS para **Preact + Signals** permite reutilizar componentes atuais incrementalmente, mantém PWA offline-first, adiciona reatividade declarativa (menos bugs de estado), e prepara base para futuro backend. Não é React completo — sem VDOM overhead, sem build complexo.

---

## Commands

```bash
# Desenvolvimento
npm run dev              # Vite dev server + HMR + PWA (localhost:3000)
npm run dev:open         # Abre browser em http://localhost:3000/?dev=1

# Build & Preview
npm run build            # Vite production build (dist/)
npm run preview          # Preview local do build production

# Testes
npm test                 # Vitest unit tests (watch)
npm run test:run         # Vitest unit tests (CI)
npm run test:e2e         # Playwright E2E (headed)
npm run test:e2e:ci      # Playwright E2E (headless, CI)

# Qualidade
npm run lint             # ESLint + Stylelint (fix)
npm run typecheck        # TypeScript --noEmit (se TS)
npm run sloplint         # Hallmark sloplint --render --genre modern-minimal

# PWA
npm run pwa:icons        # pwa-asset-generator (logos)
npm run pwa:audit        # Lighthouse CI (local)

# Utilitários
npm run clean            # Remove dist/, node_modules/.cache/
```

---

## Project Structure

```
precificador-pwa/
├── public/                      # Assets estáticos servidos direto
│   ├── logo.jpg
│   ├── icons/                   # PWA icons (auto-generated)
│   ├── manifest.json            # PWA manifest (template)
│   └── sw.js                    # Service Worker (Workbox generated)
├── src/
│   ├── assets/                  # Fonts, images não processadas
│   ├── components/              # Componentes Preact (UI)
│   │   ├── common/              # Botões, Inputs, Cards, Chips, Steppers
│   │   │   ├── Button.jsx
│   │   │   ├── Field.jsx
│   │   │   ├── NumberStepper.jsx
│   │   │   ├── ChoiceCard.jsx
│   │   │   ├── Card.jsx         # NotebookCard, EntryCard, ReceiptCard
│   │   │   ├── Stepper.jsx
│   │   │   ├── Chip.jsx
│   │   │   ├── Sheet.jsx
│   │   │   ├── Toast.jsx
│   │   │   ├── DataTable.jsx
│   │   │   └── index.js
│   │   ├── layout/              # App shell, navegação
│   │   │   ├── AppShell.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── FooterNav.jsx
│   │   │   └── SunsetStripe.jsx
│   │   └── screens/             # Telas completas (compose de common)
│   │       ├── HomeScreen.jsx
│   │       ├── PricingWizard.jsx (3 steps)
│   │       ├── CadastrosScreen.jsx (5 sheets)
│   │       ├── HistoricoScreen.jsx
│   │       └── ConfigScreen.jsx
│   ├── hooks/                   # Custom hooks (signals + IndexedDB)
│   │   ├── useStore.js          # Estado global reativo
│   │   ├── useTheme.js          # Theme switcher (auto/light/dark)
│   │   ├── usePricing.js        # Lógica wizard (pure functions)
│   │   └── useCadastros.js      # CRUD cadastros
│   ├── lib/                     # Utilitários puros
│   │   ├── pricing.js           # Regras de preço (testadas isoladamente)
│   │   ├── domain.js            # Regras cadastros (testadas isoladamente)
│   │   ├── historico.js         # Filtros/export CSV (testadas isoladamente)
│   │   ├── db.js                # IndexedDB wrapper (idb)
│   │   ├── formatters.js        # Moeda, datas, números
│   │   └── validators.js        # Validações domínio
│   ├── styles/                  # CSS tokens + global styles
│   │   ├── tokens-furrow.css    # :root OKLCH, tipografia, spacing, dark mode
│   │   ├── global.css           # Reset, base, utilities, print
│   │   └── components/          # CSS Modules por componente (opcional)
│   ├── App.jsx                  # Root component + providers
│   ├── main.jsx                 # Entry point (hydrate)
│   └── routes.jsx               # Router config
├── tests/
│   ├── unit/                    # Vitest specs
│   │   ├── pricing.test.js
│   │   ├── domain.test.js
│   │   ├── historico.test.js
│   │   └── components/
│   ├── e2e/                     # Playwright specs
│   │   ├── fluxo-precificacao.spec.js
│   │   ├── cadastros.spec.js
│   │   └── historico.spec.js
│   └── fixtures/                # Dados de teste
├── index.html                   # Entry HTML (Vite injecta scripts)
├── vite.config.js               # Vite + PWA + Preact config
├── package.json
├── tsconfig.json                # Optional (JS com JSDoc types)
├── .eslintrc.cjs
├── .stylelintrc.cjs
├── playwright.config.js
└── README.md
```

---

## Code Style

### Exemplo: Componente Furrow Button (Moulded Key)

```jsx
// src/components/common/Button.jsx
import { css } from 'goober'; // ou CSS Modules
import styles from './Button.module.css';

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  children, 
  onClick, 
  disabled, 
  fullWidth,
  'aria-label': ariaLabel,
  ...props 
}) {
  const className = [
    styles.btn,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
  ].filter(Boolean).join(' ');

  return (
    <button
      className={className}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
```

```css
/* src/components/common/Button.module.css */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 48px;
  padding: 0 var(--space-4);
  cursor: pointer;
  font: var(--text-label);
  font-weight: var(--font-weight-medium);
  border-radius: var(--radius-pill);
  border: var(--rule-hair) solid var(--color-rule);
  transition: background-color var(--duration-200), 
              border-color var(--duration-200), 
              color var(--duration-200), 
              box-shadow var(--duration-200), 
              transform var(--duration-100);
  white-space: nowrap;
  touch-action: manipulation;
}

.btn:active { transform: translateY(1px); }
.btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
.btn:focus-visible { outline: none; box-shadow: var(--focus-ring); }

.primary {
  background: var(--color-accent);
  color: var(--color-accent-ink);
  border-color: color-mix(in oklab, var(--color-accent) 78%, var(--color-ink));
  box-shadow: 
    inset 0 1px 0 color-mix(in oklab, var(--color-sheet) 32%, transparent),
    inset 0 -1px 0 color-mix(in oklab, var(--color-ink) 10%, transparent),
    0 1px 1px oklch(18% 0.006 60 / 0.1);
}
.primary:hover:not(:disabled) { filter: brightness(1.05); }

.secondary {
  background: var(--color-paper-2);
  color: var(--color-ink);
  border-color: var(--color-rule);
  box-shadow: inset 0 1px 0 var(--color-sheet), 0 1px 1px var(--color-rule);
}
.secondary:hover:not(:disabled) { background: var(--color-paper-3); }

.ghost {
  background: transparent;
  color: var(--color-ink);
  border-color: transparent;
  box-shadow: none;
}
.ghost:hover:not(:disabled) { background: var(--color-accent-soft); }

.md { height: 48px; padding: 0 var(--space-4); font: var(--text-label); }
.lg { height: 56px; padding: 0 var(--space-6); font: var(--text-body-lg); border-radius: var(--radius-md); }
.fullWidth { width: 100%; }
```

### Convenções-chave

| Regra | Padrão |
|-------|--------|
| **Naming** | Componentes: PascalCase (`Button.jsx`); Hooks: `useXxx.js`; Utils: `kebab-case.js` |
| **CSS** | Tokens via `var(--token)`; CSS Modules para scoped styles; Zero `transition: all` |
| **Acessibilidade** | Todo interativo: `aria-label`, `focus-visible`, `role` quando nativo não basta |
| **Signals** | Estado global em `useStore.js`; derived signals para computados; efeitos em `useEffect` |
| **Pure functions** | Lógica de negócio (`pricing.js`, `domain.js`) **sem side effects**, testáveis isoladamente |
| **Imports** | Absolute via `@/` alias (`@/components`, `@/hooks`, `@/lib`, `@/styles`) |
| **Types** | JSDoc `@typedef` + `@param` + `@returns` em pure functions; TypeScript opcional futuro |

---

## Testing Strategy

| Nível | Framework | Onde | Cobertura Mínima | Quando Rodar |
|-------|-----------|------|------------------|--------------|
| **Unit (pure)** | Vitest | `tests/unit/` | 90% `pricing.js`, `domain.js`, `historico.js`, `formatters.js`, `validators.js` | `npm test` (watch), `npm run test:run` (CI) |
| **Unit (components)** | Vitest + `@testing-library/preact` | `tests/unit/components/` | 70% common components (render, interactions, a11y) | `npm test` |
| **Integration** | Vitest | `tests/unit/integration/` | Hooks (`useStore`, `usePricing`, `useCadastros`) + IndexedDB mock | `npm test` |
| **E2E** | Playwright | `tests/e2e/` | Fluxos críticos: precificar 3 peças, cadastrar compra, histórico, config | `npm run test:e2e` (local), `npm run test:e2e:ci` (CI) |
| **Visual/Slop** | Hallmark sloplint | `index.html` (dev server) | **Zero FAIL**, zero WARN não justificados | `npm run sloplint` |
| **A11y** | axe-core (Playwright) | E2E | WCAG AA: contraste, focus, landmarks, labels | `npm run test:e2e` |
| **Performance** | Lighthouse CI | `npm run pwa:audit` | LCP < 2.5s (3G), TBT < 200ms, CLS < 0.1 | Pre-deploy |

### Dados de Teste
- `tests/fixtures/seed-data.js` — dados reais anonimizados (compras, insumos, tipos, tamanhos, padrões)
- Mocks IndexedDB via `fake-indexeddb` (Vitest) / perfil Playwright persistente (E2E)

---

## Boundaries

### ✅ Always (Sempre Fazer)
- [ ] Rodar `npm run test:run` + `npm run lint` + `npm run sloplint` antes de commit
- [ ] Seguir tokens Furrow (`var(--color-*)`, `var(--font-*)`, `var(--space-*)`, `var(--radius-*)`, `var(--shadow-*)`)
- [ ] Validar inputs no domínio (`validators.js`) e na UI (`Field.jsx` com `aria-invalid`)
- [ ] Manter pure functions (`pricing.js`, `domain.js`, `historico.js`) **sem side effects**
- [ ] Touch targets ≥ 48px (comfort), 56px (primary actions)
- [ ] Respeitar `prefers-reduced-motion` (desabilitar transitions/animações)
- [ ] WCAG AA contraste: texto 4.5:1, UI 3:1, large text 3:1
- [ ] Commits conventional: `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`
- [ ] Atualizar `SPEC.md` quando decisões mudarem

### ❓ Ask First (Perguntar Antes)
- [ ] Adicionar **qualquer** dependência npm (além de: `preact`, `@preact/signals`, `preact-router`, `goober`, `idb`, `vite`, `@vitejs/plugin-pwa`, `workbox`, `vitest`, `@testing-library/preact`, `playwright`, `eslint`, `stylelint`, `pwa-asset-generator`)
- [ ] Mudar schema IndexedDB (stores, índices, version)
- [ ] Alterar `vite.config.js` (plugins, build targets, PWA config)
- [ ] Modificar `manifest.json` (scope, shortcuts, file_handlers)
- [ ] Introduzir TypeScript (migrar de JSDoc)
- [ ] Mudar breakpoints ou spacing scale global

### 🚫 Never (Nunca Fazer)
- [ ] Commitar segredos (API keys, tokens, passwords)
- [ ] Editar `node_modules/` ou `dist/`
- [ ] Remover testes falhando sem aprovação (fixar ou marcar `skip` com reason)
- [ ] Usar `transition: all` ou animar `width`/`height`/`top`/`left`
- [ ] Inventar métricas, depoimentos, logos falsos, contadores fake
- [ ] Emoji decorativo em headings/bullets/buttons (`🚀`, `✅`, `🔥`, `📈`)
- [ ] Purple-to-blue gradients, cards dentro de cards, glassmorphism excessivo
- [ ] Eyebrow badges acima de H1
- [ ] Decorative status dots/glow/pulse sem estado real
- [ ] Hardcodear cores/fontes/espaçamentos (sempre tokens)
- [ ] Build step obrigatório para dev (Vite dev server = no build)

---

## Success Criteria (Critérios de Aceite Quantitativos)

### Visual & Design System
- [ ] **Zero resquícios** Mistral/Raízes Vivas em `src/styles/` e componentes
- [ ] **100% tokens Furrow** — OKLCH palette, Red Hat fonts, 3 raios (10/14/6px), 2 sombras (card/lift), ink rules (1px/2px)
- [ ] **Light + Dark mode** funcionais via `prefers-color-scheme` + `data-theme` (auto/light/dark), persistido no localStorage
- [ ] **Sloplint clean** — `npm run sloplint` retorna **zero FAIL**, zero WARN não justificados

### Acessibilidade (WCAG 2.1 AA)
- [ ] Contraste: **4.5:1** texto normal, **3:1** large text (18px+ bold / 24px+) e UI components
- [ ] Focus visible: **todos** interativos têm `focus-visible` ring (tangerine 3px)
- [ ] Touch targets: **≥48px** todos, **≥56px** primary CTAs
- [ ] Reduced motion: **todas** transições/animações desabilitadas via media query
- [ ] Keyboard-only: navegação completa (Tab, Enter, Escape, Setas) em todas telas
- [ ] Screen reader: landmarks (`main`, `nav`, `section`), labels, `aria-live` para toasts

### UX Mobile-First (One-Handed, Fewer Clicks)
- [ ] **Bottom nav** fixa (safe-area), alcance polegar
- [ ] **CTAs primários** fixos bottom (safe-area), full-width mobile
- [ ] **Valores sugeridos** pré-preenchidos (horas, dificuldade da padronização)
- [ ] **Preview/Recibo** sempre visível na etapa 3 (não colapsa)
- [ ] **Auto-save** IndexedDB a cada input (sem botão "Salvar" intermediário)
- [ ] **Fluxo completo** (compra → precificar 3 peças → histórico → CSV) **< 10 min** sem ajuda

### Performance (Core Web Vitals)
- [ ] **LCP < 2.5s** em 3G (Fast 3G throttle: 1.6 Mbps down, 750 Kbps up, 300ms RTT)
- [ ] **INP < 200ms** (interações: tap choice card, stepper, sheet open)
- [ ] **CLS < 0.1** (zero layout shift hero, sheets, toasts)
- [ ] **Hero image** `fetchpriority="high"`, `width`/`height` explícitos
- [ ] **Fonts** preload + `font-display: swap`
- [ ] **Service Worker** cache-first static assets, network-first HTML/manifest

### Funcionalidade
- [ ] **Precificação** matematicamente idêntica ao Excel original (testes `pricing.test.js` golden master)
- [ ] **Cadastros** CRUD completo (Compras, Insumos, Tipos, Tamanhos, Padrões) com validação
- [ ] **Histórico** filtros reais (Todos, Mês, Tipo, Faixa), ações (editar, duplicar, excluir), export CSV RFC 4180
- [ ] **Configurações** tema (Furrow Light/Dark/Auto), modo cor (auto/light/dark), hora, regra valor, piso, régua lucro, restaurar padrões
- [ ] **Offline-first** — app funcional sem rede (SW + IndexedDB), badge "Funciona offline"

### Qualidade de Código
- [ ] **Testes unitários** ≥ 90% pure functions, ≥ 70% components/hooks
- [ ] **E2E** cobre 5 fluxos críticos (precificar Ração/P/Festa/M/Santo/G, compra, histórico, config, offline)
- [ ] **Type safety** via JSDoc em pure functions (TypeScript futuro opcional)
- [ ] **Bundle size** < 50kb gzipped (Preact + Signals + CSS tokens)

---

## Open Questions (Resolução Pendente)

1. **Migração incremental vs. rewrite:** Começar migrando apenas `tokens-furrow.css` + `global.css` no vanilla JS atual, ou já iniciar com estrutura Preact + Vite?
   - *Minha recomendação:* **Migração incremental** — Fase 0-1 no vanilla atual (tokens + components CSS), depois Fase 2+ com Preact + Vite. Menos risco, valida visual antes de arquitetura.

2. **CSS-in-JS vs CSS Modules vs Global CSS:** Furrow tokens são globais (`:root`). Componentes usam CSS Modules para scoped styles, ou global com BEM-like?
   - *Minha recomendação:* **CSS Modules** para componentes (`Button.module.css`), tokens globais em `tokens-furrow.css` + `global.css`.

3. **State management:** `@preact/signals` global store (`useStore.js`) + derived signals, ou manter `state.js` atual adaptado?
   - *Minha recomendação:* Migrar `state.js` → `useStore.js` com Signals (reatividade fina, menos re-renders, API familiar).

4. **Routing:** Hash router atual (`#/tela`) vs `preact-router` (History API)?
   - *Minha recomendação:* **Hash router mantido** — funciona offline sem config server, PWA friendly, simples.

5. **PWA Service Worker:** Workbox `generateSW` no Vite build, ou SW manual atual?
   - *Minha recomendação:* **Workbox no Vite** — precache automático, runtime caching configurável, menos manutenção.

6. **TypeScript:** Adicionar agora ou manter JSDoc?
   - *Minha recomendação:* **JSDoc agora** (zero config, funciona no Vite), TS futuro se time crescer.

---

## Approval Gate

> **Este SPEC.md deve ser aprovado antes de qualquer implementação.**
>
> Próximos passos após aprovação:
> 1. **Phase 2 (Plan):** Gerar `tasks/plan.md` com dependency graph e vertical slices
> 2. **Phase 3 (Tasks):** Quebrar em tasks discretas (`tasks/todo.md`)
> 3. **Phase 4 (Implement):** Executar tasks com TDD + incremental implementation

---

**Responda:** `aprovado` para prosseguir, ou liste alterações necessárias.