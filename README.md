# Precificador da Danielle — PWA v0

Aplicação web progressiva (PWA) para precificação de peças de costura, desenvolvida para **Danielle Corrêa**, costureira autônoma de uma casa de axé.

## 🎯 Objetivo

Controlar a compra de **insumos**, padronizar as peças (tipos, tamanhos, dificuldade) e formar o **preço** (preço base + preço sugerido) de forma offline-first, mobile-first.

## ✨ Funcionalidades

- **Wizard de precificação em 3 etapas**: O que vou fazer → Materiais → Trabalho e Lucro
- **Cadastros**: Compras, Insumos, Tipos de Roupa (Ração/Festa/Santo), Tamanhos (PP–GG com faixas etárias), Padrões (horas/dificuldade por Tipo×Tamanho)
- **Histórico** com filtros (mês, tipo, faixa de preço) e exportação CSV
- **Configurações**: Tema visual (Axé Original / Raízes Vivas), modo de cor (Auto/Claro/Escuro), parâmetros de hora/regra de valor/margem
- **PWA completo**: Service Worker offline-first, instalável, manifest com shortcuts
- **Design System Mistral**: Tipografia Lora + Inter, cartões flat com hairlines, sunset stripe, alvos ≥44px, contraste AA, dark mode nativo

## 🛠 Stack Tecnológica

- **Frontend**: HTML5 + CSS3 (Custom Properties) + JavaScript Vanilla (ES Modules)
- **Estado**: Proxy reativo + IndexedDB (auto-save com debounce)
- **Regras de negócio**: Módulos puros (`pricing.js`, `domain.js`, `historico.js`) testáveis com `node --test`
- **PWA**: `manifest.json`, `sw.js` (cache-first, v1.5.0), ícones gerados a partir de `logo.jpg`
- **Testes**: 30 unitários (`node --test`) + 11 E2E (`puppeteer-core` + Edge/Chrome)
- **Sem dependências externas** (exceto fontes Google Fonts)

## 🚀 Como rodar

```bash
cd precificador-pwa

# Desenvolvimento (http://localhost:3000)
npm run dev

# Testes unitários
npm test

# Testes E2E (requer dev server rodando)
npm run test:e2e

# Gerar ícones PWA a partir de logo.jpg
npm run build:icons
```

## 📁 Estrutura

```
precificador-pwa/
├── index.html              # Telas (Início, Wizard 3 etapas, Cadastros, Histórico, Config)
├── logo.jpg                # Logo fonte única
├── manifest.json           # PWA manifest
├── sw.js                   # Service Worker v1.5.0
├── icons/                  # PNGs, favicons, apple-touch, maskable, shortcuts
├── screenshots/            # mobile-1.png (375×812), desktop-1.png (1280×720)
├── styles/
│   ├── tokens.css          # Design tokens (Mistral AI palette)
│   ├── components.css      # Componentes (btn, input, card, stepper, sheet, toast, table)
│   ├── layout.css          # Grid, flex, container, safe-area, utilities
│   ├── main.css            # Imports + overrides app
│   └── tokens-raizes-vivas.css  # Tema alternativo
├── scripts/
│   ├── state.js            # Estado reativo + IndexedDB + auto-save
│   ├── pricing.js          # Regras de preço puras
│   ├── domain.js           # Regras de cadastro puras
│   ├── historico.js        # Filtros/CSV do histórico (puro)
│   ├── wizard.js           # Lógica das 3 etapas
│   ├── cadastros.js        # UI de cadastros em bottom sheets
│   ├── app.js              # Bootstrap, seed, home, histórico, config, PWA/SW
│   ├── router.js           # Router por hash com transições
│   └── components.js       # Toast, sheet, loading, formatters, escapeHtml
├── tests/
│   ├── pricing.test.mjs    # 8 testes
│   ├── domain.test.mjs     # 11 testes
│   ├── historico.test.mjs  # 11 testes
│   └── e2e/fluxo.mjs       # 11 verificações E2E
```

## 📋 Regras de Preço

```
Valor Unit. Aplicado = maior preço pago (ou último, conforme config)
MO = horas × valor_hora_base
Subtotal = (CI + MO) × fator
Margem Lucro % pela régua: Fácil ≤1,0: 30% | Médio ≤1,5: 40% | Alto ≤99: 50%
Preço Base = Subtotal × (1 + margem)
Preço Sugerido = MAX(PB × (1 + margem extra), valor_min_peca)
Total = PS × qtd
```

## 🎨 Design System

- **Cores**: Mistral AI palette (terracota, creme, sunset gradient)
- **Tipografia**: Display serif (Lora fallback de PP Editorial Old) + UI sans (Inter)
- **Componentes**: `card`, `btn`, `input-field`, `number-stepper`, `sheet`, `toast`, `data-table`
- **Acessibilidade**: WCAG AA, foco visível, `aria-label`, `prefers-reduced-motion`, `prefers-contrast: high`, safe-area
- **Touch targets**: Mínimo 44px, conforto 48px, primário 56px

## 📦 Publicação

- **GitHub Pages** + **GitHub Actions** via `gh`
- **Repo**: `DSamSantos/precificador_confeccao`
- **Branch**: `fix/pwa-recovery`
- **Requer**: Gates G1 (validação visual) + G2 (autorização de deploy)

## 📝 Licença

Projeto interno para uso da Danielle Corrêa. Não licenciado para distribuição pública.