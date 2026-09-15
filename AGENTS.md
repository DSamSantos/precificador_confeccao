# AGENTS.md

Guia conciso para agentes de IA que trabalham neste projeto.

> Segue as boas práticas de AGENTS.md: curto, com insights que não estão duplicados em outros lugares e links para a fonte da verdade (`docs/`).

## Visão geral do projeto

- **Precificador**: ferramenta para precificar produtos de costura para **Danielle Corrêa**, costureira autônoma de uma casa de axé.
- Objetivo: controlar a compra de **insumos**, padronizar as peças (tipos, tamanhos, dificuldade) e formar o **preço** (preço base + preço sugerido).
- **Estado atual**: MVP implementado como workbook `Precificador.xlsx` gerado por
  script. `src/precificador_builder/seed.py` é a fonte única (modelo em
  `model.py`); build primário via officecli (`src/build_workbook.ps1` +
  `src/emit_officecli_ops.py`); fallback openpyxl (`src/build_workbook.py` +
  `builder.py`); regras em `docs/Regras de precificação.md`.

## Estrutura do repositório

- `docs/` — especificação, contexto e regras de negócio (versão da verdade);
  inclui `docs/Regras de precificação.md` (fórmulas implementadas + checklist).
- `src/` — geradores do workbook: fonte única em
  `src/precificador_builder/{model,seed}.py`; primário officecli
  (`src/build_workbook.ps1`, `src/emit_officecli_ops.py`); fallback openpyxl
  (`src/build_workbook.py`, `precificador_builder/builder.py`).
- `tests/` — `tests/test_build_workbook.py` (pytest, 6 testes de estrutura/paridade).
- `.obsidian/` — configuração do editor; **não editar**.

## Regras de trabalho para agentes

1. **Sempre ler `docs/Contexto geral.md` antes de propor mudanças de domínio** — é a fonte das regras de negócio.
2. **Idioma**: código, documentação e interfaces em **português (pt-BR)**.
3. Manter o rumo do MVP: dados em planilhas em segundo plano + telas de uso; sem inventar stack não acordada.
4. **Não** modelar estoque nem saída de produtos no MVP — hoje o controle é apenas do valor investido por item/insumo.
5. Usar a terminologia do domínio: **Insumo**, **Tipo de Roupa** (Ração | Festa | Santo), **Tamanho** (PP, P, M, G, GG; faixas etárias: bebê, criança, adulto), **Dificuldade/Tempo**, **Preço Base**, **Preço Sugerido**, **Margem de Lucro**, **Margem Extra**.

## Comandos

- Ambiente: `python -m venv .venv; .venv\Scripts\python -m pip install -r requirements.txt`
  (openpyxl + pytest).
- Build primário (officecli): `powershell -ExecutionPolicy Bypass -File .\src\build_workbook.ps1`
  → gera `Precificador.xlsx` na raiz (+ `officecli validate Precificador.xlsx`).
- Fallback (openpyxl): `.venv\Scripts\python src\build_workbook.py`
  → gera `Precificador_fallback.xlsx`.
- Testes: `$env:PYTHONPATH='src'; .venv\Scripts\python -m pytest tests -q`
  (6 testes) e `.venv\Scripts\python .build\_parity.py` (paridade primário × fallback).