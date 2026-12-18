# Design System — Precificador da Danielle (Projeto "Axé")

> **Versão:** 1.0  
> **Data:** 2026-12-16  
> **Status:** Em revisão  
> **Contexto:** Migração de planilha Excel para PWA mobile-first, 100% gratuito, offline-first

---

## 1. Brief de Design

| Atributo | Definição |
|----------|-----------|
| **Público** | Danielle, costureira autônoma, casa de axé, **não-tech**, usa celular Android |
| **Produto** | Precifica roupas de **ração** (simples, brancas), **festa** (detalhadas), **santo** (refinadas, p/ médium) |
| **Contexto de uso** | Celular, uma mão, possivelmente offline, luz variável, pressa |
| **Identidade cultural** | Afro-brasileira, axé, tecidos vibrantes, ancestralidade, acolhimento |
| **Emoção alvo** | Confiança ("sei meu valor"), leveza ("não é planilha"), orgulho ("meu trabalho vale") |

---

## 2. Tokens de Design (CSS Custom Properties)

### 2.1 Cores — Semânticas + Escalas (padrão Polaris/Material 3)

```css
:root {
  /* --- Base neutras --- */
  --color-bg-primary: #FAF6F0;           /* creme-papel: fundo principal */
  --color-bg-secondary: #F0E8DD;         /* card/container */
  --color-bg-tertiary: #E8DFD4;          /* hover/pressed states */
  --color-bg-inverse: #1A1612;           /* fundo escuro (cards de prévia) */

  --color-text-primary: #1A1612;         /* texto principal */
  --color-text-secondary: #5C4E3D;       /* labels, helper text */
  --color-text-tertiary: #9D8A74;        /* placeholder, disabled */
  --color-text-inverse: #FAF6F0;         /* texto sobre fundo escuro */
  --color-text-link: #C45A2A;            /* links */

  /* --- Brand / Primária (Terracota) --- */
  --color-brand-50: #FDF3F0;
  --color-brand-100: #F9E0DB;
  --color-brand-200: #F0B8A8;
  --color-brand-300: #E48C75;
  --color-brand-400: #D66648;
  --color-brand-500: #C45A2A;            /* PRIMARY — botões, CTAs, destaques */
  --color-brand-600: #A84A22;            /* hover */
  --color-brand-700: #8C3D1E;            /* pressed/active */
  --color-brand-800: #6F3018;
  --color-brand-900: #552411;

  /* --- Success (Verde-folha) --- */
  --color-success-50: #EBF5ED;
  --color-success-100: #D1E8D8;
  --color-success-500: #2A6B4F;          /* PRIMARY SUCCESS */
  --color-success-600: #1F543D;
  --color-success-700: #184230;

  /* --- Warning / Acento (Ocre-dourado) --- */
  --color-warning-50: #FDF8EB;
  --color-warning-100: #FAEDD1;
  --color-warning-500: #D4A537;          /* PRIMARY WARNING */
  --color-warning-600: #B8902E;
  --color-warning-700: #9A7626;

  /* --- Error (Vermelho-terroso) --- */
  --color-error-50: #FDF0EF;
  --color-error-100: #F9D9D6;
  --color-error-500: #B83B3B;            /* PRIMARY ERROR */
  --color-error-600: #9B2F2F;
  --color-error-700: #7D2626;

  /* --- Info (Azul-índigo) --- */
  --color-info-50: #EEF0F7;
  --color-info-100: #D5DCEF;
  --color-info-500: #3B4A7A;             /* PRIMARY INFO */
  --color-info-600: #303D66;
  --color-info-700: #263052;

  /* --- Bordas --- */
  --color-border-subtle: #E8DFD4;
  --color-border-default: #DCCFC0;
  --color-border-strong: #C4B5A0;
  --color-border-focus: #C45A2A;         /* ring de foco */
}
```

### 2.2 Tipografia — Display Cultural + System UI

