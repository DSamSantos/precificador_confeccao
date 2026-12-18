# Tarefas — Melhoria Visual dos Cards `.card card-elevated card-interactive`

Plano: `plans/melhoria-visual-cards.md`

---

## Fase 1 — Análise e alinhamento (concluída nesta etapa)

- [x] T1.1: Revisar estado atual de `tokens.css`, `components.css`, `layout.css`, `main.css`, `index.html`, `app.js`, `wizard.js`, `components.js`
  - **Critério de aceitação:** confirmado o que já está aplicado no working tree e o que falta (cards da home e do wizard sem `clamp()`/`syllable-safe`).
  - **Verificação:** leitura dos arquivos + `git diff` do working tree.
  - **Arquivos:** todos os listados acima.
  - **Escopo:** XS

---

## Fase 2 — Tokens e classes base (CSS)

- [x] T2.1: Revisar/confirmar tokens `--card-*` em `styles/tokens.css` (seção CARDS, linhas 141-149)
  - **Critério de aceitação:** tokens `--card-title-font-size`, `--card-subtitle-font-size`, `--card-content-font-size`, `--card-shadow`, `--card-shadow-hover` presentes e usando `clamp()` / variáveis semânticas.
  - **Verificação:** `grep --card- styles/tokens.css`.
  - **Arquivos:** `styles/tokens.css`.
  - **Escopo:** XS

- [x] T2.2: Revisar classes `.card`, `.card-elevated`, `.card-interactive`, `.card-title`, `.card-subtitle`, `.card-content` em `styles/components.css`
  - **Critério de aceitação:** `.card` com `min-width: 0`; `.card-elevated` com `box-shadow: var(--card-shadow)`; `.card-interactive` com hover/active/focus-visible; `.card-title`/`.card-subtitle`/`.card-content` com `overflow-wrap: normal; hyphens: none; word-break: normal`.
  - **Verificação:** `grep -A8 '\.card-title\|\.card-subtitle\|\.card-content' styles/components.css`.
  - **Arquivos:** `styles/components.css`.
  - **Escopo:** S

- [x] T2.3: Revisar fluid typography e grid dos cards em `styles/layout.css`
  - **Critério de aceitação:** `.syllable-safe` definido; 3 media queries de `.card-title`/`.card-subtitle` usando `--card-title-font-size` / `--card-subtitle-font-size`; grid-home (`.grid-home-1col/2col/2x2`) presente.
  - **Verificação:** `grep -n 'card-title\|card-subtitle\|syllable-safe\|grid-home' styles/layout.css`.
  - **Arquivos:** `styles/layout.css`.
  - **Escopo:** S

---

## Fase 3 — HTML estático (index.html)

- [x] T3.1: Revisar e padronizar os 5 cards de cadastro em `index.html` (linhas 412-489)
  - **Critério de aceitação:** todos os 5 `<h3 class="card-title">` têm `syllable-safe`; subtítulos usam `card-subtitle`; conteúdo usa `card-content` ou `text-caption`; sem `overflow-wrap: anywhere` / `break-word`.
  - **Verificação:** `grep -n 'card-title syllable-safe' index.html` → 5 ocorrências; `grep -n 'overflow-wrap: anywhere\|break-word' index.html` → 0 ocorrências nos cards.
  - **Arquivos:** `index.html`.
  - **Escopo:** S

---

## Fase 4 — Cards renderizados por JS (app.js + wizard.js + components.js)

- [x] T4.1: Padronizar `renderHomeActions()` em `scripts/app.js` (HOME_ACTIONS, linhas 218-232)
  - **Critério de aceitação:** `<h3>` do título usa classes `card-title syllable-safe`; subtítulo usa `card-subtitle`; descrição usa `card-content`/`text-caption` com `overflow-wrap: normal`; `tabindex="0"`, `role="button"`, `aria-label`, listeners `Enter`/`Espaço` mantidos.
  - **Verificação:** abrir `http://localhost:3000`, tela Início, inspecionar os 4 cards de ação rápida; títulos sem quebra de palavra em 320 px.
  - **Arquivos:** `scripts/app.js`.
  - **Escopo:** S

