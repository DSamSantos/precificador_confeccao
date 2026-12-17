# Esquemas de Cores — Precificador da Danielle

> **Objetivo:** Definir esquemas de cores paralelos para teste A/B com usuários reais. Ambos mantêm identidade cultural afro-brasileira (axé), mas exploram diferentes direções estéticas.

---

## Esquema Atual: "Axé Original" (Terracota-base)

```css
/* Base neutras */
--color-bg-primary: #FAF6F0;           /* creme-papel */
--color-bg-secondary: #F0E8DD;
--color-bg-tertiary: #E8DFD4;
--color-bg-inverse: #1A1612;

--color-text-primary: #1A1612;
--color-text-secondary: #5C4E3D;
--color-text-tertiary: #9D8A74;
--color-text-inverse: #FAF6F0;
--color-text-link: #C45A2A;

/* Brand / Primária — Terracota (terra, barro, Oxalá) */
--color-brand-50: #FDF3F0;
--color-brand-100: #F9E0DB;
--color-brand-200: #F0B8A8;
--color-brand-300: #E48C75;
--color-brand-400: #D66648;
--color-brand-500: #C45A2A;            /* PRIMARY */
--color-brand-600: #A84A22;
--color-brand-700: #8C3D1E;
--color-brand-800: #6F3018;
--color-brand-900: #552411;

/* Success — Verde-folha (Oxóssi, natureza, caça) */
--color-success-50: #EBF5ED;
--color-success-100: #D1E8D8;
--color-success-500: #2A6B4F;
--color-success-600: #1F543D;
--color-success-700: #184230;

/* Warning — Ocre-dourado (Oxum, riqueza, prosperidade) */
--color-warning-50: #FDF8EB;
--color-warning-100: #FAEDD1;
--color-warning-500: #D4A537;
--color-warning-600: #B8902E;
--color-warning-700: #9A7626;

/* Error — Vermelho-terroso (sangue, urgência, Xangô) */
--color-error-50: #FDF0EF;
--color-error-100: #F9D9D6;
--color-error-500: #B83B3B;
--color-error-600: #9B2F2F;
--color-error-700: #7D2626;

/* Info — Azul-índigo (Iemanjá, água, proteção) */
--color-info-50: #EEF0F7;
--color-info-100: #D5DCEF;
--color-info-500: #3B4A7A;
--color-info-600: #303D66;
--color-info-700: #263052;
```

---

## Esquema Novo: "Raízes Vivas" (Baseado nos tokens de inspiração)

> **Inspiração:** Tokens extraídos de `docs/Inspiração extra - tokens.md` — paleta terrosa rica, vibrante, com tons de marrom, terracota, rosa, laranja, verde-água, dourado, roxo. Reflete tecidos africanos, cerâmica, pigmentos naturais.

