# Plano de Melhoria Visual Completa — Tema Furrow (Hallmark) + Anti-Slop

> **Objetivo:** Substituir o design system atual ("Mistral AI" + "Raízes Vivas") pelo tema **Furrow** do Hallmark, aplicando princípios **anti-slop** em todas as telas do PWA, com suporte a **light/dark mode**, foco em **mobile-first app feel**, **uso com uma mão** e **menos cliques**.
>
> **Escopo:** Todas as 6 telas — Início, Precificar (3 etapas), Cadastros (5 seções), Histórico, Configurações.
>
> **Referências:** Hallmark (Furrow theme), antislop-ui, DESIGN_SYSTEM.md atual, PLANO_DE_MELHORIA.md.

---

## 1. Análise Comparativa: Atual vs. Furrow

| Aspecto | Atual (Mistral/Raízes Vivas) | Furrow (Hallmark) | Mudança Necessária |
|---------|------------------------------|-------------------|-------------------|
| **Paleta Base** | Creme-papel `#FAF6F0` + Terracota `#C45A2A` | Manila paper `oklch(96% 0.011 85)` + Near-black ink `oklch(18% 0.006 60)` | Substituir todos os tokens de cor |
| **Acento Primário** | Terracota/laranja saturado | **Tangerina** `oklch(70% 0.19 40)` — *fill com ink, nunca tipo* | Botões primários, foco, pins, edge |
| **Acento Secundário** | Verde-folha/ocre/rosa/roxo | **Grass green** `oklch(48% 0.11 150)` — *apenas "in date"/sucesso* | States positivos, confirmações |
| **Tipografia Display** | Lora (serif humanista) | **Red Hat Display 600**, tracking `-0.035em`, line-height 1.0 | Títulos, preços, timestamps |
| **Tipografia Body** | Inter (system sans) | **Red Hat Text 400/500**, line-height 1.55 | UI, labels, body copy |
| **Tipografia Mono** | JetBrains Mono | **Red Hat Mono 400/500**, tabular-nums | Figuras copiáveis: preços, qtd, datas |
| **Raio de Borda** | 4px–24px (escala ampla) | **Card 10px, Entry 14px, Pill 6px** — *apenas 3 níveis* | Simplificar radicalmente |
| **Sombras** | 4 níveis elevation + glassmorphism | **Card shadow + Lift shadow** — *apenas 2 níveis, paper-like* | Remover glassmorphism, elevation excessiva |
| **Regras/Divisórias** | Borders sutis, cards elevados | **1px ink rules** (`--rule-hair: 1px`) — *hairlines entre rows, 2px sobre totais* | Sistema de regras tipográficas |
| **Superfícies** | Glass cards, brand-50 backgrounds | **Notebook cards** (grid 8px + ink lines), **White sheets** (3px corners, creases) | Novo componente base |
| **Controles** | Flat buttons, standard inputs | **Moulded keys 6px, 48px tall** — primary tangerine+ink, secondary white+rule | Botões, inputs, selects, steppers |
| **Motion** | Slide horizontal + fade | **Once, in view**: pins land, route draws, card opens, loupe settles | Reduzir para 1 momento por tela |
| **Voice/Copy** | Técnico ("Fator", "Margem Lucro %") | **Plain, unit-bearing**: "3.6 ha", "R$ 213,44", "5h × R$ 15" | Reescrever todos os labels/helpers |

---

## 2. Arquitetura de Implementação

### 2.1 Estrutura de Arquivos Nova

```
precificador-pwa/
├── styles/
│   ├── tokens-furrow.css          # NOVO: Tokens Furrow (light + dark + reduced motion)
│   ├── components-furrow.css      # NOVO: Componentes Furrow (moulded keys, notebook cards, ruled lists)
│   ├── layout.css                 # MANTER: Grid, flex, container, safe-area (ajustar spacing se needed)
│   └── main.css                   # ATUALIZAR: @import tokens-furrow + components-furrow + layout
├── scripts/
│   ├── components.js              # ATUALIZAR: Renderers para novos componentes Furrow
│   ├── app.js                     # ATUALIZAR: Theme switcher (light/dark/auto) + Furrow init
│   └── state.js                   # MANTER: Estado reativo + IndexedDB
├── index.html                     # ATUALIZAR: Fonts (Red Hat), meta theme-color tangerina
└── manifest.json                  # ATUALIZAR: theme_color tangerina, background_color manila
```

### 2.2 Estratégia de Migração (Zero Downtime)

1. **Fase 0** — Criar `tokens-furrow.css` e `components-furrow.css` em paralelo (não quebram nada)
2. **Fase 1** — Atualizar `main.css` para importar novos + remover antigos (`tokens.css`, `tokens-raizes-vivas.css`, `components.css`)
3. **Fase 2** — Atualizar `index.html` (fonts, meta tags)
4. **Fase 3** — Atualizar `scripts/components.js` (novos renderers)
5. **Fase 4** — Atualizar `scripts/app.js` (theme switcher 3 modos: light/dark/auto)
6. **Fase 5** — Ajustar `index.html` tela por tela (substituir classes CSS antigas pelas novas)
7. **Fase 6** — Testes visuais + sloplint + acessibilidade

---

## 3. Plano Sequencial por Fases

### FASE 0 — Fundação: Tokens Furrow (Light + Dark)

**Arquivo:** `styles/tokens-furrow.css`