```css
:root {
  /* Font families */
  --font-family-display: 'Merriweather', 'Lora', Georgia, serif;     /* Títulos: serif humanista, acolhedora, ancestral */
  --font-family-base: 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;  /* UI: legível, nativa */
  --font-family-mono: 'Cascadia Code', 'Segoe UI Mono', 'Consolas', monospace;

  /* Type scale (rem-based, mobile-first) */
  --font-size-100: 0.75rem;    /* 12px — caption, overline */
  --font-size-200: 0.8125rem;  /* 13px — small label */
  --font-size-300: 0.875rem;   /* 14px — body-sm, input label */
  --font-size-400: 1rem;       /* 16px — body, input text — BASE */
  --font-size-500: 1.125rem;   /* 18px — body-lg, button text */
  --font-size-600: 1.25rem;    /* 20px — subtitle */
  --font-size-700: 1.5rem;     /* 24px — title-md */
  --font-size-800: 1.875rem;   /* 30px — title-lg */
  --font-size-900: 2.25rem;    /* 36px — display */

  /* Font weights */
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  /* Line heights */
  --line-height-tight: 1.2;      /* headlines */
  --line-height-snug: 1.375;     /* titles */
  --font-line-height-base: 1.5;  /* body */
  --line-height-relaxed: 1.625;  /* comfortable reading */

  /* Letter spacing */
  --letter-spacing-tight: -0.02em;
  --letter-spacing-normal: 0;
  --letter-spacing-wide: 0.02em;

  /* Text styles (compostos) — Display usa serif, UI usa sans */
  --text-display: var(--font-size-900) / var(--line-height-tight) var(--font-weight-bold) var(--font-family-display);
  --text-title-lg: var(--font-size-800) / var(--line-height-snug) var(--font-weight-semibold) var(--font-family-display);
  --text-title-md: var(--font-size-700) / var(--line-height-snug) var(--font-weight-semibold) var(--font-family-display);
  --text-title-sm: var(--font-size-600) / var(--line-height-snug) var(--font-weight-medium) var(--font-family-display);
  --text-body-lg: var(--font-size-500) / var(--font-line-height-base) var(--font-family-base);
  --text-body: var(--font-size-400) / var(--font-line-height-base) var(--font-family-base);
  --text-body-sm: var(--font-size-300) / var(--font-line-height-base) var(--font-family-base);
  --text-label: var(--font-size-300) / var(--line-height-snug) var(--font-weight-medium) var(--font-family-base);
  --text-caption: var(--font-size-200) / var(--line-height-snug) var(--font-family-base);
  --text-overline: var(--font-size-100) / var(--line-height-snug) var(--font-weight-semibold) var(--letter-spacing-wide) var(--font-family-base);
}
```

> **Nota:** Títulos usam `--font-family-display` (serif humanista) para identidade cultural afro-brasileira; corpo e UI usam `--font-family-base` (system sans) para legibilidade máxima em telas pequenas.

### 2.3 Espaçamento — Base 4px (8pt grid), mobile-first

```css
:root {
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
  --space-16: 4rem;     /* 64px */

  /* Semantic spacing aliases */
  --space-inset-xs: var(--space-2);
  --space-inset-sm: var(--space-3);
  --space-inset-md: var(--space-4);
  --space-inset-lg: var(--space-5);
  --space-inset-xl: var(--space-6);
  --space-stack-xs: var(--space-1);
  --space-stack-sm: var(--space-2);
  --space-stack-md: var(--space-3);
  --space-stack-lg: var(--space-4);
  --space-stack-xl: var(--space-6);
  --space-inline-xs: var(--space-1);
  --space-inline-sm: var(--space-2);
  --space-inline-md: var(--space-3);
  --space-inline-lg: var(--space-4);
}
```

### 2.4 Raio de Borda

```css
:root {
  --radius-none: 0;
  --radius-xs: 4px;       /* badges, tags */
  --radius-sm: 8px;       /* inputs, buttons, selects */
  --radius-md: 12px;      /* cards, modals, sheets */
  --radius-lg: 16px;      /* hero cards, bottom sheets */
  --radius-xl: 24px;      /* FAB, prominent */
  --radius-full: 999px;   /* pills, avatar, chips */
}
```

### 2.5 Sombras — Elevação (Material 3 style) + RGB Variables

```css
:root {
  /* RGB variables for dynamic shadows/focus */
  --color-text-primary-rgb: 26, 22, 18;
  --color-brand-500-rgb: 196, 90, 42;
  --color-brand-300-rgb: 228, 140, 117;
  --color-success-500-rgb: 42, 107, 79;
  --color-error-500-rgb: 184, 59, 59;
  --color-warning-500-rgb: 212, 165, 55;
  --color-info-500-rgb: 59, 74, 122;

  --shadow-0: none;
  --shadow-1: 0 1px 2px rgba(var(--color-text-primary-rgb), 0.06), 0 1px 1px rgba(var(--color-text-primary-rgb), 0.04);
  --shadow-2: 0 2px 4px rgba(var(--color-text-primary-rgb), 0.07), 0 1px 2px rgba(var(--color-text-primary-rgb), 0.05);
  --shadow-3: 0 4px 8px rgba(var(--color-text-primary-rgb), 0.08), 0 2px 4px rgba(var(--color-text-primary-rgb), 0.06);
  --shadow-4: 0 8px 16px rgba(var(--color-text-primary-rgb), 0.10), 0 4px 8px rgba(var(--color-text-primary-rgb), 0.07);
  --shadow-5: 0 16px 32px rgba(var(--color-text-primary-rgb), 0.12), 0 8px 16px rgba(var(--color-text-primary-rgb), 0.08);

  /* Focus ring — visível sobre creme-papel (WCAG 2.4.7) */
  --focus-ring: 0 0 0 3px rgba(var(--color-brand-300-rgb), 0.5);
  --focus-ring-inset: inset 0 0 0 2px var(--color-brand-500);
}
```

### 2.6 Transições