```css
/* Base neutras — mais quentes, "papel envelhecido" */
--color-bg-primary: #FDF8F3;           /* creme mais quente */
--color-bg-secondary: #F5EDE3;         /* bege-suave */
--color-bg-tertiary: #ECE3D7;          /* hover */
--color-bg-inverse: #2D241E;           /* marrom-profundo (não preto puro) */

--color-text-primary: #2D241E;
--color-text-secondary: #6D5E55;       /* brown-2 do inspiration */
--color-text-tertiary: #9D8A74;
--color-color-text-inverse: #FDF8F3;
--color-text-link: #8D370C;            /* brown-8 — terracota profundo */

/* Brand / Primária — Terracota Profundo (barro queimado, Oxalá) */
--color-brand-50: #FEF3F0;
--color-brand-100: #FCEAE6;
--color-brand-200: #F5CFC0;
--color-brand-300: #EBB39A;
--color-brand-400: #DE8C6B;
--color-brand-500: #C45A2A;            /* PRIMARY — mantém identidade */
--color-brand-600: #A84A22;
--color-brand-700: #8D370C;            /* brown-8 do inspiration */
--color-brand-800: #6D2A09;
--color-brand-900: #4D1D06;

/* Success — Verde-água Vibrante (Oxóssi, mata, renovação) */
--color-success-50: #E8F8F6;
--color-success-100: #D1EFEB;
--color-success-200: #A3DFD7;
--color-success-300: #66CFC0;
--color-success-400: #33BFA8;
--color-success-500: #00A196;          /* green-1 do inspiration — teal vibrante */
--color-success-600: #008279;
--color-success-700: #00665E;

/* Warning — Ocre-Dourado Quente (Oxum, ouro, colheita) */
--color-warning-50: #FFF9F0;
--color-warning-100: #FFF2D6;
--color-warning-200: #FFE5A3;
--color-warning-300: #FFD866;
--color-warning-400: #FFCB33;
--color-warning-500: #D4A537;          /* PRIMARY WARNING — mantém */
--color-warning-600: #B8902E;
--color-warning-700: #9A7626;

/* Error — Rosa-Queimado (Xangô, fogo, paixão controlada) */
--color-error-50: #FDF0F3;
--color-error-100: #FBE1E8;
--color-error-200: #F4B8C4;
--color-error-300: #EC8A9E;
--color-error-400: #E35C78;
--color-error-500: #E33D6C;            /* pink-1 do inspiration — rosa vibrante */
--color-error-600: #C50000;            /* red-1 do inspiration */
--color-error-700: #9B2D3C;

/* Info — Roxo-Proteção (Iemanjá mistério, Oxumaré arco-íris) */
--color-info-50: #F5F0FA;
--color-info-100: #E8DBF2;
--color-info-200: #D1B7E5;
--color-info-300: #B388D3;
--color-info-400: #8E5CBD;
--color-info-500: #663399;             /* purple-1 do inspiration */
--color-info-600: #52297A;
--color-info-700: #3D1F5C;

/* Acentos extras da inspiração — para badges, chips, elementos decorativos */
--color-accent-laranja: #FF7020;       /* orange-1 — energia, criatividade */
--color-accent-amarelo: #FFAB3B;       /* yellow-1 — sol, alegria */
--color-accent-rosa-claro: #F5D6DF;    /* pink-2 — suavidade */
--color-accent-marrom-medio: #89766C;  /* brown-1 — terra, textura */
--color-accent-marrom-claro: #C2AEA3;  /* brown-3 — areia, palha */
--color-accent-marrom-suave: #DCCEC6;  /* brown-4 — cerâmica crua */

/* Bordas — mais quentes */
--color-border-subtle: #ECE3D7;
--color-border-default: #DCCEC6;       /* brown-4 */
--color-border-strong: #C2AEA3;        /* brown-3 */
--color-border-focus: #8D370C;         /* brand-700 */

/* RGB para sombras dinâmicas */
--color-text-primary-rgb: 45, 36, 30;
--color-brand-500-rgb: 196, 90, 42;
--color-brand-300-rgb: 235, 179, 154;
--color-success-500-rgb: 0, 161, 150;
--color-error-500-rgb: 227, 61, 108;
--color-warning-500-rgb: 212, 165, 55;
--color-info-500-rgb: 102, 51, 153;
--color-accent-laranja-rgb: 255, 112, 32;
```

---

## Dark Mode — "Raízes Vivas"

```css
@media (prefers-color-scheme: dark) {
  :root {
    /* Base neutras invertidas — fundo marrom-profundo, não preto */
    --color-bg-primary: #2D241E;
    --color-bg-secondary: #3D332A;
    --color-bg-tertiary: #4D4035;
    --color-bg-inverse: #FDF8F3;

    --color-text-primary: #FDF8F3;
    --color-text-secondary: #C2AEA3;       /* brown-3 */
    --color-text-tertiary: #9D8A74;
    --color-text-inverse: #2D241E;
    --color-text-link: #EBB39A;            /* brand-300 */

    /* Brand/success/warning/error/info MANTÊM — identidade cultural */
    
    /* Bordas no escuro */
    --color-border-subtle: #4D4035;
    --color-border-default: #5D4E42;
    --color-border-strong: #89766C;        /* brown-1 */
    --color-border-focus: var(--color-brand-300);

    /* Sombras mais profundas */
    --shadow-1: 0 1px 2px rgba(0,0,0,0.4), 0 1px 1px rgba(0,0,0,0.3);
    --shadow-2: 0 2px 4px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.4);
    --shadow-3: 0 4px 8px rgba(0,0,0,0.6), 0 2px 4px rgba(0,0,0,0.5);
    --shadow-4: 0 8px 16px rgba(0,0,0,0.7), 0 4px 8px rgba(0,0,0,0.6);
    --shadow-5: 0 16px 32px rgba(0,0,0,0.8), 0 8px 16px rgba(0,0,0,0.7);

    --focus-ring: 0 0 0 3px rgba(235, 179, 154, 0.6);
  }
}
```

---

## Glassmorphism — "Raízes Vivas"