#### 3.1.1 Paleta Core (OKLCH)
```css
:root {
  /* Paper scale — warm manila */
  --color-paper: oklch(96% 0.011 85);
  --color-paper-2: oklch(99.5% 0.005 85);
  --color-paper-3: oklch(92% 0.016 85);
  
  /* Ink scale — near-black, warm */
  --color-ink: oklch(18% 0.006 60);
  --color-ink-2: oklch(28% 0.008 60);
  --color-muted: oklch(44% 0.012 60);
  --color-rule: oklch(88% 0.013 85);
  
  /* Accent — Tangerine (fill com ink, NUNCA tipo) */
  --color-accent: oklch(70% 0.19 40);
  --color-accent-ink: oklch(18% 0.006 60);
  --color-accent-soft: oklch(91% 0.05 50);
  --color-focus: oklch(60% 0.19 40);
  
  /* Green — apenas "in date"/sucesso */
  --color-green: oklch(48% 0.11 150);
  --color-green-soft: oklch(92% 0.04 150);
  
  /* Survey map colors (para futuros gráficos/mapa) */
  --color-contour: oklch(62% 0.07 58);
  --color-water: oklch(60% 0.05 232);
  --color-hedge: oklch(50% 0.1 150);
  
  /* Grid/Sheet */
  --color-grid: oklch(90% 0.014 85);
  --color-grid-strong: oklch(85% 0.018 85);
  --color-sheet: oklch(99.3% 0.004 85);
  
  /* Semantic aliases (compatibilidade com código existente) */
  --color-bg-primary: var(--color-paper);
  --color-bg-secondary: var(--color-paper-2);
  --color-bg-tertiary: var(--color-paper-3);
  --color-bg-inverse: var(--color-ink);
  --color-text-primary: var(--color-ink);
  --color-text-secondary: var(--color-ink-2);
  --color-text-tertiary: var(--color-muted);
  --color-text-inverse: var(--color-paper);
  --color-text-brand: var(--color-accent);
  --color-text-link: var(--color-accent);
  --color-brand-500: var(--color-accent);
  --color-brand-700: var(--color-accent-ink);
  --color-brand-100: var(--color-accent-soft);
  --color-success-500: var(--color-green);
  --color-success-100: var(--color-green-soft);
  --color-border-subtle: var(--color-rule);
  --color-border-default: var(--color-rule);
  --color-border-strong: var(--color-ink-2);
  --color-border-focus: var(--color-focus);
  
  /* RGB para focus rings dinâmicos */
  --color-ink-rgb: 46, 44, 42;
  --color-accent-rgb: 227, 118, 22;
  --color-green-rgb: 60, 180, 100;
}
```

#### 3.1.2 Tipografia
```css
:root {
  --font-display: "Red Hat Display", "Red Hat Text", ui-sans-serif, sans-serif;
  --font-body: "Red Hat Text", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "Red Hat Mono", ui-monospace, monospace;
  
  /* Type scale */
  --font-size-100: 0.75rem;    /* 12px — caption */
  --font-size-200: 0.8125rem;  /* 13px — small label */
  --font-size-300: 0.875rem;   /* 14px — body-sm */
  --font-size-400: 1rem;       /* 16px — body BASE */
  --font-size-500: 1.125rem;   /* 18px — body-lg, button */
  --font-size-600: 1.25rem;    /* 20px — subtitle */
  --font-size-700: 1.5rem;     /* 24px — title-md */
  --font-size-800: 1.875rem;   /* 30px — title-lg */
  --font-size-900: 2.25rem;    /* 36px — display */
  
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
  
  --line-height-tight: 1.0;       /* display/headlines */
  --line-height-snug: 1.2;        /* titles */
  --line-height-base: 1.55;       /* body */
  --line-height-relaxed: 1.625;
  
  --letter-spacing-tight: -0.035em;  /* display */
  --letter-spacing-normal: 0;
  --letter-spacing-wide: 0.02em;
  
  /* Text styles compostos */
  --text-display: var(--font-weight-semibold) var(--font-size-900) / var(--line-height-tight) var(--font-display);
  --text-title-lg: var(--font-weight-semibold) var(--font-size-800) / var(--line-height-snug) var(--font-display);
  --text-title-md: var(--font-weight-semibold) var(--font-size-700) / var(--line-height-snug) var(--font-display);
  --text-title-sm: var(--font-weight-medium) var(--font-size-600) / var(--line-height-snug) var(--font-display);
  --text-body-lg: var(--font-size-500) / var(--line-height-base) var(--font-body);
  --text-body: var(--font-size-400) / var(--line-height-base) var(--font-body);
  --text-body-sm: var(--font-size-300) / var(--line-height-base) var(--font-body);
  --text-label: var(--font-weight-medium) var(--font-size-300) / var(--line-height-snug) var(--font-body);
  --text-caption: var(--font-size-200) / var(--line-height-snug) var(--font-body);
  --text-overline: var(--font-weight-semibold) var(--font-size-100) / var(--line-height-snug) var(--font-body);
}
```

#### 3.1.3 Raios, Sombras, Espaçamento
```css
:root {
  /* Apenas 3 raios — Furrow spec */
  --radius-card: 10px;      /* cards principais, notebook entries */
  --radius-entry: 14px;     /* entry cards abertos, sheets */
  --radius-pill: 6px;       /* buttons, chips, keys */
  --rule-hair: 1px;         /* hairline rules */
  
  /* Sombras — apenas 2 níveis paper-like */
  --shadow-card: 0 1px 2px oklch(18% 0.006 60 / 0.08), 0 14px 28px -16px oklch(18% 0.006 60 / 0.28);
  --shadow-lift: 0 1px 1px oklch(18% 0.006 60 / 0.1), 0 2px 4px -1px oklch(18% 0.006 60 / 0.1), 0 24px 44px -20px oklch(18% 0.006 60 / 0.42);
  
  /* Focus ring — tangerine */
  --focus-ring: 0 0 0 3px oklch(60% 0.19 40 / 0.5);
  
  /* Transições — standard Furrow */
  --duration-100: 50ms;
  --duration-200: 150ms;
  --duration-300: 250ms;
  --duration-400: 350ms;
  --easing-standard: cubic-bezier(0.2, 0, 0.38, 0.9);
  --ease-out: cubic-bezier(0.3, 0, 0, 1);
  
  /* Touch targets */
  --touch-target-min: 44px;
  --touch-target-comfort: 48px;
  --touch-target-large: 56px;
  
  /* Espaçamento — manter escala 4px base */
  --space-0: 0;
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px — BASE */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-7: 1.75rem;   /* 28px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  
  /* Breakpoints */
  --bp-sm: 320px;
  --bp-md: 375px;
  --bp-lg: 430px;
  --bp-xl: 768px;
  --bp-2xl: 1024px;
}
```

