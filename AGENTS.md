# AGENTS.md

Guia conciso para agentes de IA que trabalham neste projeto.

> Segue as boas práticas de AGENTS.md: curto, com insights que não estão duplicados em outros lugares e links para a fonte da verdade (`docs/`).

## Visão geral do projeto

- **Precificador**: ferramenta para precificar produtos de costura para **Danielle Corrêa**, costureira autônoma de uma casa de axé.
- Objetivo: controlar a compra de **insumos**, padronizar as peças (tipos, tamanhos, dificuldade) e formar o **preço** (preço base + preço sugerido).
- **Produto ativo**: PWA mobile-first em `precificador-pwa/` (HTML/CSS/JS vanilla, IndexedDB, Service Worker, offline-first). Dados de seed em `precificador-pwa/scripts/app.js` (`SEED_DATA`).
- **Legado (descontinuado)**: trilha Excel em `src/` + `tests/` + `Precificador*.xlsx`. Não atualizar, não gerar builds, não rodar testes dessa trilha.

## Estrutura do repositório

- `docs/` — contexto e regras de negócio (versão da verdade): `docs/Contexto geral.md`, `docs/Regras de precificação.md`, `docs/DESIGN_SYSTEM.md`, `docs/PLANO_DE_MELHORIA.md`.
- `precificador-pwa/` — aplicação PWA:
  - `index.html` — telas (Início, wizard 3 etapas, Cadastros, Histórico, Configurações).
  - `scripts/state.js` — estado reativo + IndexedDB + persistência.
  - `scripts/pricing.js` — regras de preço puras (testadas com `node --test`).
  - `scripts/domain.js` — regras puras de cadastro (compras, insumos, tipos, tamanhos, padrões).
  - `scripts/historico.js` — ordenação, filtros e exportação CSV do histórico (puro).
  - `scripts/wizard.js` — lógica das 3 etapas de precificação.
  - `scripts/cadastros.js` — UI de Compras, Insumos, Tipos, Tamanhos e Padrões (em sheets).
  - `scripts/app.js` — bootstrap, seed data, home, histórico, configurações, PWA/SW.
  - `scripts/router.js` — router por hash com transições de tela.
  - `scripts/components.js` — toast, sheet, loading, formatadores, `escapeHtml`.
  - `styles/` — `tokens.css`, `components.css`, `layout.css`, `main.css`, `tokens-raizes-vivas.css` (tema via `data-theme="raizes-vivas"`).
  - `sw.js`, `manifest.json`, `icons/`.
  - `tests/` — testes unitários (`pricing`, `domain`, `historico`) + `tests/e2e/fluxo.mjs`.
- `src/`, `tests/` — **legado Excel congelado** (não alterar).
- `.obsidian/` — configuração do editor; **não editar**.

## Regras de trabalho para agentes

1. **Sempre ler `docs/Contexto geral.md` antes de propor mudanças de domínio** — é a fonte das regras de negócio.
2. **Idioma**: código, documentação e interfaces em **português (pt-BR)**.
3. **Dirigir o PWA**, não a planilha. Sem inventar stack não acordada (vanilla JS/CSS + IndexedDB; sem framework).
4. **Não** modelar estoque nem saída de produtos no MVP — o controle é apenas do valor investido por item/insumo.
5. Usar a terminologia do domínio: **Insumo**, **Tipo de Roupa** (Ração | Festa | Santo), **Tamanho** (PP, P, M, G, GG; faixas etárias: bebê, criança, adulto), **Dificuldade/Tempo**, **Preço Base**, **Preço Sugerido**, **Margem de Lucro**, **Margem Extra**.
6. **Direção visual acordada**: design system atual (`card`, `btn`, `input-field`, `number-stepper`, `sheet`, `toast` de `styles/components.css` + `tokens.css`). Não usar classes `glass-*` / `btn-glass*`.
7. **Regra de preço**: `Valor Unit. Aplicado` = maior preço pago (ou último, conforme config); `MO = horas × valor_hora_base`; `Subtotal = (CI + MO) × fator`; `Margem Lucro %` pela régua (`Fácil ≤1,0: 30%`, `Médio ≤1,5: 40%`, `Alto ≤99: 50%`); `Preço Base = Subtotal × (1 + margem)`; `Preço Sugerido = MAX(PB × (1 + margem extra), valor_min_peca)`; `Total = PS × qtd`. Detalhes em `docs/Regras de precificação.md`.

## Comandos

- PWA (dev): `cd precificador-pwa; npm run dev` → `http://localhost:3000` (`npx serve . -p 3000`).
- PWA (ícones): `cd precificador-pwa; npm run build:icons` (requer Chrome).
- PWA (testes): `cd precificador-pwa; npm test` (unitários com `node --test`).
- PWA (E2E): com o dev server rodando, `cd precificador-pwa; npm run test:e2e` (Puppeteer-core + Edge/Chrome; `BROWSER_PATH` opcional).
- Legado Excel: **não executar**.
