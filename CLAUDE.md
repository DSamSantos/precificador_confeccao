# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Precificador da Danielle** — A pricing calculator for handmade clothing/accessories, designed for **Danielle Corrêa**, an autonomous seamstress from a house of axé (Afro-Brazilian religion). The tool handles fabric purchase tracking, piece standardization (types, sizes, difficulty), cost allocation, profit margin definition, and final pricing — all optimized for mobile phone use.

### Dual Implementation Tracks
1. **Excel MVP (current)** — `src/precificador_builder/` generates `Precificador.xlsx` via officecli (primary) or openpyxl (fallback)
2. **PWA Mobile-First (in progress)** — `precificador-pwa/` vanilla JS/HTML/CSS PWA with IndexedDB, Service Worker, offline-first

---

## Commands

### Excel Builder (Primary Track)
```bash
# Setup
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt

# Build primary (officecli) — requires officecli installed
powershell -ExecutionPolicy Bypass -File src/build_workbook.ps1
# → generates Precificador.xlsx in root

# Build fallback (openpyxl)
.venv\Scripts\python src/build_workbook.py
# → generates Precificador_fallback.xlsx

# Tests
$env:PYTHONPATH='src'; .venv\Scripts\python -m pytest tests -q
# 6 tests (structure/parity)
```

### PWA Development (Mobile Track)
```bash
cd precificador-pwa
npm install
npm run dev          # serve at localhost:3000
npm run build:icons  # generate PWA icons from logo.svg (requires Chrome)
```

---

## Architecture

### Excel Track (`src/precificador_builder/`)
| File | Purpose |
|------|---------|
| `model.py` | Dataclasses: `Insumo`, `Tipo`, `Tamanho`, `Padrao`, `Compra`, `Preco` — **single source of truth** |
| `seed.py` | All initial data + design tokens (colors, spacing, typography, formulas, dropdowns, named ranges) |
| `builder.py` | openpyxl fallback generator — creates workbook with 9 sheets, formulas, validations, styles |
| `emit_officecli_ops.py` | Emits officecli batch commands (JSON chunks) for primary build |
| `build_workbook.ps1` | PowerShell orchestrator for officecli build |

**Generated Workbook Sheets (9):** `Config`, `ReguaMargem`, `Insumos`, `Compras`, `Tipos`, `Tamanhos`, `Padronizacao`, `Precificacao`, `Precos`

### PWA Track (`precificador-pwa/`)
```
precificador-pwa/
├── index.html          # Wizard 3-step: Tipo/Tamanho/Qtd → Materiais → Trabalho/Lucro
├── manifest.json       # PWA config (standalone, portrait, shortcuts)
├── sw.js               # Service Worker (cache-first static, network-first HTML)
├── styles/
│   ├── tokens.css      # CSS custom properties (colors, spacing, typography, dark mode)
│   ├── components.css  # Button, Input, Select, Card, Stepper, Sheet, Toast, Table
│   ├── layout.css      # Container, flex/grid utils, safe areas, screen transitions
│   └── main.css        # Imports + Google Fonts (Merriweather/Lora + Segoe UI)
├── scripts/
│   ├── state.js        # IndexedDB wrapper + Proxy reactive state + auto-save
│   ├── wizard.js       # 3-step wizard logic + price preview
│   ├── router.js       # Hash router with slide transitions
│   ├── components.js   # Toast, Sheet, formatters, vibrate, share
│   └── app.js          # Bootstrap, seed data, PWA install prompt
└── icons/              # logo.svg + README for icon generation
```

---

## Domain Rules (from `docs/Regras de precificação.md`)

### Price Formula
```
Valor Unit. Aplicado = MAXIFS(Compras.ValorUnitário; Compras.Insumo; insumo)  # or last value per config
Custo Insumos (CI) = Σ(qtd × valor aplicado)
Mão de Obra (MO) = HORAS_ESTIMADAS × VH_BASE (R$ 15,00 default)
Horas & Fator from Padronizacao by key TIPO-TAMANHO
Subtotal = (CI + MO) × FATOR
Margem Lucro % = lookup in ReguaMargem by FATOR (approximate match)
Preço Base (PB) = SUBTOTAL × (1 + MARGEM_LUCRO)
Preço Sugerido (PS) = MAX(PB × (1 + MARGEM_EXTRA); VALOR_MIN_PECA)
Total = PS × QTD_PECAS
```

### Regua de Margem
| Nível | Fator Máx | Margem Lucro % |
|-------|-----------|----------------|
| Fácil | 1.0 | 30% |
| Médio | 1.5 | 40% |
| Alto | 99 | 50% |

### Business Rules
- **No inventory/stock control** — only tracks investment value per input
- **Default: highest price paid** per input (protects margin)
- `Precos` sheet filled by manual copy (no VBA in MVP)
- Dropdowns (data validation) on: Insumos (Categoria/Unidade/Ativo), Compras.Insumo, Padronizacao (Tipo/Tamanho), Precificacao, Precos