#### 3.1.4 Dark Mode (prefers-color-scheme + data-color-mode)
```css
@media (prefers-color-scheme: dark) {
  :root {
    /* Paper invertido — marrom-profundo, não preto */
    --color-paper: oklch(18% 0.006 60);
    --color-paper-2: oklch(22% 0.008 60);
    --color-paper-3: oklch(28% 0.012 60);
    --color-ink: oklch(96% 0.011 85);
    --color-ink-2: oklch(88% 0.013 85);
    --color-muted: oklch(65% 0.015 85);
    --color-rule: oklch(28% 0.016 85);
    
    /* Accent mantém — tangerine é identidade */
    --color-accent: oklch(70% 0.19 40);
    --color-accent-ink: oklch(96% 0.011 85);
    --color-accent-soft: oklch(28% 0.05 50);
    --color-focus: oklch(70% 0.19 40);
    
    /* Green ajustado para contraste no dark */
    --color-green: oklch(55% 0.11 150);
    --color-green-soft: oklch(22% 0.04 150);
    
    /* Semantic overrides */
    --color-bg-primary: var(--color-paper);
    --color-bg-secondary: var(--color-paper-2);
    --color-bg-tertiary: var(--color-paper-3);
    --color-bg-inverse: var(--color-ink);
    --color-text-primary: var(--color-ink);
    --color-text-secondary: var(--color-ink-2);
    --color-text-tertiary: var(--color-muted);
    --color-text-inverse: var(--color-paper);
    --color-text-brand: var(--color-accent);
    --color-text-link: var(--color-accent);
    --color-border-subtle: var(--color-rule);
    --color-border-default: var(--color-rule);
    --color-border-strong: var(--color-ink-2);
    --color-border-focus: var(--color-focus);
    
    /* Shadows mais profundas no dark */
    --shadow-card: 0 1px 2px rgba(0,0,0,0.4), 0 14px 28px -16px rgba(0,0,0,0.5);
    --shadow-lift: 0 1px 1px rgba(0,0,0,0.3), 0 2px 4px -1px rgba(0,0,0,0.3), 0 24px 44px -20px rgba(0,0,0,0.6);
    --focus-ring: 0 0 0 3px oklch(70% 0.19 40 / 0.6);
  }
}

/* Explicit modes via data-color-mode */
html[data-color-mode="light"] { /* light tokens */ }
html[data-color-mode="dark"] { /* dark tokens */ }
```

#### 3.1.5 Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-100: 0ms;
    --duration-200: 0ms;
    --duration-300: 0ms;
    --duration-400: 0ms;
  }
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

### FASE 1 — Componentes Furrow

**Arquivo:** `styles/components-furrow.css`

#### 3.2.1 Moulded Keys (Botões) — 48px, 6px radius
```css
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
  transition: background-color var(--duration-200), border-color var(--duration-200), color var(--duration-200), box-shadow var(--duration-200), transform var(--duration-100);
  white-space: nowrap;
  touch-action: manipulation;
}

.btn:active { transform: translateY(1px); }
.btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
.btn:focus-visible { outline: none; box-shadow: var(--focus-ring); }

/* Primary — Tangerine fill com ink text, lit top edge, shaded bottom */
.btn-primary {
  background: var(--color-accent);
  color: var(--color-accent-ink);
  border-color: color-mix(in oklab, var(--color-accent) 78%, var(--color-ink));
  box-shadow: 
    inset 0 1px 0 color-mix(in oklab, var(--color-sheet) 32%, transparent),
    inset 0 -1px 0 color-mix(in oklab, var(--color-ink) 10%, transparent),
    0 1px 1px oklch(18% 0.006 60 / 0.1);
}
.btn-primary:hover:not(:disabled) { filter: brightness(1.05); }
.btn-primary:active:not(:disabled) { transform: translateY(1px); }

/* Secondary — White com 1px rule border, lit top edge */
.btn-secondary {
  background: var(--color-paper-2);
  color: var(--color-ink);
  border-color: var(--color-rule);
  box-shadow: inset 0 1px 0 var(--color-sheet), 0 1px 1px var(--color-rule);
}
.btn-secondary:hover:not(:disabled) { background: var(--color-paper-3); }

/* Ghost — sem background, ink text */
.btn-ghost {
  background: transparent;
  color: var(--color-ink);
  border-color: transparent;
  box-shadow: none;
}
.btn-ghost:hover:not(:disabled) { background: var(--color-accent-soft); }

/* Destructive — red fill */
.btn-destructive {
  background: oklch(55% 0.22 25);
  color: var(--color-paper);
  border-color: oklch(45% 0.22 25);
}
```

#### 3.2.2 Notebook Card (Base Surface)
```css
.notebook-card {
  border-radius: var(--radius-entry);
  background: var(--color-paper-2);
  box-shadow: 0 0 0 1px var(--color-ink), var(--shadow-lift);
  overflow: hidden;
}

/* Grid 8px notebook background */
.notebook-card.notebook {
  background: 
    linear-gradient(var(--color-grid) 1px, transparent 1px) 0 0 / 8px 8px,
    linear-gradient(90deg, var(--color-grid) 1px, transparent 1px) 0 0 / 8px 8px,
    var(--color-paper-2);
}

/* Ink rules entre rows */
.notebook-card .ruled > * {
  border-bottom: var(--rule-hair) solid var(--color-rule);
}
.notebook-card .ruled-total {
  border-top: 2px solid var(--color-ink);
}

/* Entry card (pin aberta) */
.entry-card {
  border-radius: var(--radius-entry);
  background: var(--color-paper-2);
  box-shadow: 0 0 0 1px var(--color-ink), var(--shadow-lift);
  overflow: hidden;
}
.entry-card.open {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 2px var(--color-accent), var(--shadow-lift);
}
```

