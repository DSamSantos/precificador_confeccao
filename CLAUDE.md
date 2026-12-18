# CLAUDE.md

Guia para agentes que trabalham no código deste repositório.

## Visão geral

**Precificador da Danielle** — calculadora de preços para peças de costura feitas por **Danielle Corrêa**, costureira autônoma de uma casa de axé. Produtos: roupas de **Ração**, **Festa** e **Santo**. A ferramenta cobre compras de insumos, padronização das peças (tipo × tamanho → horas e fator), margem de lucro, preço base e preço sugerido. Otimizada para celular Android, uso offline.

- **Produto ativo:** PWA mobile-first em `precificador-pwa/` (HTML/CSS/JS vanilla, IndexedDB, Service Worker).
- **Legado descontinuado:** trilha Excel (`src/`, `tests/`, `Precificador*.xlsx`). Congelada — não alterar nem executar.

## Comandos

```bash
cd precificador-pwa
npm run dev          # http://localhost:3000 (npx serve . -p 3000)
npm test             # testes unitários (node --test tests/) — pricing, domain, historico
npm run test:e2e     # E2E com Edge/Chrome via puppeteer-core (requer dev server)
npm run build:icons  # gera ícones PWA a partir de icons/logo.svg (requer Chrome)
```

## Arquitetura do PWA

```
precificador-pwa/
├── index.html          # Telas: Início, wizard 3 etapas, Cadastros, Histórico, Configurações
├── manifest.json       # PWA (standalone, portrait, shortcuts)
├── sw.js               # Service Worker (cache-first estáticos, network-first HTML)
├── styles/
│   ├── tokens.css      # Custom properties (cores, spacing, tipografia, dark mode)
│   ├── components.css  # card, btn, input-field, number-stepper, sheet, toast, data-table
│   ├── layout.css      # container, utilitários, transições de tela
│   ├── main.css        # imports + fontes
│   └── tokens-raizes-vivas.css  # tema alternativo via [data-theme="raizes-vivas"]
├── scripts/
│   ├── state.js        # IndexedDB + estado + recalculate + persistência
│   ├── pricing.js      # Regras de preço puras (testável em node --test)
│   ├── domain.js       # Regras de cadastro puras (compras, insumos, tipos, tamanhos, padrões)
│   ├── historico.js    # Ordenação, filtros e CSV do histórico (puro)
│   ├── wizard.js       # Lógica das 3 etapas de precificação
│   ├── cadastros.js    # UI de Compras/Insumos/Tipos/Tamanhos/Padrões em sheets
│   ├── router.js       # Hash router com transições
│   ├── components.js   # Toast, sheet, loading, formatadores, escapeHtml, vibrate
│   └── app.js          # Bootstrap, SEED_DATA, home, histórico, config, PWA
└── tests/
    ├── pricing.test.mjs
    ├── domain.test.mjs
    ├── historico.test.mjs
    └── e2e/fluxo.mjs   # Roteiro E2E automatizado
```

**Telas/rotas:** `/inicio`, `/precificar` (etapa 1), `/materiais` (etapa 2), `/trabalho` (etapa 3), `/cadastrar`, `/historico`, `/config`.

## Regras de domínio (ver `docs/Regras de precificação.md`)

```
Valor Unit. Aplicado = MAX(preço pago) por insumo   (ou último, conforme config)
Custo Insumos (CI)   = Σ(qtd × valor aplicado)
Mão de Obra (MO)     = horas_estimadas × valor_hora_base (default R$ 15,00)
Fator                = Padronizacao[chave "Tipo-Tamanho"].fator_dificuldade
Subtotal             = (CI + MO) × Fator
Margem Lucro %       = régua por Fator: Fácil ≤1,0 → 30% | Médio ≤1,5 → 40% | Alto ≤99 → 50%
Preço Base (PB)      = Subtotal × (1 + Margem Lucro %)
Preço Sugerido (PS)  = MAX(PB × (1 + Margem Extra); valor_min_peca)
Total                = PS × Quantidade
```

- **Sem controle de estoque** — apenas valor investido por insumo.
- Regra padrão de valor aplicado: **maior preço pago** (protege a margem).
- `docs/Contexto geral.md` é a fonte das regras de negócio.

## Design System

- **Direção acordada:** usar o design system existente em `styles/components.css` + `tokens.css` (`card`, `btn`, `input-field`, `number-stepper`, `sheet`, `toast`, `data-table`). **Não** usar classes `glass-*`/`btn-glass*` (redesign glassmorphism abandonado).
- Paleta "Axé": terracota (`--color-brand-500: #C45A2A`), verde-folha (`--color-success-500`), ocre (`--color-warning-500`), índigo (`--color-info-500`).
- Mobile-first: alvos de toque ≥44px, foco visível, `prefers-reduced-motion`, safe areas, contraste WCAG AA.
- Tema alternativo "Raízes Vivas": `styles/tokens-raizes-vivas.css`, aplicado via `data-theme="raizes-vivas"` no `<html>` (selecionável em Configurações).

## Estado atual (dez/2026)

| Item | Status |
|------|--------|
| Excel (legado) | 🧊 Congelado/descontinuado |
| PWA — boot e reatividade | ✅ Funcionando (estado reativo + IndexedDB) |
| PWA — wizard/home/histórico/config | ✅ Completo (filtros reais no Histórico, CSV escapado) |
| PWA — Cadastros/Compras | ✅ Compras, Insumos, Tipos, Tamanhos e Padrões em sheets |
| PWA — UI/tema/ícones/manifest | ✅ Design system, tema Raízes Vivas, dark mode, ícones PNG, shortcuts |
| PWA — testes | ✅ `npm test` (pricing/domain/histórico) + `npm run test:e2e` |

Plano de recuperação (concluído): `C:\Users\santo\.opencode\plan\plano-recuperacao-pwa.md`.

## Arquivos-chave

| Arquivo | Por quê |
|---|---|
| `docs/Contexto geral.md` | Contexto e regras de negócio |
| `docs/Regras de precificação.md` | Fórmulas e régua de margem |
| `docs/DESIGN_SYSTEM.md` | Tokens e componentes (inclui seção glassmorphism — fora do escopo atual) |
| `docs/PLANO_DE_MELHORIA.md` | Roadmap de UX |
| `precificador-pwa/scripts/state.js` | Estado + IndexedDB |
| `precificador-pwa/scripts/pricing.js` | Regras de preço puras |
| `precificador-pwa/scripts/domain.js` | Regras de cadastro puras |
| `precificador-pwa/scripts/historico.js` | Filtros e CSV do histórico |
| `precificador-pwa/scripts/wizard.js` | Lógica de precificação |
| `precificador-pwa/scripts/cadastros.js` | UI dos cadastros |
| `precificador-pwa/scripts/app.js` | Seed data + telas |
| `precificador-pwa/index.html` | Markup das telas |

## Guardrails

1. Idioma: código, docs e UI em **pt-BR**.
2. Sem estoque/saída de produtos.
3. Mobile-first e offline-first (SW + IndexedDB).
4. Acessibilidade WCAG AA.
5. Sem framework/stack nova: vanilla JS/CSS + IndexedDB.
6. Não mexer na trilha Excel legada.
