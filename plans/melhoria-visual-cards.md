# Plano — Melhoria Visual dos Cards `.card card-elevated card-interactive`

**Produto:** Precificador da Danielle — PWA `precificador-pwa/`
**Autor:** Claude Code (agente de código)
**Data:** 2026-12-18
**Status:** Plano de implementação (sem alterações em código ainda — apenas análise e planejamento)

---

## 1. Cenário atual

O PWA é mobile-first, offline-first, vanilla JS/CSS + IndexedDB + Service Worker. O design system vive em `styles/tokens.css` (tokens), `styles/components.css` (componentes) e `styles/layout.css` (utilitários de layout).

### O que já existe no working tree (não commitado)

| Item | Arquivo | Situação |
|------|---------|----------|
| Tokens `--card-*` | `tokens.css:141-149` | Já definidos: `--card-title-font-size: clamp(1rem, 4vw, 1.25rem)`, `--card-subtitle-font-size: clamp(0.75rem, 2.5vw, 0.95rem)`, `--card-content-font-size`, `--card-shadow`, `--card-shadow-hover` |
| `.card` com `min-width: 0` | `components.css:213-217` | Já aplicado |
| `.card-elevated` com sombra real | `components.css:218-222` | Já aplicado (`box-shadow: var(--card-shadow)`, não mais `none`) |
| `.card-interactive` estados hover/active/focus | `components.css:230-247` | Já aplicado |
| `.card-title` sem quebra de palavra | `components.css:527` | Já aplicado (`overflow-wrap: normal; hyphens: none; word-break: normal`) |
| Classe `.syllable-safe` | `layout.css:256-260` | Já definida |
| Fluid typography `.card-title`/`.card-subtitle` | `layout.css:262-274` | Já definida em 3 media queries (320–389, 390–639, 640+) |
| `overflow-wrap: normal` em títulos | `main.css:38-41` | Já aplicado em `h1, h2, h3, .card-title, .sheet-header h2` |
| 5 cards de cadastro com `syllable-safe` | `index.html:412-489` | Já aplicado nos `<h3 class="card-title syllable-safe">` |

### O que ainda falta / problemas restantes

1. **Cards da tela Início (`app.js` `HOME_ACTIONS`)** — renderizados via JS em `app.js:218-232`. Usam `text-title-sm font-bold` (fonte fixa 1.25rem / 20px, sem `clamp()`), sem a classe `.card-title`, sem `.syllable-safe`, sem proteção contra quebra de palavra. Títulos como "PRECIFICAR", "CADASTRAR", "HISTÓRICO", "CONFIG" são curtos, mas o subtítulo e descrição podem quebrar mal em telas estreitas (320–375 px).

2. **Cards do wizard (`wizard.js` `choice-card`)** — `renderTipoCards` (wizard.js:114), `renderTamanhoCards` (wizard.js:176) e `renderDificuldadeCards` (wizard.js:503) usam `text-title-sm font-bold` ou `text-label font-semibold`, fixos, sem `.card-title`, sem `.syllable-safe`, sem `clamp()`. Títulos como "Ração", "Festa", "Santo", "PP", "P", "M", "G", "GG" são curtos, mas as descrições ("Roupas simples, sem muitos detalhes, geralmente brancas.") podem quebrar de forma indesejada em telas estreitas.

3. **Subtítulos dos cards de cadastro (`index.html`)** — usam `.card-subtitle` (já com `clamp()` via layout.css), mas não há garantia de `overflow-wrap: normal` aplicada especificamente quando o texto é longo em telas muito estreitas.

4. **Consistência de família tipográfica** — tokens do card forçam `font-family: var(--font-family-base)` (Inter/sans), enquanto `.card-title` em `components.css` usa `var(--text-title-sm)` que já traz `font-family-display` (serif). Isso é intencional (títulos serif, corpo sans), mas precisa ser mantido de forma consistente em todos os cards, inclusive os renderizados por JS.

5. **Contraste e acessibilidade** — não há verificação documentada de contraste dos textos dos cards (título, subtítulo, conteúdo) contra `--color-bg-primary` em light/dark, nem foco visível confirmado em todos os cards interativos renderizados por JS.

---

## 2. Objetivo

- Definir **tamanho de fonte adequado** para títulos/subtítulos/conteúdo dos cards, com `clamp()` fluido na faixa 320–768 px, sem quebrar palavras nem forçar quebras de linha indesejadas (`overflow-wrap: normal`, `hyphens: none`, `white-space: normal`).
- **Reforçar a interação** dos cards: elevação sutil no hover, borda da marca no ativo, feedback de toque (`active scale`), foco visível.
- Garantir **consistência visual** em todos os cards `.card card-elevated card-interactive`, incluindo os renderizados via JS (tela Início e wizard).
- Manter **WCAG AA** (contraste de bordas/texto), alvos de toque ≥ 44 px, `prefers-reduced-motion`, dark mode via variáveis, sem novos frameworks/bibliotecas.