#### 3.2.3 Fields (Inputs/Selects) — Label inside box, 52px tall
```css
.field {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.field-label {
  position: absolute;
  left: var(--space-3);
  top: var(--space-1);
  font-size: 0.75rem;
  font-weight: var(--font-weight-medium);
  color: var(--color-muted);
  pointer-events: none;
  transition: all var(--duration-200) var(--easing-standard);
}

.field-input,
.field-select {
  width: 100%;
  height: 52px;
  padding: var(--space-3) var(--space-3);
  font: var(--text-body);
  color: var(--color-ink);
  background: var(--color-paper-2);
  border: var(--rule-hair) solid var(--color-muted);
  border-radius: var(--radius-pill);
  transition: border-color var(--duration-200), box-shadow var(--duration-200);
}

.field-input::placeholder { color: var(--color-muted); }
.field-input:hover,
.field-select:hover { border-color: var(--color-ink-2); }
.field-input:focus,
.field-select:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: var(--focus-ring);
}
.field-input:invalid:not(:placeholder-shown) { border-color: oklch(55% 0.22 25); }

/* Figure field — mono, tabular */
.field-input.num {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

/* Select nativo estilizado */
.field-select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23746357' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right var(--space-3) center;
  background-size: 20px;
  padding-right: 44px;
}
```

#### 3.2.4 Number Stepper — Moulded keys
```css
.number-stepper {
  display: inline-flex;
  align-items: center;
  background: var(--color-accent);
  border: var(--rule-hair) solid color-mix(in oklab, var(--color-accent) 78%, var(--color-ink));
  border-radius: var(--radius-pill);
  color: var(--color-accent-ink);
  overflow: hidden;
  box-shadow: inset 0 1px 0 color-mix(in oklab, var(--color-sheet) 32%, transparent), inset 0 -1px 0 color-mix(in oklab, var(--color-ink) 10%, transparent);
}

.number-stepper:focus-within { box-shadow: var(--focus-ring); }

.number-stepper button {
  width: 48px; height: 48px;
  background: transparent;
  border: none;
  font: var(--text-title-md);
  font-family: var(--font-body);
  color: var(--color-accent-ink);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: background-color var(--duration-200);
}
.number-stepper button:hover:not(:disabled) { background: color-mix(in oklab, var(--color-accent-ink) 8%, transparent); }
.number-stepper button:focus-visible { outline: none; background: color-mix(in oklab, var(--color-accent-ink) 12%, transparent); box-shadow: inset 0 0 0 2px var(--color-accent-ink); }
.number-stepper button:disabled { opacity: 0.4; cursor: not-allowed; }

.number-stepper input {
  width: 72px; height: 48px;
  border: none;
  text-align: center;
  font: var(--text-body-lg);
  font-weight: var(--font-weight-bold);
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  color: var(--color-accent-ink);
  background: transparent;
  caret-color: var(--color-accent-ink);
  -moz-appearance: textfield;
}
.number-stepper input::-webkit-outer-spin-button,
.number-stepper input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
```

#### 3.2.5 Choice Cards (Radio cards para Tipo/Tamanho/Dificuldade)
```css
.choice-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-width: 0;
  min-height: 84px;
  padding: var(--space-3) var(--space-4);
  background: var(--color-paper-2);
  border: var(--rule-hair) solid var(--color-rule);
  border-radius: var(--radius-card);
  text-align: center;
  transition: border-color var(--duration-200), background-color var(--duration-200), box-shadow var(--duration-200);
}
.choice-card:hover { border-color: var(--color-ink-2); background: var(--color-paper-3); }
.choice-card:focus-visible { outline: none; box-shadow: var(--focus-ring); }

.choice-card.selected {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
  box-shadow: 0 0 0 2px color-mix(in oklab, var(--color-accent) 30%, transparent);
}

.choice-card.tipo { 
  flex-direction: row; 
  align-items: center; 
  text-align: left; 
  gap: var(--space-3);
  min-height: 64px;
}
.choice-card.tamanho { 
  min-height: 64px; 
  padding: var(--space-2) var(--space-3);
}
.choice-card.dificuldade { 
  min-height: 72px; 
}
```

#### 3.2.6 Stepper/Wizard — Pill indicators
```css
.stepper {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-6);
  overflow-x: auto;
  padding: var(--space-2) 0;
  -webkit-overflow-scrolling: touch;
}

.stepper-step {
  position: relative;
  flex: 1;
  min-width: 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
}

.stepper-indicator {
  width: 32px; height: 32px;
  border-radius: var(--radius-pill);
  display: flex; align-items: center; justify_content: center;
  font: var(--text-label);
  font-weight: var(--font-weight-semibold);
  background: var(--color-paper-3);
  color: var(--color-muted);
  border: var(--rule-hair) solid var(--color-rule);
  position: relative;
  z-index: 1;
  flex-shrink: 0;
}

.stepper-step:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 50%; left: 50%;
  transform: translateY(-50%);
  width: 100%; height: var(--rule-hair);
  background: var(--color-rule);
  z-index: 0;
}

.stepper-step.completed .stepper-indicator,
.stepper-step.active .stepper-indicator {
  background: var(--color-accent);
  color: var(--color-accent-ink);
  border-color: var(--color-accent);
}
.stepper-step.completed:not(:last-child)::after { background: var(--color-accent); }

.stepper-label {
  font: var(--text-caption);
  color: var(--color-muted);
  text-align: center;
  max-width: 80px;
  white_space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.stepper-step.active .stepper-label,
.stepper-step.completed .stepper-label {
  color: var(--color-accent);
  font-weight: var(--font-weight-bold);
}
```

#### 3.2.7 Bottom Sheet — Native feel
```css
.sheet-backdrop {
  position: fixed; inset: 0;
  background: oklch(18% 0.006 60 / 0.4);
  opacity: 0; visibility: hidden;
  transition: opacity var(--duration-300);
  z-index: 1200;
}
.sheet-backdrop.open { opacity: 1; visibility: visible; }

.sheet {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  background: var(--color-paper-2);
  border-radius: var(--radius-entry) var(--radius-entry) 0 0;
  box-shadow: var(--shadow-lift);
  padding: var(--space-5) var(--space-4) calc(var(--space-6) + env(safe-area-inset-bottom));
  transform: translateY(100%);
  transition: transform var(--duration-400) var(--ease-out);
  z-index: 1300;
  max-height: 85vh;
  overflow-y: auto;
}
.sheet.open { transform: translateY(0); }
.sheet::before {
  content: ''; display: block;
  width: 36px; height: 4px;
  margin: 0 auto var(--space-4);
  background: var(--color-rule);
  border-radius: var(--radius-pill);
}
```