```css
:root {
  --duration-100: 50ms;    /* instant feedback */
  --duration-200: 150ms;   /* hover, tap */
  --duration-300: 250ms;   /* slide, fade — DEFAULT */
  --duration-400: 350ms;   /* modal, sheet */
  --duration-500: 500ms;   /* complex orchestrated */

  --easing-standard: cubic-bezier(0.2, 0, 0.38, 0.9);    /* Material standard */
  --easing-emphasized: cubic-bezier(0.05, 0.7, 0.1, 1);  /* slide enter */
  --easing-decelerated: cubic-bezier(0.3, 0, 0, 1);      /* slide exit */
}
```

### 2.7 Z-Index

```css
:root {
  --z-base: 0;
  --z-dropdown: 1000;
  --z-sticky: 1100;
  --z-modal-backdrop: 1200;
  --z-modal: 1300;
  --z-toast: 1400;
  --z-tooltip: 1500;
}
```

### 2.8 Toque / Acessibilidade

```css
:root {
  --touch-target-min: 44px;      /* WCAG AA mínimo */
  --touch-target-comfort: 48px;  /* recomendado */
  --touch-target-large: 56px;    /* FAB, primary actions */
}
```

### 2.9 Breakpoints (mobile-first)

```css
:root {
  --bp-sm: 320px;    /* small phones */
  --bp-md: 375px;    /* standard phones (iPhone SE+) */
  --bp-lg: 430px;    /* large phones */
  --bp-xl: 768px;    /* tablets */
  --bp-2xl: 1024px;  /* desktop */
}
```

### 2.10 Dark Mode — Tokens Mínimos (prefers-color-scheme)

```css
@media (prefers-color-scheme: dark) {
  :root {
    /* Base neutras invertidas */
    --color-bg-primary: #1A1612;
    --color-bg-secondary: #241E18;
    --color-bg-tertiary: #2E261F;
    --color-bg-inverse: #FAF6F0;

    --color-text-primary: #FAF6F0;
    --color-text-secondary: #C4B5A0;
    --color-text-tertiary: #9D8A74;
    --color-text-inverse: #1A1612;
    --color-text-link: #E48C75;            /* brand-300 mais legível no escuro */

    /* Brand/success/warning/error/info MANTÊM — são identidade cultural */
    /* Apenas ajustam backgrounds de containers */

    /* Bordas mais sutis no escuro */
    --color-border-subtle: #3D332A;
    --color-border-default: #4D4035;
    --color-border-strong: #6B5A48;
    --color-border-focus: var(--color-brand-300);

    /* Sombras mais profundas no dark mode */
    --shadow-1: 0 1px 2px rgba(0,0,0,0.3), 0 1px 1px rgba(0,0,0,0.2);
    --shadow-2: 0 2px 4px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3);
    --shadow-3: 0 4px 8px rgba(0,0,0,0.5), 0 2px 4px rgba(0,0,0,0.4);
    --shadow-4: 0 8px 16px rgba(0,0,0,0.6), 0 4px 8px rgba(0,0,0,0.5);
    --shadow-5: 0 16px 32px rgba(0,0,0,0.7), 0 8px 16px rgba(0,0,0,0.6);

    /* Focus ring no dark */
    --focus-ring: 0 0 0 3px rgba(var(--color-brand-300-rgb), 0.6);
  }
}
```

### 2.11 Reduced Motion — Respeito à Acessibilidade

```css
@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-100: 0ms;
    --duration-200: 0ms;
    --duration-300: 0ms;
    --duration-400: 0ms;
    --duration-500: 0ms;
  }
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### 2.12 Glassmorphism — Efeito Frosted Glass (Mobile-First)

```css
:root {
  /* Glass blur scales (mobile-first, progressive enhancement) */
  --glass-blur-sm: 8px;     /* mobile default */
  --glass-blur-md: 16px;    /* tablet default */
  --glass-blur-lg: 24px;    /* desktop default */
  
  /* Glass saturation - enhances color vibrancy behind glass */
  --glass-saturate: 180%;
  
  /* Glass background - semi-transparent for frosted effect */
  --glass-bg-light: rgb(250 246 240 / 20%);   /* creme-papel #FAF6F0 / 20% */
  --glass-bg-dark: rgb(26 22 18 / 20%);       /* #1A1612 / 20% */
  --glass-bg-hover-light: rgb(250 246 240 / 30%);
  --glass-bg-hover-dark: rgb(26 22 18 / 30%);
  
  /* Glass border - subtle definition */
  --glass-border-light: rgba(196, 90, 42, 0.3);   /* brand-500 / 30% */
  --glass-border-dark: rgba(196, 90, 42, 0.35);   /* brand-500 / 35% */
  --glass-border-hover-light: rgba(196, 90, 42, 0.4);
  --glass-border-hover-dark: rgba(196, 90, 42, 0.45);
  
  /* Glass shadow - layered depth */
  --glass-shadow-sm: 0 4px 16px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.05);
  --glass-shadow-md: 0 8px 32px rgba(0, 0, 0, 0.10), 0 4px 8px rgba(0, 0, 0, 0.07);
  --glass-shadow-lg: 0 16px 48px rgba(0, 0, 0, 0.12), 0 8px 16px rgba(0, 0, 0, 0.08);
  --glass-shadow-inner: inset 0 1px 0 rgba(255, 255, 255, 0.4);
  --glass-shadow-inner-dark: inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

