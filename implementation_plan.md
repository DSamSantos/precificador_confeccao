# Implementation Plan — Precificador da Danielle

> **Status (dez/2026):** este arquivo descrevia o MVP original em **Excel (`.xlsx`)** gerado via `officecli`/`openpyxl`. A trilha Excel foi **congelada como legado** (`src/`, `tests/`, `Precificador*.xlsx` permanecem no repositório, mas não devem ser alterados, executados ou ter builds gerados). O produto ativo é o **PWA** em `precificador-pwa/`.

## Produto ativo — PWA (`precificador-pwa/`)

- **Stack:** HTML/CSS/JS vanilla (ESM), IndexedDB, Service Worker e manifest PWA; sem framework/build.
- **Telas:** Início, wizard de Precificação em 3 etapas (`/precificar` → `/materiais` → `/trabalho`), Cadastros (`/cadastrar`), Histórico (`/historico`) e Configurações (`/config`).
- **Cadastros:** Compras, Insumos, Tipos de Roupa, Tamanhos e Padrões (Horas/Dificuldade), editados em bottom sheets.
- **Histórico:** filtros reais (Todos, Este Mês, Por Tipo, Faixa de Preço), editar/duplicar/excluir e exportação CSV com escaping.
- **Escopo do MVP:** sem controle de estoque/saída — apenas valor investido por insumo. Regras de preço em `docs/Regras de precificação.md`.

## Regras de preço (resumo)

```
Valor Unit. Aplicado = maior preço pago (ou último, conforme config)
MO = horas × valor_hora_base
Subtotal = (CI + MO) × fator_dificuldade
Margem Lucro % = régua (Fácil ≤1,0: 30% | Médio ≤1,5: 40% | Alto ≤99: 50%)
Preço Base = Subtotal × (1 + margem)
Preço Sugerido = MAX(Preço Base × (1 + margem extra), valor_min_peca)
Total = Preço Sugerido × quantidade
```

## Arquitetura (módulos)

| Módulo | Responsabilidade |
|---|---|
| `scripts/pricing.js` | Regras de preço puras (testável com `node --test`) |
| `scripts/domain.js` | Regras puras de cadastro e validação |
| `scripts/historico.js` | Ordenação, filtros e CSV do histórico (puro) |
| `scripts/state.js` | Estado reativo, IndexedDB, `recalculate()` |
| `scripts/wizard.js` | Lógica das 3 etapas de precificação |
| `scripts/cadastros.js` | UI dos cadastros em sheets |
| `scripts/app.js` | Bootstrap, seed, home, histórico, configurações, PWA/SW |
| `scripts/router.js`, `components.js` | Router por hash e componentes de UI |
| `styles/` | Tokens, design system, layout e tema Raízes Vivas |

## Testes e verificação

- `cd precificador-pwa && npm test` — testes unitários (`tests/pricing.test.mjs`, `tests/domain.test.mjs`, `tests/historico.test.mjs`).
- `cd precificador-pwa && npm run test:e2e` — roteiro E2E automatizado (`tests/e2e/fluxo.mjs`, requer dev server em `http://localhost:3000` e Edge/Chrome via `puppeteer-core`).

## Documentação relacionada

- `docs/Contexto geral.md` — contexto e regras de negócio.
- `docs/Regras de precificação.md` — fórmulas e régua de margem.
- `docs/DESIGN_SYSTEM.md` — design system (seção glassmorphism fora do escopo atual).
- `docs/PLANO_DE_MELHORIA.md` — roadmap de UX (executado no PWA).
- `CLAUDE.md` / `AGENTS.md` — guias para agentes.
- `docs/` e `precificador-pwa/` são as fontes ativas; a trilha Excel é apenas registro histórico.