#### 3.2.8 Toast — Non-blocking
```css
.toast-container {
  position: fixed;
  bottom: calc(88px + env(safe-area-inset-bottom)); left: 0; right: 0;
  padding: var(--space-4);
  display: flex; flex-direction: column; align-items: center; gap: var(--space-2);
  pointer-events: none;
  z-index: 1400;
}

.toast {
  transform: translateY(100px);
  min-width: 280px; max-width: 90vw;
  padding: var(--space-3) var(--space-5);
  background: var(--color-ink);
  color: var(--color-paper);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-lift);
  display: flex; align-items: center; gap: var(--space-3);
  font: var(--text-body-sm);
  opacity: 0;
  pointer-events: none;
  transition: all var(--duration-300) var(--easing-standard);
}
.toast.show { transform: translateY(0); opacity: 1; }
.toast.success { background: var(--color-green); color: var(--color-paper); }
.toast.error { background: oklch(55% 0.22 25); color: var(--color-paper); }
.toast.warning { background: var(--color-accent); color: var(--color-accent-ink); }
```

#### 3.2.9 Data Table — Ruled list / Card list mobile
```css
.data-table { width: 100%; border-collapse: collapse; font: var(--text-body-sm); }
.data-table th,
.data-table td {
  padding: var(--space-3) var(--space-4);
  text-align: left;
  border-bottom: var(--rule-hair) solid var(--color-rule);
}
.data-table th {
  font: var(--text-label);
  color: var(--color-muted);
  background: var(--color-paper-3);
  position: sticky; top: 0; z-index: 1;
}
.data-table tr:hover td { background: var(--color-paper-3); }

/* Mobile: card list */
@media (max-width: 640px) {
  .data-table thead { display: none; }
  .data-table, .data-table tbody, .data-table tr, .data-table td {
    display: block; width: 100%;
  }
  .data-table tr {
    background: var(--color-paper-2);
    border: var(--rule-hair) solid var(--color-rule);
    border-radius: var(--radius-card);
    margin-bottom: var(--space-3);
    padding: var(--space-4);
    box-shadow: var(--shadow-card);
  }
  .data-table td {
    padding: var(--space-2) 0;
    border: none;
    display: flex; justify-content: space-between; align-items: center; gap: var(--space-4);
    text-align: right;
  }
  .data-table td::before {
    display: block;
    content: attr(data-label);
    font: var(--text-label);
    color: var(--color-muted);
    text-align: left;
    flex-shrink: 0;
  }
}
```

#### 3.2.10 Filter Chips
```css
.filter-chip {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 var(--space-3);
  border-radius: var(--radius-pill);
  border: var(--rule-hair) solid var(--color-rule);
  background: var(--color-paper-2);
  color: var(--color-muted);
  font: var(--text-label);
  cursor: pointer;
  white-space: nowrap;
  transition: background-color var(--duration-200), color var(--duration-200), border-color var(--duration-200);
}
.filter-chip:hover { border-color: var(--color-accent); color: var(--color-accent); }
.filter-chip.active {
  background: var(--color-accent);
  border-color: var(--color-accent);
  color: var(--color-accent-ink);
}
.filter-chip:focus-visible { outline: none; box-shadow: var(--focus-ring); }
```

#### 3.2.11 Receipt/Preview Card (Pricing Card Featured)
```css
.receipt-card {
  border-radius: var(--radius-entry);
  background: var(--color-paper-2);
  box-shadow: var(--shadow-lift);
  border: var(--rule-hair) solid var(--color-ink);
  overflow: hidden;
}
.receipt-card header {
  border-bottom: 2px solid var(--color-accent);
  padding-bottom: var(--space-4);
  margin-bottom: var(--space-4);
}
.receipt-card .ruled > * { border-bottom: var(--rule-hair) solid var(--color-rule); }
.receipt-card .ruled-total { border-top: 2px solid var(--color-ink); }
.receipt-card .price-row { 
  font-family: var(--font-mono); 
  font-variant-numeric: tabular-nums; 
}
.receipt-card .price-base { color: var(--color-ink); font-weight: var(--font-weight-bold); }
.receipt-card .price-suggested { color: var(--color-accent); font-weight: var(--font-weight-bold); }
```

#### 3.2.12 Sunset Stripe Band (Assinatura visual)
```css
.sunset-stripe-band {
  height: 4px;
  background: linear-gradient(90deg, var(--color-accent-ink) 0%, var(--color-accent) 50%, var(--color-accent-soft) 100%);
}
```

---

### FASE 2 — Atualização do main.css e index.html

#### 3.3.1 main.css
```css
@import './tokens-furrow.css';
@import './components-furrow.css';
@import './layout.css';

/* Overrides específicos do app */
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }

body {
  margin: 0;
  background: var(--color-bg-primary);
  color: var(--color-text-primary);
  font: var(--text-body);
  -webkit-font-smoothing: antialiased;
}

button, input, select, textarea { font-family: var(--font-body); }
img, svg { max-width: 100%; }
fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
legend { padding: 0; }

/* Interactive cursors */
button:not(:disabled), a[href], select:not(:disabled), summary,
[role="button"]:not([aria-disabled="true"]), [role="radio"]:not([aria-disabled="true"]),
label[for] { cursor: pointer; }
:disabled, [aria-disabled="true"] { cursor: not-allowed; }

/* Headings — display weight, tight line-height */
h1, h2, h3, .card-title, .sheet-header h2 {
  font-weight: var(--font-weight-semibold);
  line-height: var(--line-height-tight);
  overflow-wrap: normal;
}

/* iOS input zoom prevention */
@media screen and (max-width: 768px) {
  .field-input, .field-select { font-size: 1rem; }
}

/* Scrollbar custom */
::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: var(--color-paper-2); }
::-webkit-scrollbar-thumb { background: var(--color-rule); border-radius: var(--radius-pill); }
::-webkit-scrollbar-thumb:hover { background: var(--color-muted); }

/* Print */
@media print {
  .no-print { display: none !important; }
  .notebook-card, .entry-card, .receipt-card { 
    box-shadow: none; 
    border: var(--rule-hair) solid var(--color-ink); 
    break-inside: avoid; 
    -webkit-print-color-adjust: exact; print-color-adjust: exact; 
  }
  .stepper, .sheet, .sheet-backdrop, .toast-container, .app-footer { display: none !important; }
  @page { margin: 2cm; }
}

/* High contrast */
@media (prefers-contrast: high) {
  :root { --color-rule: var(--color-ink); --focus-ring: 0 0 0 4px var(--color-ink); }
  .btn { border-width: 2px; }
  .field-input, .field-select { border-width: 2px; }
}
```