```css
:root {
  /* Glass blur scales */
  --glass-blur-sm: 8px;
  --glass-blur-md: 16px;
  --glass-blur-lg: 24px;
  
  --glass-saturate: 180%;
  
  /* Glass backgrounds — mais quentes, com toque de terracota */
  --glass-bg-light: rgb(253 248 243 / 25%);      /* bg-primary / 25% */
  --glass-bg-dark: rgb(45 36 30 / 25%);          /* bg-inverse / 25% */
  --glass-bg-hover-light: rgb(253 248 243 / 35%);
  --glass-bg-hover-dark: rgb(45 36 30 / 35%);
  
  /* Glass borders — terracota suave */
  --glass-border-light: rgba(141, 55, 12, 0.3);   /* brand-700 / 30% */
  --glass-border-dark: rgba(235, 179, 154, 0.35); /* brand-300 / 35% */
  --glass-border-hover-light: rgba(141, 55, 12, 0.4);
  --glass-border-hover-dark: rgba(235, 179, 154, 0.45);
  
  /* Glass shadows */
  --glass-shadow-sm: 0 4px 16px rgba(45, 36, 30, 0.10), 0 2px 4px rgba(45, 36, 30, 0.06);
  --glass-shadow-md: 0 8px 32px rgba(45, 36, 30, 0.12), 0 4px 8px rgba(45, 36, 30, 0.08);
  --glass-shadow-lg: 0 16px 48px rgba(45, 36, 30, 0.15), 0 8px 16px rgba(45, 36, 30, 0.10);
  --glass-shadow-inner: inset 0 1px 0 rgba(255, 255, 255, 0.5);
  --glass-shadow-inner-dark: inset 0 1px 0 rgba(255, 255, 255, 0.15);
}

/* Light mode glass */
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
```

---

## Mapeamento Cultural — "Raízes Vivas"

| Cor | Orixá/Conceito | Significado | Token |
|-----|----------------|-------------|-------|
| **Terracota profundo** (#8D370C) | Oxalá | Criação, pureza, barro sagrado | `brand-700`, `text-link` |
| **Terracota vibrante** (#C45A2A) | Oxalá | Ação principal, CTAs | `brand-500` |
| **Verde-água** (#00A196) | Oxóssi | Mata, caça, conhecimento, renovação | `success-500` |
| **Ocre-dourado** (#D4A537) | Oxum | Riqueza, água doce, beleza, prosperidade | `warning-500` |
| **Rosa-queimado** (#E33D6C) | Xangô | Fogo, justiça, paixão, transformação | `error-500` |
| **Vermelho-sangue** (#C50000) | Xangô | Urgência, poder, raio | `error-600` |
| **Roxo-profundo** (#663399) | Iemanjá/Oxumaré | Mistério, mar, arco-íris, transformação | `info-500` |
| **Laranja-vivo** (#FF7020) | Xangô/Oxumaré | Energia criativa, movimento | `accent-laranja` |
| **Amarelo-sol** (#FFAB3B) | Oxum/Iemanjá | Luz, ouro, alegria | `accent-amarelo` |
| **Marrom-terra** (#89766C) | Terra/Oxalá | Ancestralidade, raiz, base | `accent-marrom-medio` |

---

## Comparação Rápida

| Aspecto | Axé Original | Raízes Vivas |
|---------|--------------|--------------|
| **Fundo** | Creme-papel (#FAF6F0) | Creme quente (#FDF8F3) |
| **Texto** | Marrom-escuro (#1A1612) | Marrom-profundo (#2D241E) |
| **Primary** | Terracota (#C45A2A) | Terracota (#C45A2A) ✓ |
| **Success** | Verde-folha (#2A6B4F) | **Verde-água vibrante** (#00A196) |
| **Warning** | Ocre (#D4A537) | Ocre (#D4A537) ✓ |
| **Error** | Vermelho-terroso (#B83B3B) | **Rosa-queimado** (#E33D6C) |
| **Info** | Azul-índigo (#3B4A7A) | **Roxo-profundo** (#663399) |
| **Bordas** | Neutras | **Terracota/brown** |
| **Glass** | Neutro | **Terracota quente** |
| **Dark bg** | Preto-suave (#1A1612) | **Marrom-profundo** (#2D241E) |

---

## Próximos Passos

1. ✅ Documentar esquemas (este arquivo)
2. ⏳ Criar `tokens-raizes-vivas.css` com o esquema novo
3. ⏳ Adicionar seletor de tema no app (Config → Aparência)
4. ⏳ Testar ambos com Danielle (A/B informal)
5. ⏳ Decidir esquema final baseado em feedback