---

## 3. Escopo e não-escopo

**Escopo:**
- `styles/tokens.css` — tokens de card (revisar/ajustar se necessário).
- `styles/components.css` — classes `.card`, `.card-elevated`, `.card-interactive`, `.card-title`, `.card-subtitle`, `.card-content`.
- `styles/layout.css` — `.syllable-safe`, fluid typography dos cards, grid dos cards da home.
- `index.html` — 5 cards de cadastro (já parcialmente feitos; revisar consistência).
- `scripts/app.js` — `HOME_ACTIONS` (cards da tela Início).
- `scripts/wizard.js` — `choice-card` (Tipo, Tamanho, Dificuldade).
- `scripts/components.js` — `createCard` (helper de card reutilizável).

**Não-escopo:**
- Trilha Excel legada (congelada — não tocar).
- Classes `glass-*`/glassmorphism (abandonadas, não usar).
- Tema "Raízes Vivas" além de garantir compatibilidade com variáveis.
- Outros componentes (btn, input-field, number-stepper, stepper, sheet, toast, data-table).
- Lógica de negócio/pricing (não alterar `pricing.js`, `domain.js`, `state.js`).

---

## 4. Decisões de design (razões por escrito — R-31)

| Decisão | Razão |
|---------|-------|
| `--card-title-font-size: clamp(1rem, 4vw, 1.25rem)` | Títulos de card cabem em telas estreitas (320 px) sem quebra de palavra e crescem suavemente até 20 px em telas largas. |
| `--card-subtitle-font-size: clamp(0.75rem, 2.5vw, 0.95rem)` | Subtítulos menores que o título, legíveis e proporcionais, sem competir hierarquicamente. |
| `overflow-wrap: normal; hyphens: none; word-break: normal` | Proíbe quebra no meio da palavra (R-14, syllable-safe). Quebra apenas entre palavras. |
| `white-space: normal` | Permite reflow natural do texto; evita `nowrap` que causaria overflow horizontal. |
| `min-width: 0` em `.card` | Evita que itens de grid estiquem tracks em telas estreitas. |
| Sombra `shadow-1` no estado base, `shadow-2` no hover | Elevação sutil que comunica "tocável" sem fazer tudo flutuar (R-12). |
| Família tipográfica: títulos serif (`--font-family-display`), corpo sans (`--font-family-base`) | Mantém identidade cultural (serif humanista) nos títulos e legibilidade máxima no corpo (tokens.css:97-98). |
| `clamp()` em vez de valores fixos em px | Fluidez entre breakpoints sem depender apenas de media queries fixas (antislop-layoutmobile). |

---

## 5. Mudanças detalhadas por arquivo

### A. `styles/tokens.css` (tokens de card)

Revisar a seção CARDS (linhas 141-149). Manter os tokens já criados e, se necessário, adicionar:

```css
--card-title-font-size: clamp(1rem, 4vw, 1.25rem);
--card-title-line-height: var(--line-height-snug);
--card-title-letter-spacing: 0.02em;
--card-subtitle-font-size: clamp(0.75rem, 2.5vw, 0.95rem);
--card-subtitle-line-height: var(--font-line-height-base);
--card-content-font-size: var(--font-size-300);
--card-shadow: var(--shadow-1);
--card-shadow-hover: var(--shadow-2);
```

Não adicionar cores fixas nos tokens de card; usar as variáveis semânticas existentes (`--color-text-primary`, `--color-text-secondary`, `--color-border-*`) para manter compatibilidade com dark mode e tema Raízes Vivas.

### B. `styles/components.css` (classes de card)

1. `.card` — manter `min-width: 0` (já aplicado).
2. `.card-elevated` — manter `box-shadow: var(--card-shadow)` (já aplicado).
3. `.card-interactive` — manter `transition` com `box-shadow`, `:hover` com `border-color`, `background-color`, `box-shadow`; `:active` com `scale(0.98)`; `:focus-visible` com `focus-ring` e `border-color` (já aplicado).
4. `.card-title` — manter `overflow-wrap: normal; hyphens: none; word-break: normal;` (já aplicado). Garantir que use `font-family: var(--font-family-display)` para títulos (serif) e `font-size` via token `--card-title-font-size` quando aplicável.
5. `.card-subtitle` — garantir `overflow-wrap: normal` e `font-size` via token `--card-subtitle-font-size`.
6. `.card-content` — garantir `font-size: var(--card-content-font-size)` e `overflow-wrap: normal`.

### C. `styles/layout.css` (tipografia fluida e grid)