#### 3.3.2 index.html — Fonts e Meta Tags
```html
<!-- Fonts: Red Hat Display + Text + Mono -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@600&family=Red+Hat+Text:wght@400;500&family=Red+Hat+Mono:wght@400;500&display=swap" rel="stylesheet" />

<!-- PWA Manifest -->
<link rel="manifest" href="/manifest.json" />

<!-- Theme color — tangerine -->
<meta name="theme-color" content="#E37616" media="(prefers-color-scheme: light)" />
<meta name="theme-color" content="#E37616" media="(prefers-color-scheme: dark)" />
<meta name="msapplication-TileColor" content="#E37616" />

<!-- CSS -->
<link rel="stylesheet" href="styles/main.css" />
```

#### 3.3.3 manifest.json — Theme Colors
```json
{
  "theme_color": "#E37616",
  "background_color": "#F5F0EB",
  "icons": [...]
}
```

---

### FASE 3 — Scripts: Theme Switcher + Component Renderers

#### 3.4.1 scripts/app.js — Theme Switcher (Light/Dark/Auto)
```javascript
// Theme modes: 'auto' | 'light' | 'dark'
function applyColorMode(mode) {
  const html = document.documentElement;
  if (mode === 'auto') {
    html.removeAttribute('data-color-mode');
  } else {
    html.setAttribute('data-color-mode', mode);
  }
  localStorage.setItem('color-mode', mode);
}

// Init on load
const savedMode = localStorage.getItem('color-mode') || 'auto';
applyColorMode(savedMode);

// Select handler em Configurações
document.getElementById('config-modo')?.addEventListener('change', (e) => {
  applyColorMode(e.target.value);
});
```

#### 3.4.2 scripts/components.js — Novos Renderers Furrow
```javascript
// Substituir createCard por createNotebookCard / createEntryCard
// Substituir botões por moulded keys
// Substituir inputs por field-input
// Substituir stepper por number-stepper moulded
// Substituir choice cards por choice-card (tipo/tamanho/dificuldade)
// Substituir preview card por receipt-card
// Manter: toast, sheet, stepper (já compatíveis), data-table (já compatível), filter-chip (compatível)
```

---

### FASE 4 — Telas: Migração HTML por Tela

#### 4.1 Tela Início (screen-inicio)
**Mudanças:**
- Hero: `pricing-card-featured` → `receipt-card` (ou `notebook-card` simples)
- Título: `text-title-lg font-display` + brand color → `text-display` (ink)
- Botão "Nova Peça": `btn-primary` (já moulded) — manter, ajustar padding
- Última peça: `card card-elevated` → `entry-card` (com border tangerina se "aberta")
- Ações rápidas: `btn btn-primary/secondary` → `choice-card` interativo (maior, touch-friendly)
- Resumo rápido: `card card-elevated` com `card-elevated` internos → **Remover nested boxes**. Usar `notebook-card` com grid 2×2 de `ruled` rows (sem cards internos)
- Empty state: `card card-elevated` → `notebook-card` centralizado

**Anti-slop fixes:**
- ❌ Nested cards (card dentro de card-elevated) → ✅ Single notebook-card com ruled rows
- ❌ Bento grid 2×2 de cards → ✅ Ruled list ou grid simples sem elevation
- ❌ Uniform spacing → ✅ Rhythm: hero (space-8), actions (space-6), summary (space-4)

#### 4.2 Tela Precificar — Etapa 1 (screen-1)
**Mudanças:**
- Stepper: já compatível (pill indicators)
- Tipo de Roupa: `choice-card` (grid 1-col mobile, 3-col ≥430px) — **maior, touch-target 56px**
- Tamanho: `choice-card.tamanho` (grid 5-col, min-height 64px)
- Quantidade: `number-stepper` moulded (já 48px)
- Helper text: reescrever em voice plain ("Ração = simples, brancas | Festa = detalhadas | Santo = refinadas")
- Botão "Próximo": `btn-primary btn-full` (moulded, 48px)

**UX one-handed:**
- Choice cards full-width em mobile (1 col), tap target ≥56px
- Stepper buttons 48×48px, input 72px central
- Bottom CTA fixo (safe-area)

#### 4.3 Tela Precificar — Etapa 2 (screen-2)
**Mudanças:**
- Tabela materiais: `data-table` → **Mobile: card list (já implementado), Desktop: ruled table**
- Linhas: cada row = `ruled` item com campos inline
- "Adicionar material": `btn-secondary btn-wrap` → `btn-secondary btn-full` (moulded)
- Custo materiais automático: `text-title-md` mono, tabular-nums, ink color

**Anti-slop:**
- ❌ Table header fixo + scroll horizontal → ✅ Mobile card list nativo (já existe)
- ❌ 10 linhas fixas → ✅ Adição progressiva, "Adicionar outro material" no final

#### 4.4 Tela Precificar — Etapa 3 (screen-3)
**Mudanças:**
- Inputs horas/hora: `field-input` (52px, label inside)
- Dificuldade: `choice-card.dificuldade` (3 cards: Fácil 30%, Médio 40%, Alto 50%)
- Margem extra: `field-input.num` (mono, tabular)
- Preview/Recibo: `receipt-card` **sempre visível**, atualiza tempo real
  - Header: "RECIBO DE PRECIFICAÇÃO" em display, tangerine rule
  - Grid 2×2: Materiais, Horas, Fator, Mão de obra (mono figures)
  - Subtotal: ruled box, 2px ink rule acima
  - Lucro / Preço Base / Total: 3 cols, mono figures, Base=ink bold, Sugerido=tangerine bold
- Botões: "Salvar" (primary), "Nova Peça" (secondary) — ambos full-width, moulded

**UX fewer clicks:**
- Valores sugeridos (horas, dificuldade) vêm da padronização mas **editáveis inline**
- Preview **sempre visível** (não colapsa), scroll se needed
- "Salvar" faz auto-save no IndexedDB + toast success + navega para Histórico