/* Light mode glass (default) */
@media (prefers-color-scheme: light) {
  :root {
    --glass-bg: var(--glass-bg-light);
    --glass-bg-hover: var(--glass-bg-hover-light);
    --glass-border: var(--glass-border-light);
    --glass-border-hover: var(--glass-border-hover-light);
    --glass-shadow: var(--glass-shadow-md);
    --glass-shadow-inner: var(--glass-shadow-inner);
  }
}

/* Dark mode glass */
@media (prefers-color-scheme: dark) {
  :root {
    --glass-bg: var(--glass-bg-dark);
    --glass-bg-hover: var(--glass-bg-hover-dark);
    --glass-border: var(--glass-border-dark);
    --glass-border-hover: var(--glass-border-hover-dark);
    --glass-shadow: var(--glass-shadow-md);
    --glass-shadow-inner: var(--glass-shadow-inner-dark);
  }
}

/* Glass base component */
.glass-card {
  background: var(--glass-bg);
  -webkit-backdrop-filter: blur(var(--glass-blur-md)) saturate(var(--glass-saturate));
  backdrop-filter: blur(var(--glass-blur-md)) saturate(var(--glass-saturate));
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  box-shadow: var(--glass-shadow), var(--glass-shadow-inner);
  transition: 
    background var(--duration-300) var(--easing-standard),
    border-color var(--duration-300) var(--easing-standard),
    box-shadow var(--duration-300) var(--easing-standard),
    backdrop-filter var(--duration-300) var(--easing-standard);
}

.glass-card:hover {
  background: var(--glass-bg-hover);
  border-color: var(--glass-border-hover);
  box-shadow: var(--glass-shadow-lg), var(--glass-shadow-inner);
}

.glass-card:active {
  transform: scale(0.98);
}

/* Glass variants */
.glass-card-sm {
  backdrop-filter: blur(var(--glass-blur-sm)) saturate(var(--glass-saturate));
}

.glass-card-lg {
  backdrop-filter: blur(var(--glass-blur-lg)) saturate(var(--glass-saturate));
}

/* Reduced motion fallback */
@media (prefers-reduced-motion: reduce) {
  .glass-card {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    transition: background var(--duration-300) var(--easing-standard),
                border-color var(--duration-300) var(--easing-standard);
  }
}

/* High contrast fallback */
@media (prefers-contrast: high) {
  .glass-card {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    background: var(--color-bg-primary);
    border: 2px solid var(--color-text-primary);
  }
}

/* Fallback for unsupported backdrop-filter */
@supports not (backdrop-filter: blur(1px)) and not (-webkit-backdrop-filter: blur(1px)) {
  .glass-card {
    background: var(--color-bg-primary);
    border: 1px solid var(--color-border-default);
    box-shadow: var(--shadow-2);
  }
}

/* iOS Safari prefix support */
@supports (-webkit-backdrop-filter: blur(1px)) {
  .glass-card {
    -webkit-backdrop-filter: blur(var(--glass-blur-md)) saturate(var(--glass-saturate));
  }
}
```

---

## 3. Componentes — Especs

### 3.1 Button — Variantes & Tamanhos

| Variante | Uso | Cores | Estados |
|----------|-----|-------|---------|
| **Primary** | Ação principal (Próximo, Salvar) | bg: brand-500, text: inverse | hover: brand-600, active: brand-700, focus: ring |
| **Secondary** | Ação secundária (Voltar, Cancelar) | bg: transparent, text: brand-500, border: brand-500 | hover: brand-50, active: brand-100 |
| **Ghost** | Ação terciária (Links, "Nova peça") | bg: transparent, text: brand-500 | hover: brand-50 |
| **Destructive** | Excluir, Limpar | bg: error-500, text: inverse | hover: error-600 |
| **Success** | Confirmar pagamento, Finalizar | bg: success-500, text: inverse | hover: success-600 |

| Tamanho | Height | Padding (x) | Font | Uso |
|---------|--------|-------------|------|-----|
| **Small** | 36px | 12px | body-sm (14px) | Dense UIs, inline actions |
| **Medium** | 44px | 16px | body (16px) | **Default mobile** |
| **Large** | 52px | 24px | body-lg (18px) | Hero CTAs, full-width mobile |
| **Full-width** | 52px | 100% | body-lg | Bottom CTAs, wizard steps |

**Anatomia:**
```
┌─────────────────────────────────────┐
│  [Icon?]  Label  [Badge?]  [Chevron]│  ← gap: 8px (sm), 12px (md/lg)
│  ↑12px      ↑8px       ↑8px          │
└─────────────────────────────────────┘
  border-radius: 8px (sm/md) / 12px (lg)
  font-weight: 600 (semibold)