1. Manter `.syllable-safe` (linhas 256-260).
2. Manter as 3 media queries de `.card-title`/`.card-subtitle` (linhas 263-274) baseadas nos tokens `--card-title-font-size` / `--card-subtitle-font-size`.
3. Adicionar `overflow-wrap: normal` explícito em `.card-title` e `.card-subtitle` dentro dessas media queries (redundância segura com components.css).
4. Manter grid dos cards da home (`.grid-home-1col`, `.grid-home-2col`, `.grid-home-2x2`) para reflow em 320/390/640 px.

### D. `index.html` (5 cards de cadastro)

Revisar que os 5 `<h3 class="card-title syllable-safe">` (Insumos, Tipos de Roupa, Tamanhos, Padrões (Horas/Dificuldade), Compras) mantenham a classe `syllable-safe`. Os subtítulos `<p class="card-subtitle">` já herdam `--card-subtitle-font-size` via layout.css.

### E. `scripts/app.js` (cards da tela Início — HOME_ACTIONS)

Atualizar `renderHomeActions()` (app.js:218-232) para:
- Usar classe `card-title` no `<h3>` do título (aplica `--card-title-font-size` via layout.css).
- Adicionar `syllable-safe` no `<h3>` do título.
- Garantir que o subtítulo use `card-subtitle` e a descrição use `card-content` (ou `text-caption` com `overflow-wrap: normal`).
- Manter `tabindex="0"`, `role="button"`, `aria-label`, e listeners de `Enter`/`Espaço` (já existem).

### F. `scripts/wizard.js` (cards choice-card)

Atualizar `renderTipoCards`, `renderTamanhoCards` e `renderDificuldadeCards` para:
- Usar classe `card-title` nos títulos e `syllable-safe` onde houver risco de quebra (descrições longas).
- Usar `card-subtitle` ou `card-content` para textos secundários.
- Manter `role="radio"`, `aria-checked`, `tabindex="0"`, listeners de teclado (já existem).

### G. `scripts/components.js` (helper createCard)

Verificar que `createCard` aplica as classes `card-title` e `card-subtitle` corretamente (já faz nas linhas 228-229). Garantir que não sobrescreva `overflow-wrap` com `anywhere` ou `break-word`.

---

## 6. Plano de tarefas

As tarefas estão em `tasks/todo.md`. Resumo das fases:

**Fase 1 — Análise e alinhamento** (esta etapa)
- Revisar estado atual dos arquivos e confirmar o que já foi aplicado no working tree.

**Fase 2 — Tokens e classes base (CSS)**
- Ajustar/confirmar tokens em `tokens.css`.
- Ajustar classes em `components.css`.
- Ajustar fluid typography e grid em `layout.css`.

**Fase 3 — HTML estático (index.html)**
- Revisar e padronizar os 5 cards de cadastro.

**Fase 4 — Cards renderizados por JS (app.js + wizard.js)**
- Padronizar HOME_ACTIONS e choice-card.

**Fase 5 — Verificação e DoD**
- Rodar testes unitários, servidor dev, auditoria visual, e2e (se disponível).

---

## 7. Guardrails (AGENTS.md do projeto)

1. Código, documentação e interfaces em **pt-BR**.
2. Sem estoque nem saída de produtos no MVP.
3. Mobile-first e offline-first (SW + IndexedDB).
4. Acessibilidade WCAG AA.
5. Sem framework/stack nova: vanilla JS/CSS + IndexedDB.
6. Não mexer na trilha Excel legada.
7. Não usar classes `glass-*` / `btn-glass*`.
8. Não commitar sem aprovação do usuário.

---

## 8. Definition of Done (verificação)

- [ ] `cd precificador-pwa && npm test` → testes unitários verdes (pricing, domain, historico).
- [ ] Servidor dev (`npm run dev`, `:3000`) sobe sem erros de console.
- [ ] Cards `.card card-elevated card-interactive` em 320 / 375 / 430 px, light e dark: títulos sem quebra de palavra, hover com elevação visível, foco visível no teclado.
- [ ] Sem overflow horizontal em nenhum breakpoint (320–1024 px).
- [ ] `npm run test:e2e` → verdes (se servidor e navegador disponíveis).
- [ ] Contraste dos textos dos cards verificado (WCAG AA: 4.5:1 normal, 3:1 grande).
- [ ] Nada commitado sem aprovação do usuário.

---

## 9. Entregas

- `plans/melhoria-visual-cards.md` (este plano).
- `tasks/todo.md` (tarefas com acceptance criteria).
- Diff em `styles/tokens.css`, `styles/components.css`, `styles/layout.css`, `index.html`, `scripts/app.js`, `scripts/wizard.js`, `scripts/components.js`.
- Relatório de auditoria visual (opcional): `precificador-pwa/.design-checks/audit-report.json` + screenshots.