#### 4.5 Tela Cadastros (screen-cadastrar)
**Mudanças:**
- 5 sections → **Bottom sheets** (não cards na tela principal)
- Tela principal: `notebook-card` com 5 `ruled` rows, cada row = navegação para sheet
- Sheets: Compras, Insumos, Tipos, Tamanhos, Padrões
- Cada sheet: `sheet` component com `notebook-card` content, `ruled` lists/forms

**Anti-slop:**
- ❌ 5 cards interativos na tela → ✅ Ruled list navegação (menos visual noise)
- ❌ Cards elevados com hover → ✅ Flat ruled rows, tap → sheet

#### 4.6 Tela Histórico (screen-historico)
**Mudanças:**
- Header: `card card-elevated` → `notebook-card` com header ruled
- Filtros: `filter-chip` (já compatíveis)
- Tabela: `data-table` (já compatível — mobile card list, desktop ruled)
- Empty state: `notebook-card` centralizado
- Row actions: editar/duplicar/excluir → icons inline na row (mobile: sheet actions)

#### 4.7 Tela Configurações (screen-config)
**Mudanças:**
- Sections: `card card-elevated` → `notebook-card` com `ruled` rows
- Selects: `field-select` (52px, label inside)
- Inputs: `field-input` (52px)
- Regras de lucro: `data-table` ruled (editable inline via click → field-input)
- Tema visual: **Novo select** — "Furrow Light", "Furrow Dark", "Furrow Auto" (substituir Axé/Raízes Vivas)
- Modo de cor: select existente (auto/light/dark) — mantém
- Botão "Restaurar Padrões": `btn-ghost` → `btn-secondary` (moulded)

---

### FASE 5 — Motion & Polish (Hallmark Gates)

#### 5.1 Motion — One Moment Per Screen
| Tela | Motion | Reduced Motion |
|------|--------|----------------|
| Início | Hero fade-in (250ms), actions stagger (50ms each) | Sem animação |
| Precificar 1→2→3 | Slide horizontal (300ms, ease-out) | Instant |
| Sheet open | Slide up (350ms, ease-out) | Instant |
| Toast | Slide up (300ms) | Instant |
| Choice card select | Scale 0.98→1.0 + border flash (150ms) | Border flash only |
| Receipt card update | Number count-up (200ms) | Instant |

#### 5.2 Sloplint Checklist (antislop-ui)
- [ ] Paleta derivada de tokens Furrow (OKLCH), não default gradient
- [ ] Acento tangerina **apenas** em: primary buttons, focus rings, selected pins, holding edge
- [ ] Zero emoji decorativo em headings/bullets/buttons
- [ ] Seções variam composição (rhythm): hero → ruled list → sheet → ruled table → receipt card
- [ ] Zero nested boxes (card em card)
- [ ] Zero eyebrow badge acima de H1
- [ ] Todos nav items e controles têm destino/comportamento real
- [ ] Motion segue MOTION dial (1 momento por tela), sem loops infinitos
- [ ] Glass/glow/shadow/radius nos dose caps (apenas 2 sombras, 3 raios)
- [ ] Dots/status lights marcam estado real (sem glow/pulse decorativo)
- [ ] App screens: layout em torno da decisão do usuário (precificar = wizard linear)
- [ ] Nav shell: agrupado, current marker sobrevive icon-only/mobile, collapse funcional
- [ ] Números reais ou placeholders honestos ("R$ 0,00" não "R$ 213,44" fake)
- [ ] Empty/loading/error states nomeiam causa e próxima ação
- [ ] Breakpoints, temas, estados, keyboard-only testados
- [ ] Media sized, hero image fetchpriority high, no render-blocking 3rd party

#### 5.3 Hallmark Gates (gates.md §5 J/R/J)
- **J1** (Hero): Headline ≤7 palavras, 1 sentence ≤12 palavras, 1-2 actions, visible at 1280×800
- **J2** (Type): Display serif (Red Hat Display 600), body sans (Red Hat Text), labels never mono
- **J3** (Surfaces): Notebook cards + white sheets, ink rules, tangerine edge
- **J4** (Controls): Moulded keys 6px, 48px, primary tangerine+ink, secondary white+rule
- **J5** (Motion): Once in view, transforms+opacity, paused off-screen
- **R1** (Rhythm): Sections vary, not template
- **R2** (Signature): Price display huge (display size) because it's the offer
- **R3** (Material): Real data from IndexedDB, no invented metrics

---

### FASE 6 — Testes e Validação

#### 6.1 Testes Automatizados
```bash
# Unitários (pricing, domain, historico)
cd precificador-pwa && npm test

# E2E (Puppeteer + Edge/Chrome)
npm run test:e2e

# Sloplint render (Hallmark)
node scripts/sloplint.mjs index.html --render --genre modern-minimal
```

#### 6.2 Checklist Manual por Tela
| Tela | Light Mode | Dark Mode | Reduced Motion | One-Handed | Keyboard Only |
|------|------------|-----------|----------------|------------|---------------|
| Início | ☐ | ☐ | ☐ | ☐ | ☐ |
| Precificar 1 | ☐ | ☐ | ☐ | ☐ | ☐ |
| Precificar 2 | ☐ | ☐ | ☐ | ☐ | ☐ |
| Precificar 3 | ☐ | ☐ | ☐ | ☐ | ☐ |
| Cadastros | ☐ | ☐ | ☐ | ☐ | ☐ |
| Histórico | ☐ | ☐ | ☐ | ☐ | ☐ |
| Configurações | ☐ | ☐ | ☐ | ☐ | ☐ |

#### 6.3 Validação com Usuária (Danielle)
- [ ] Sessão guiada 30min: precificar 3 peças (Ração P, Festa M, Santo G)
- [ ] Cadastrar 2 compras (tecido + linha)
- [ ] Ver histórico, filtrar, exportar CSV
- [ ] Alternar tema light/dark/auto
- [ ] Coletar feedback: "O que travou?", "O que foi rápido?", "O que não entendeu?"

---

## 4. Lista TODO Sequencial (Pronto para Execução)