```

---

### 3.2 Select / Dropdown — Mobile-First

**Padrão:** Native `<select>` estilizado + fallback custom para multi-select

```css
.select-field {
  width: 100%;
  min-height: 44px;           /* touch target */
  padding: 12px 16px;
  padding-right: 44px;        /* espaço para chevron */
  font: var(--text-body);
  color: var(--color-text-primary);
  background: var(--color-bg-primary);
  border: 2px solid var(--color-border-default);
  border-radius: var(--radius-sm);
  appearance: none;
  background-image: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%235C4E3D' stroke-width='2'><path d='m6 9 6 6 6-6'/></svg>");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 20px;
}

.select-field:hover { border-color: var(--color-border-strong); }
.select-field:focus {
  outline: none;
  border-color: var(--color-brand-500);
  box-shadow: var(--focus-ring);
}
.select-field:invalid { border-color: var(--color-error-500); }
.select-field:disabled { opacity: 0.5; cursor: not-allowed; }

/* Label flutuante */
.field-wrapper { position: relative; display: flex; flex-direction: column; gap: 6px; }
.field-label {
  font: var(--text-label);
  color: var(--color-text-secondary);
}
.field-wrapper:has(.select-field:focus) .field-label,
.field-wrapper:has(.select-field:not([value=""])) .field-label {
  color: var(--color-brand-500);
}
```

**Mobile UX:** Em telas < 480px, select nativo abre picker do SO (ideal). Em tablets, custom dropdown com sheet bottom.

---

### 3.3 Input (Text/Number) — Com Label Flutuante

```css
.input-field {
  width: 100%;
  min-height: 44px;
  padding: 14px 16px 8px;     /* espaço extra topo para label flutuante */
  font: var(--text-body);
  color: var(--color-text-primary);
  background: var(--color-bg-primary);
  border: 2px solid var(--color-border-default);
  border-radius: var(--radius-sm);
  transition: border-color var(--duration-200), box-shadow var(--duration-200);
}

.input-field::placeholder { color: transparent; }

.input-field:hover { border-color: var(--color-border-strong); }
.input-field:focus {
  outline: none;
  border-color: var(--color-brand-500);
  box-shadow: var(--focus-ring);
}
.input-field:invalid:not(:placeholder-shown) { border-color: var(--color-error-500); }
.input-field:disabled { background: var(--color-bg-tertiary); opacity: 0.6; }

/* Label flutuante */
.field-wrapper { position: relative; }
.field-label {
  position: absolute;
  left: 16px; top: 50%;
  transform: translateY(-50%);
  font: var(--text-body);
  color: var(--color-text-tertiary);
  pointer-events: none;
  transition: all var(--duration-200) var(--easing-standard);
  background: var(--color-bg-primary);
  padding: 0 4px;
}

.input-field:focus + .field-label,
.input-field:not(:placeholder-shown) + .field-label {
  top: 0; transform: translateY(-50%) scale(0.85);
  font: var(--text-caption);
  color: var(--color-brand-500);
}
```

**Number stepper (para quantidade) — Com Acessibilidade:**
```
┌─────────────────────────────────────┐
│ Quantidade                          │  ← label
│ ┌─────┐         ┌─────┐             │
│ │  −  │   1    │  +  │             │  ← 44px cada botão, input central 60px
│ └─────┘         └─────┘             │
└─────────────────────────────────────┘
```

```html
<div class="number-stepper" role="group" aria-label="Quantidade">
  <button type="button" aria-label="Diminuir" data-action="decrement">−</button>
  <input type="number" value="1" min="1" max="999" readonly aria-label="Quantidade atual" />
  <button type="button" aria-label="Aumentar" data-action="increment">+</button>
</div>
```

```css
.number-stepper { display: inline-flex; align-items: center; border: 2px solid var(--color-border-default); border-radius: var(--radius-sm); overflow: hidden; }
.number-stepper button { width: 44px; height: 44px; background: var(--color-bg-secondary); border: none; font: var(--text-title-md); color: var(--color-text-primary); }
.number-stepper button:focus-visible { outline: none; box-shadow: var(--focus-ring); background: var(--color-brand-100); }
.number-stepper input { width: 60px; height: 44px; border: none; text-align: center; font: var(--text-body-lg); background: transparent; -moz-appearance: textfield; }
.number-stepper input::-webkit-outer-spin-button, .number-stepper input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
```

> **Acessibilidade:** `role="group"` + `aria-label` no container; botões com `aria-label` descritivo; input `readonly` (valor alterado só via botões); suporte a teclado (ArrowUp/Down via JS); focus-visible com ring.

---

### 3.4 Card — Elevação & Interação (Legado — usar GlassCard)

| Variante | Sombra | Border | Uso |
|----------|--------|--------|-----|
| **Elevated** | shadow-2 | none | Cards principais (Prévia, Resumo) |
| **Outlined** | none | 2px border-default | Cards secundários (Materiais, Cadastros) |
| **Filled** | none | none, bg: bg-secondary | Áreas de conteúdo (Etapas wizard) |
| **Interactive** | shadow-1 → shadow-3 (hover) | none | Cards clicáveis (Navegação Início) |

```css
.card-elevated {
  background: var(--color-bg-primary);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-2);
  padding: var(--space-5);
}

