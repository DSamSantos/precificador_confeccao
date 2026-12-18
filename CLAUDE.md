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
npm run build:icons  # gera ícones PWA a partir de icons/logo.svg (requer Chrome)
# npm test           # placeholder — testes ainda não configurados
```

## Arquitetura do PWA

```
precificador-pwa/
├── index.html          # Telas: Início, wizard 3 etapas, Cadastros, Histórico, Configurações
├── manifest.json       # PWA (standalone, portrait, shortcuts)
├── sw.js               # Service Worker (cache-first estáticos, network-first HTML)
├── styles/
│   ├── tokens.css      # Custom properties (cores, spacing, tipografia)
│   ├── components.css  # card, btn, input-field, number-stepper, sheet, toast, data-table
│   ├── layout.css      # container, utilitários, transições de tela
│   ├── main.css        # imports + fontes
│   └── tokens-raizes-vivas.css  # tema alternativo (ainda não importado)
└── scripts/
    ├── state.js        # IndexedDB + estado + recalculate + persistência
    ├── wizard.js       # Lógica das 3 etapas de precificação
    ├── router.js       # Hash router com transições
    ├── components.js   # Toast, sheet, loading, formatadores, vibrate
    └── app.js          # Bootstrap, SEED_DATA, home, histórico, config, PWA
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
- Tema alternativo "Raízes Vivas": `styles/tokens-raizes-vivas.css` (precisa de integração via `data-theme`).

## Estado atual (dez/2026)

| Item | Status |
|------|--------|
| Excel (legado) | 🧊 Congelado/descontinuado |
| PWA — boot | 🔴 Quebrado (erro de link em `state.js`; plano de recuperação em execução) |
| PWA — wizard/home/histórico/config | 🟡 Parcial — lógica presente, bugs de integração |
| PWA — Cadastros/Compras | 🔴 Placeholder ("Em desenvolvimento") |
| PWA — ícones/manifest | 🟡 Faltam PNGs dos ícones; shortcuts com URL a corrigir |
| PWA — testes | 🔴 Não configurados |

Plano de recuperação: `C:\Users\santo\.opencode\plan\plano-recuperacao-pwa.md`.

## Arquivos-chave

| Arquivo | Por quê |
|---|---|
| `docs/Contexto geral.md` | Contexto e regras de negócio |
| `docs/Regras de precificação.md` | Fórmulas e régua de margem |
| `docs/DESIGN_SYSTEM.md` | Tokens e componentes (inclui seção glassmorphism — fora do escopo atual) |
| `docs/PLANO_DE_MELHORIA.md` | Roadmap de UX |
| `precificador-pwa/scripts/state.js` | Estado + IndexedDB |
| `precificador-pwa/scripts/wizard.js` | Lógica de precificação |
| `precificador-pwa/scripts/app.js` | Seed data + telas |
| `precificador-pwa/index.html` | Markup das telas |

## Guardrails

1. Idioma: código, docs e UI em **pt-BR**.
2. Sem estoque/saída de produtos.
3. Mobile-first e offline-first (SW + IndexedDB).
4. Acessibilidade WCAG AA.
5. Sem framework/stack nova: vanilla JS/CSS + IndexedDB.
6. Não mexer na trilha Excel legada.