- [x] T4.2: Padronizar `renderTipoCards`, `renderTamanhoCards`, `renderDificuldadeCards` em `scripts/wizard.js`
  - **Critério de aceitação:** títulos usam `card-title syllable-safe` onde houver risco de quebra; textos secundários usam `card-subtitle`/`card-content`; `role="radio"`, `aria-checked`, `tabindex="0"`, listeners de teclado mantidos.
  - **Verificação:** navegar para `/precificar`, etapas 1 e 2, inspecionar cards de seleção em 320 px.
  - **Arquivos:** `scripts/wizard.js`.
  - **Escopo:** S

- [x] T4.3: Revisar helper `createCard` em `scripts/components.js`
  - **Critério de aceitação:** `createCard` emite `card-title` e `card-subtitle` corretamente; não emite `overflow-wrap: anywhere` nem `break-word`.
  - **Verificação:** `grep -n 'card-title\|card-subtitle\|overflow-wrap' scripts/components.js`.
  - **Arquivos:** `scripts/components.js`.
  - **Escopo:** XS

---

## Fase 5 — Verificação e Definition of Done

- [x] T5.1: Executar testes unitários
  - **Critério de aceitação:** `cd precificador-pwa && npm test` → 30/30 testes verdes.
  - **Verificação:** saída do comando `npm test`.
  - **Arquivos:** `tests/`.
  - **Escopo:** S

- [x] T5.2: Subir servidor dev e verificar sem erros de console
  - **Critério de aceitação:** `npm run dev` sobe em `:3000`; console do navegador sem erros nas telas Início, Cadastros, Precificar.
  - **Verificação:** abrir `http://localhost:3000` e navegar pelas telas.
  - **Arquivos:** `index.html`, `scripts/*.js`.
  - **Escopo:** S

- [x] T5.3: Auditoria visual dos cards em breakpoints e temas
  - **Critério de aceitação:** cards `.card card-elevated card-interactive` em 320 / 375 / 430 px, light e dark: títulos sem quebra de palavra, hover com elevação visível, foco visível no teclado, sem overflow horizontal.
  - **Verificação:** inspeção manual + `tests/visual-audit.mjs` (se disponível) ou redimensionar janela do navegador.
  - **Arquivos:** todos os CSS + HTML + JS dos cards.
  - **Escopo:** M

- [x] T5.4: Executar testes E2E (se servidor e navegador disponíveis)
  - **Critério de aceitação:** `npm run test:e2e` → verdes.
  - **Verificação:** saída do comando `npm run test:e2e`.
  - **Arquivos:** `tests/e2e/fluxo.mjs`.
  - **Escopo:** M

- [x] T5.5: Verificar contraste WCAG AA dos textos dos cards
  - **Critério de aceitação:** título (≥18px ou negrito grande) ≥ 3:1; corpo normal ≥ 4.5:1 contra `--color-bg-primary` em light e dark.
  - **Verificação:** contraste checker (script ou fórmula WCAG) nas cores `--color-text-primary` / `--color-text-secondary` vs `--color-bg-primary`.
  - **Arquivos:** `styles/tokens.css` (cores).
  - **Escopo:** S

- [x] T5.6: Corrigir vazamento horizontal do `#resumo-ultima-compra` no Resumo Rápido (mobile)
  - **Critério de aceitação:** grid usa `minmax(0, 1fr)`, artigos com `overflow: hidden; min-width: 0`, `#resumo-ultima-compra` com classe `.kpi-date` (`clamp(0.95rem, 4.2vw, 1.35rem)`, `white-space: nowrap`, `overflow: hidden`, `text-overflow: ellipsis`, `tabular-nums`), `data.right <= card.right` em 375×812, 412×915 e 430×932, sem overflow horizontal na página.
  - **Verificação:** `node tests/validate-resumo-rapido.mjs` → todos os 3 viewports com `dentro do card: ✅` e `overflow horizontal página: NÃO ✅`.
  - **Arquivos:** `index.html`, `styles/layout.css`.
  - **Escopo:** S

---

## Checkpoint: após a Fase 4

- [x] Todos os cards `.card card-elevated card-interactive` (home, cadastros, wizard) usam `clamp()` para fonte e `syllable-safe` nos títulos.
- [x] Sem `overflow-wrap: anywhere` nem `break-word` em títulos de card.
- [x] Testes unitários verdes.

---

## Conventions

- Commits no formato Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`).
- Mensagens explicando o "why", não apenas o "what".
- Não commitar sem aprovação do usuário.