### Fase 0: Tokens Furrow
- [ ] 0.1 Criar `styles/tokens-furrow.css` com paleta OKLCH, tipografia Red Hat, raios/sombras/spacing, dark mode, reduced motion
- [ ] 0.2 Validar contraste WCAG AA (light: ink/paper 4.5:1, accent/ink 4.5:1; dark: paper/ink 4.5:1, accent/paper 3:1)

### Fase 1: Componentes Furrow
- [ ] 1.1 Criar `styles/components-furrow.css` com: btn (moulded keys), notebook-card, entry-card, receipt-card, field (input/select), number-stepper, choice-card, stepper, sheet, toast, data-table, filter-chip, sunset-stripe-band
- [ ] 1.2 Remover glassmorphism, card-elevated/outlined/filled, btn-flat variants antigas

### Fase 2: Main CSS + Index HTML
- [ ] 2.1 Atualizar `styles/main.css`: @import tokens-furrow + components-furrow + layout; remover imports antigos
- [ ] 2.2 Atualizar `index.html`: fonts Red Hat, meta theme-color tangerine, remover Lora/Inter
- [ ] 2.3 Atualizar `manifest.json`: theme_color #E37616, background_color #F5F0EB

### Fase 3: Scripts
- [ ] 3.1 Atualizar `scripts/app.js`: theme switcher (auto/light/dark) com data-color-mode + localStorage
- [ ] 3.2 Atualizar `scripts/components.js`: renderers para novos componentes (notebook-card, entry-card, receipt-card, moulded buttons, fields, choice-cards)

### Fase 4: Telas — HTML Migration
- [ ] 4.1 Tela Início: hero → receipt-card, ações rápidas → choice-cards interativos, resumo → notebook-card ruled grid, remover nested cards
- [ ] 4.2 Precificar Etapa 1: choice-cards tipo/tamanho full-width mobile, number-stepper moulded, helper text plain voice
- [ ] 4.3 Precificar Etapa 2: data-table mobile card list (já ok), desktop ruled, adicionar material → btn-secondary full
- [ ] 4.4 Precificar Etapa 3: field-inputs horas/hora, choice-cards dificuldade, receipt-card preview sempre visível, botões moulded full-width
- [ ] 4.5 Cadastros: tela principal → notebook-card ruled list (5 rows), cada row abre sheet correspondente
- [ ] 4.6 Histórico: header → notebook-card, filtros chips, tabela ruled, empty state notebook-card
- [ ] 4.7 Configurações: sections → notebook-card ruled rows, selects/inputs field components, tema select → Furrow Light/Dark/Auto

### Fase 5: Motion & Polish
- [ ] 5.1 Implementar motion "one moment per tela" (slide horizontal wizard, slide up sheet, fade hero)
- [ ] 5.2 Respeitar prefers-reduced-motion (desabilitar todas transições/animações)
- [ ] 5.3 Adicionar sunset-stripe-band no app-footer (assinatura visual)

### Fase 6: Testes & Validação
- [ ] 6.1 `npm test` — unitários verdes
- [ ] 6.2 `npm run test:e2e` — E2E verde
- [ ] 6.3 `node scripts/sloplint.mjs index.html --render --genre modern-minimal` — zero FAIL
- [ ] 6.4 Checklist manual light/dark/reduced-motion/one-handed/keyboard por tela
- [ ] 6.5 Sessão com Danielle + feedback incorporation

---

## 5. Critérios de Aceite (Definition of Done)

1. **Visual Parity:** Todas as 6 telas renderizam com tokens Furrow (light + dark), zero resquícios de Mistral/Raízes Vivas
2. **Component Consistency:** Botões, inputs, selects, steppers, cards, tables, chips, sheets, toasts — todos usam componentes Furrow
3. **Theme Switcher:** Funciona em 3 modos (auto/light/dark), persiste no localStorage, aplica instantaneamente
4. **Anti-Slop Clean:** `sloplint --render` retorna zero FAIL, zero WARN não justificados
5. **Hallmark Gates:** J1-J5 + R1-R3 confirmados em fresh context review
6. **Accessibility:** WCAG AA contraste, focus-visible em todos interativos, touch targets ≥48px, reduced motion respeitado, keyboard navigation lógica
7. **Mobile-First App Feel:** One-handed reach (bottom sheet nav, CTAs fixos bottom), fewer clicks (valores sugeridos pré-preenchidos, preview sempre visível, auto-save)
8. **Performance:** Hero image fetchpriority high, media sized, no render-blocking scripts, LCP < 2.5s em 3G
9. **User Validation:** Danielle completa fluxo completo (cadastrar compra → precificar 3 peças → ver histórico → exportar CSV) sem ajuda em < 10 min total

---

## 6. Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Contraste OKLCH não atinge AA em dark mode | Média | Alto | Testar com ferramentas (axe, Lighthouse) durante Fase 0; ajustar `--color-green` e `--color-accent` no dark se needed |
| Red Hat fonts não carregam offline (PWA) | Baixa | Médio | Preload fonts no HTML; fallback `ui-sans-serif` / `system-ui` / `ui-monospace` já definidos |
| Sloplint FAILs em componentes legados não migrados | Alta | Médio | Migrar tela por tela (Fase 4), rodar sloplint após cada tela |
| Theme switcher quebra SSR/pre-render (não aplicável) | — | — | PWA é client-only, sem SSR |
| Danielle não se adapta ao novo visual | Baixa | Alto | Manter language/flow iguais; apenas visual muda. Sessão guiada Fase 6. |

---

## 7. Referências

- **Hallmark Furrow Theme:** `.config/opencode/skills/hallmark/references/themes/furrow.md`
- **Hallmark Gates:** `.config/opencode/skills/hallmark/references/gates.md` §1-6
- **Antislop UI:** `.config/opencode/skills/antislop-ui/SKILL.md` + `references/CORE-WEB-VITALS.md` + `references/WEB-BASELINE.md`
- **Design System Atual:** `docs/DESIGN_SYSTEM.md`
- **Plano de Melhoria:** `docs/PLANO_DE_MELHORIA.md`
- **Regras de Precificação:** `docs/Regras de precificação.md`
- **Contexto Geral:** `docs/Contexto geral.md`

---

*Documento vivo — atualizar conforme decisões e aprendizados durante implementação.*