---

## Design System ("Axé" — `docs/DESIGN_SYSTEM.md`)

### Cultural Identity
- **User**: Danielle, non-tech, Android phone, house of axé
- **Products**: Ração (simple, white), Festa (detailed), Santo (refined, for medium)
- **Colors**: Terracotta (earth/clay), Verde-folha (Oxóssi/nature), Ocre-dourado (Oxum/wealth), Azul-índigo (Iemanjá/protection)
- **Typography**: Merriweather/Lora (display, serif) + Segoe UI system stack (UI)

### Key Tokens (CSS Custom Properties)
```css
/* Colors */
--color-brand-500: #C45A2A;     /* Primary terracotta */
--color-success-500: #2A6B4F;   /* Green-folha */
--color-warning-500: #D4A537;   /* Ocre-dourado */
--color-error-500: #B83B3B;     /* Earth red */
--color-info-500: #3B4A7A;      /* Indigo */

/* Spacing (4px base) */
--space-4: 1rem;  /* 16px base */

/* Touch targets */
--touch-target-comfort: 48px;   /* Mobile default */
--touch-target-large: 56px;     /* Primary actions */
```

### Components
- **Button**: 5 variants (primary, secondary, ghost, destructive, success) × 4 sizes
- **Input/Select**: Floating labels, native `<select>` on mobile <480px
- **Number Stepper**: −/+ buttons, keyboard accessible, aria-labeled
- **Card**: 4 variants (elevated, outlined, filled, interactive)
- **Stepper**: 3-step wizard with slide transitions
- **Bottom Sheet**: Native mobile feel, drag handle, safe-area aware
- **Toast**: Non-blocking, safe-area bottom, auto-dismiss
- **Table**: Responsive (cards on mobile, table on tablet+)

---

## Key Files to Understand First

| File | Why |
|------|-----|
| `docs/Contexto geral.md` | Business context, user persona, domain rules |
| `docs/Regras de precificação.md` | Exact formulas, margins, validation checklist |
| `docs/DESIGN_SYSTEM.md` | Complete design tokens + component specs |
| `docs/PLANO_DE_MELHORIA.md` | UX overhaul plan (3-phase wizard, dashboard, unified cadastros) |
| `src/precificador_builder/seed.py` | Single source of truth for data + Excel formulas + UI specs |
| `precificador-pwa/scripts/state.js` | Reactive state + IndexedDB + auto-save |
| `precificador-pwa/scripts/wizard.js` | 3-step pricing wizard logic |

---

## Development Workflow

### Adding New Insumo/Tipo/Tamanho
1. Edit `src/precificador_builder/seed.py` → `SEED_INSUMOS`, `SEED_TIPOS`, `SEED_TAMANHOS`
2. Run build: `powershell -ExecutionPolicy Bypass -File src/build_workbook.ps1`
3. For PWA: Edit `precificador-pwa/scripts/app.js` → `SEED_DATA`

### Modifying Price Formula
1. Update formula in `seed.py` → `FORMULA_*` constants
2. Update `builder.py` corresponding `_write_formulas()` method
3. Update `emit_officecli_ops.py` formula emission
4. For PWA: Update `wizard.js` `recalculate()` function

### Running Tests
```bash
$env:PYTHONPATH='src'; .venv\Scripts\python -m pytest tests -q
# Tests: sheet names/order, hidden sheets, headers, seed counts, formulas, validations, named ranges, parity
```

---

## Constraints & Guardrails

1. **Language**: All code, docs, UI in **Portuguese (pt-BR)**
2. **No inventory/stock** — MVP only tracks investment value
3. **Mobile-first** — Touch targets ≥44px, native select <480px, bottom sheets
4. **Offline-first PWA** — Service Worker + IndexedDB, auto-save on every input
5. **Accessibility** — WCAG AA contrast, focus rings, reduced motion, safe areas
6. **Single source of truth** — `seed.py` for Excel; `SEED_DATA` in `app.js` for PWA
7. **Cultural sensitivity** — Axé/afro-brazilian identity reflected in colors, naming, tone

---

## Current Status (Dec 2026)

| Track | Status |
|-------|--------|
| Excel MVP | ✅ Complete — 9 sheets, formulas, dropdowns, named ranges, tests passing |
| PWA Base | ✅ Complete — Design system, wizard 3-step, state, router, SW, manifest |
| PWA Icons | ⏳ Pending — `npm run build:icons` needs Chrome |
| Cadastros/Histórico/Config screens | 🔄 Next phase |

---

## Key Contacts / References

- **User**: Danielle Corrêa (seamstress, house of axé)
- **Repo**: https://github.com/DSamSantos/precificador_confeccao
- **Design refs**: Shopify Polaris, Material 3, Apple HIG, Microsoft Fluent 2
- **WCAG 2.1 AA** baseline for accessibility