.card-outlined {
  background: var(--color-bg-primary);
  border-radius: var(--radius-md);
  border: 2px solid var(--color-border-default);
  padding: var(--space-5);
}

.card-filled {
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  padding: var(--space-5);
}

.card-interactive {
  cursor: pointer;
  transition: transform var(--duration-200), box-shadow var(--duration-200);
}
.card-interactive:active { transform: scale(0.98); box-shadow: var(--shadow-1); }
.card-interactive:focus-visible { box-shadow: var(--focus-ring); }
```

---

### 3.5 GlassCard — Componente Glassmorphism (Novo Padrão)

O **GlassCard** substitui as variantes de Card tradicionais, trazendo o efeito "frosted glass" com `backdrop-filter`. É o componente base para toda a interface do PWA.

#### Variantes GlassCard

| Variante | Blur | Saturate | Uso |
|----------|------|----------|-----|
| **Default** | 16px (md) | 180% | Cards principais, preview, navegação |
| **Sm** | 8px | 180% | Mobile compact, nested cards |
| **Lg** | 24px | 180% | Hero cards, modais, sheets |
| **Interactive** | 16px | 180% | Cards clicáveis (Início, Cadastros) |

#### Anatomia GlassCard
```
┌────────────────────────────────────────────────────────────┐
│  [Icon?]  Título  [Badge?]  [Action?]                      │  ← gap: 12px
│  ────────────────────────────────────────────────────────  │  ← divider sutil
│  Conteúdo (flexível: texto, inputs, grid, etc.)            │
│                                                            │
│  [Ações: botões, links]                                    │
└────────────────────────────────────────────────────────────┘
  border-radius: 12px (md) / 16px (lg)
  backdrop-filter: blur(16px) saturate(180%)
  background: rgba(creme-papel, 0.2)  /  rgba(#1A1612, 0.2)
  border: 1px solid rgba(terracota, 0.3)
```

#### Estados GlassCard
| Estado | Background | Border | Shadow |
|--------|------------|--------|--------|
| **Default** | `var(--glass-bg)` | `var(--glass-border)` | `var(--glass-shadow)` |
| **Hover** | `var(--glass-bg-hover)` | `var(--glass-border-hover)` | elevated |
| **Active** | scale(0.98) | — | — |
| **Focus** | — | `var(--focus-ring)` | — |
| **Reduced Motion** | sólido (sem blur) | — | — |
| **High Contrast** | sólido (sem blur) | 2px sólido | — |

#### CSS GlassCard
```css
/* Base GlassCard — já definido em tokens.css (seção 2.12) */
.glass-card {
  background: var(--glass-bg);
  -webkit-backdrop-filter: blur(var(--glass-blur-md)) saturate(var(--glass-saturate));
  backdrop-filter: blur(var(--glass-blur-md)) saturate(var(--glass-saturate));
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  box-shadow: var(--glass-shadow), var(--glass-shadow-inner);
  transition: background var(--duration-300), border-color var(--duration-300), 
              box-shadow var(--duration-300), backdrop-filter var(--duration-300);
}

.glass-card:hover {
  background: var(--glass-bg-hover);
  border-color: var(--glass-border-hover);
  box-shadow: var(--glass-shadow-lg), var(--glass-shadow-inner);
}

.glass-card:active { transform: scale(0.98); }
.glass-card:focus-visible { outline: none; box-shadow: var(--focus-ring); }

/* Variantes */
.glass-card-sm {
  -webkit-backdrop-filter: blur(var(--glass-blur-sm)) saturate(var(--glass-saturate));
  backdrop-filter: blur(var(--glass-blur-sm)) saturate(var(--glass-saturate));
  border-radius: var(--radius-sm);
}

.glass-card-lg {
  -webkit-backdrop-filter: blur(var(--glass-blur-lg)) saturate(var(--glass-saturate));
  backdrop-filter: blur(var(--glass-blur-lg)) saturate(var(--glass-saturate));
  border-radius: var(--radius-lg);
}

/* GlassCard interativo (navegação) */
.glass-card-interactive {
  cursor: pointer;
}
.glass-card-interactive:active { transform: scale(0.98); }
.glass-card-interactive:focus-visible { outline: none; box-shadow: var(--focus-ring); }

/* GlassCard com header (título + divider) */
.glass-card-header {
  display: flex; align-items: center; justify-content: space-between;
  padding-bottom: var(--space-3);
  margin-bottom: var(--space-3);
  border-bottom: 1px solid var(--glass-border);
}
```

#### Uso JS (scripts/components.js)
```javascript
// Cria GlassCard via JS
function createGlassCard(content, options = {}) {
  const {
    title, subtitle, icon, actions, variant = 'default',
    className = '', style = ''
  } = options;
  
  const variantClasses = {
    sm: 'glass-card-sm',
    lg: 'glass-card-lg',
    interactive: 'glass-card-interactive'
  }[variant] || '';
  
  const header = (title || subtitle) ? `
    <div class="glass-card-header">
      <div class="flex items-center gap-2">
        ${icon ? `<span class="text-xl">${icon}</span>` : ''}
        <div>
          ${title ? `<h3 class="text-title-sm">${title}</h3>` : ''}
          ${subtitle ? `<p class="text-caption text-secondary">${subtitle}</p>` : ''}
        </div>
      </div>
    </div>` : '';
  
  const actionsHtml = actions ? `
    <div class="flex gap-2 mt-4 pt-3 border-t" style="border-color: var(--glass-border)">
      ${actions}
    </div>` : '';
  
  return `<div class="glass-card ${variantClasses} ${className}" style="${style}">
    ${header}
    <div class="glass-card-content">${content}</div>
    ${actionsHtml}
  </div>`;
}
```

---

### 3.5 Stepper / Wizard — 3 Etapas (Padrão Polaris)

```
Progress:  [●──────●──────○]  2 de 3
           Etapa 1    Etapa 2  Etapa 3
```

```css
.stepper {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.stepper-step {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
}

.stepper-indicator {
  width: 32px; height: 32px;
  border-radius: var(--radius-full);
  display: flex; align-items: center; justify-content: center;
  font: var(--text-label);
  font-weight: var(--font-weight-semibold);
  background: var(--color-bg-tertiary);
  color: var(--color-text-tertiary);
  border: 2px solid var(--color-border-default);
  position: relative;
}

.stepper-step:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 50%; left: 50%;
  transform: translateY(-50%);
  width: 100%; height: 2px;
  background: var(--color-border-default);
  z-index: -1;
}

.stepper-step.completed .stepper-indicator {
  background: var(--color-brand-500);
  color: var(--color-text-inverse);
  border-color: var(--color-brand-500);
}
.stepper-step.active .stepper-indicator {
  background: var(--color-brand-500);
  color: var(--color-text-inverse);
  border-color: var(--color-brand-500);
  box-shadow: var(--focus-ring);
}
.stepper-step.completed:not(:last-child)::after {
  background: var(--color-brand-500);
}
.stepper-label {
  font: var(--text-caption);
  color: var(--color-text-tertiary);
  text-align: center;
  max-width: 80px;
}
.stepper-step.active .stepper-label,
.stepper-step.completed .stepper-label {
  color: var(--color-brand-500);
  font-weight: var(--font-weight-medium);
}
```

---

### 3.6 Bottom Sheet / Modal — Mobile Native Feel

```css
.sheet {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  background: var(--color-bg-primary);
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  box-shadow: var(--shadow-5);
  padding: var(--space-5) var(--space-4) var(--space-6);
  transform: translateY(100%);
  transition: transform var(--duration-400) var(--easing-emphasized);
  z-index: var(--z-modal);
  max-height: 85vh;
  overflow-y: auto;
}

.sheet.open { transform: translateY(0); }
.sheet::before {  /* drag handle */
  content: ''; display: block;
  width: 36px; height: 4px;
  margin: 0 auto var(--space-4);
  background: var(--color-border-default);
  border-radius: var(--radius-full);
}

.sheet-backdrop {
  position: fixed; inset: 0;
  background: rgba(26, 22, 18, 0.4);
  opacity: 0; visibility: hidden;
  transition: opacity var(--duration-300);
  z-index: var(--z-modal-backdrop);
}
.sheet-backdrop.open { opacity: 1; visibility: visible; }
```

---

### 3.7 Toast / Snackbar — Feedback Não-Bloqueante (com Safe Area)

```css
.toast-container {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  padding: var(--space-4) var(--space-4) calc(var(--space-6) + env(safe-area-inset-bottom));
  display: flex; justify-content: center;
  pointer-events: none;
  z-index: var(--z-toast);
}

.toast {
  transform: translateX(-50%) translateY(100px);
  min-width: 280px; max-width: 90vw;
  padding: var(--space-3) var(--space-5);
  background: var(--color-text-primary);
  color: var(--color-text-inverse);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-4);
  display: flex; align-items: center; gap: var(--space-3);
  font: var(--text-body-sm);
  opacity: 0;
  pointer-events: auto;
  transition: all var(--duration-300) var(--easing-standard);
}

.toast.show { transform: translateX(-50%) translateY(0); opacity: 1; }
.toast.success { background: var(--color-success-600); }
.toast.error { background: var(--color-error-500); }
.toast.warning { background: var(--color-warning-600); color: var(--color-text-primary); }
.toast.info { background: var(--color-info-500); }
```

**Uso:** `<div class="toast-container" id="toast-container"></div>` — JS insere toasts aqui.

---

### 3.8 Table (Responsiva) — Para Histórico/Cadastros

Mobile: **Card list** (cada linha = card). Tablet+: **Tabela tradicional**.

```css
.data-table { width: 100%; border-collapse: collapse; font: var(--text-body-sm); }
.data-table th, .data-table td {
  padding: var(--space-3) var(--space-4);
  text-align: left;
  border-bottom: 1px solid var(--color-border-subtle);
}
.data-table th {
  font: var(--text-label);
  color: var(--color-text-secondary);
  background: var(--color-bg-secondary);
  position: sticky; top: 0; z-index: 1;
}
.data-table tr:hover td { background: var(--color-bg-tertiary); }

/* Mobile card view */
@media (max-width: 640px) {
  .data-table thead { display: none; }
  .data-table, .data-table tbody, .data-table tr, .data-table td {
    display: block; width: 100%;
  }
  .data-table tr {
    background: var(--color-bg-primary);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-md);
    margin-bottom: var(--space-3);
    padding: var(--space-4);
    box-shadow: var(--shadow-1);
  }
  .data-table td {
    padding: var(--space-2) 0;
    border: none;
    display: flex; justify-content: space-between; gap: var(--space-4);
  }
  .data-table td::before {
    content: attr(data-label);
    font: var(--text-label);
    color: var(--color-text-secondary);
  }
}
```

---

### 3.9 Print Stylesheet — Para "Salvar no Histórico" / PDF

```css
@media print {
  :root {
    /* Reset para impressão limpa */
    --color-bg-primary: #FFFFFF;
    --color-text-primary: #000000;
    --color-border-default: #CCCCCC;
  }
  body { margin: 0; padding: var(--space-6); font-size: 12pt; }
  .no-print { display: none !important; }  /* botões, stepper, toasts */
  .card-elevated, .card-outlined, .card-filled { box-shadow: none; border: 1px solid var(--color-border-default); break-inside: avoid; }
  .stepper { display: none; }
  @page { margin: 2cm; }
}
```

**Uso:** Adicionar classe `.no-print` em botões de ação, stepper, toasts. Botão "Salvar no Histórico" dispara `window.print()` → usuário salva como PDF ou imprime.

---

## 4. Estrutura de Arquivos PWA

```
precificador-pwa/
├── index.html              # Entry point, meta PWA, carrega CSS/JS
├── manifest.json           # PWA manifest
├── sw.js                   # Service Worker (Workbox-style)
├── styles/
│   ├── tokens.css          # CSS Custom Properties (acima)
│   ├── components.css      # Componentes (button, input, select, card, stepper, sheet, toast, table)
│   ├── layout.css          # Grid, flex, container, safe-area
│   └── main.css            # @imports + overrides
├── scripts/
│   ├── db.js               # IndexedDB wrapper (Dexie ou nativo)
│   ├── seed.json           # Dados iniciais (migração do seed.py)
│   ├── state.js            # Estado global reativo (Proxy + observers)
│   ├── router.js           # Hash router simples (/, /precificar, /cadastrar, /historico, /config)
│   ├── wizard.js           # Lógica do wizard 3 etapas
│   ├── components.js       # Funções de renderização de componentes
│   └── app.js              # Bootstrap, event listeners, PWA install
├── icons/
│   ├── icon-72.png, icon-96.png, icon-128.png, icon-144.png
│   ├── icon-152.png, icon-192.png, icon-384.png, icon-512.png
│   └── maskable-icon-512.png
└── screenshots/            # Para loja PWA (opcional)
```

---

## 5. Princípios de UX Mobile-First

| Princípio | Implementação |
|-----------|---------------|
| **Uma mão** | Todos alvos ≥ 48px, navegação bottom-safe |
| **Offline-first** | Service Worker + IndexedDB, "Funciona sem internet" badge |
| **Auto-save** | Cada input salva no IndexedDB instantaneamente |
| **Feedback tátil** | Vibração leve (Navigator.vibrate) em ações críticas |
| **Contraste** | WCAG AA mínimo, modo escuro respeitado |
| **Zero digitação livre** | Selects, steppers, toggles — sem teclado sempre que possível |
| **Estados vazios acolhedores** | "Você ainda não cadastrou tecidos. Toque em 📦 para começar." |
| **Um momento de motion** | Slide horizontal entre etapas (não fade genérico) |

---

## 6. Próximos Passos de Implementação

| Fase | Entregável | Estimativa |
|------|------------|------------|
| 1 | `tokens.css` + `components.css` + `layout.css` (design system completo) | 2-3h |
| 2 | `index.html` + `manifest.json` + `sw.js` (PWA base) | 1-2h |
| 3 | `db.js` + `seed.json` (IndexedDB + migração dos dados) | 1-2h |
| 4 | `wizard.js` + `app.js` (lógica do precificador) | 3-4h |
| 5 | `router.js` + `components.js` + telas Cadastros/Histórico/Config | 2-3h |
| 6 | Polimento, testes no dispositivo real, deploy GitHub Pages | 2h |
| **Total** | **App funcional, grátis, mobile-first** | **~11-16h** |

---

## 7. Referências e Inspirações

- **Shopify Polaris** — Token naming, component anatomy, accessibility patterns
- **Material Design 3** — Elevation, motion, color roles, touch targets
- **Apple Human Interface Guidelines** — Native feel, bottom sheets, safe areas
- **Microsoft Fluent 2** — System fonts (Segoe), density, density tokens
- **HeroUI v3** — Compound components, Tailwind integration patterns
- **Component Gallery** — Component taxonomy inventory
- **WCAG 2.1 AA** — Contraste, touch targets, focus management