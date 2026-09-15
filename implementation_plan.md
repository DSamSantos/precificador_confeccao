# Implementation Plan

## Overview

Construir o MVP do **Precificador** — ferramenta de precificação para a costureira Danielle Corrêa — como um **workbook Excel (.xlsx) local**, gerado com a skill/CLI **officecli** (v1.0.143, já instalada nesta máquina) e verificável com **openpyxl**, com abas de dados "em segundo plano" (Insumos, Compras, Tipos, Tamanhos, Padronização) e abas-tela estilizadas (Registro de Compras, Configuração, Precificação), seguindo `docs/Contexto geral.md` e `AGENTS.md`.

Escopo do MVP (conforme o documento de contexto): **não** haverá controle de estoque nem saída de produtos — apenas registro do valor investido por insumo; o preço é formado por **insumos + mão de obra + margem de lucro**, com fator de dificuldade por (tipo × tamanho) e possibilidade de **preço sugerido** com margem extra. A geração via script mantém a estrutura reproduzível/versionável; o usuário final opera o arquivo gerado diretamente no Excel (uso offline, um PC). Documentação e interface em pt-BR.

## Types

Modelo de dados (abas do workbook gerado). Chaves estrangeiras são ligadas por nome + validação de dados (dropdown), mantendo o arquivo simples de editar.

**Config** (chave-valor, referenciada por fórmulas)
| Chave | Tipo | Default | Descrição |
|---|---|---|---|
| valor_hora_base | moeda R$ | 15,00 | Valor da hora de mão de obra |
| regra_valor_insumo | texto "maior"\|"ultimo" | "maior" | Valor aplicado por insumo: maior preço pago ou último |
| valor_min_peça | moeda R$ | 0,00 | Piso opcional por peça |

**ReguaMargem** (régua de margem de lucro por dificuldade)
| Nível | Fator Máx | Margem Lucro % |
|---|---|---|
| Fácil | 1,0 | 30% |
| Médio | 1,5 | 40% |
| Alto | 99 | 50% |

(Faixas abertas para ajuste da costureira; lookup aproximado pelo fator da peça.)

**Insumos** — `ID` (INS-001), `Nome`, `Categoria` (Tecido/ Linha/ Aviamento/ Elástico/ Outros), `Unidade` (m/ cm/ un/ g/ rolo), `Ativo` (S/N)
**Compras** — `ID` (COM-001), `Data`, `Insumo` (FK dropdown), `Quantidade` (>0), `Unidade` (auto), `Valor Total` (R$ ≥0), `Valor Unitário` (fórmula = Total/Qtd), `Fornecedor`, `Observação`
**Tipos** — `ID`, `Nome` (Ração/ Festa/ Santo), `Descrição`, `Ativo`
**Tamanhos** — `ID`, `Tamanho` (PP/ P/ M/ G/ GG), `Faixa Etária` (Bebê/ Criança/ Adulto/ Unissex), `Ordem`
**Padronizacao** — `ID`, `Tipo` (FK), `Tamanho` (FK), `Faixa Etária`, `Chave` (auxiliar `Tipo&"-"&Tamanho` para lookup), `Horas Estimadas` (≥0), `Fator Dificuldade` (≥1), `Observação`
**Precificacao** (tela) — seção *Parâmetros*: `Tipo`, `Tamanho`, `Qtd Peças`, `Margem Extra %`; tabela *Insumos da Peça* (1 linha por insumo): `Insumo`, `Qtd Usada/Peça`, `Unidade`, `Valor Unit. Aplicado` (auto), `Subtotal` (auto); seção *Cálculo*: `Custo Insumos`, `Horas Estimadas`, `Fator Dificuldade`, `Mão de Obra`, `Subtotal`, `Margem Lucro %` (auto), `Preço Base`, `Margem Extra %`, `Preço Sugerido`, `Total`
**Precos** (histórico/registro) — `ID`, `Data`, `Tipo`, `Tamanho`, `Faixa Etária`, `Qtd`, `Custo Insumos`, `Mão de Obra`, `Fator`, `Subtotal`, `Margem Lucro %`, `Preço Base`, `Margem Extra %`, `Preço Sugerido`, `Total`

Fórmula de preço (a registrar também em `docs/Regras de precificação.md`):
- **Valor Unit. Aplicado** = `MAXIFS(Compras.ValorUnitário; Compras.Insumo; insumo)` (ou último, conforme `regra_valor_insumo`)
- **Custo Insumos (CI)** = `SUMPRODUCT(QtdUsada; ValorUnitAplicado)` por peça
- **Mão de Obra (MO)** = `HorasEstimadas × valor_hora_base`
- **Subtotal** = `(CI + MO) × FatorDificuldade`
- **Preço Base (PB)** = `Subtotal × (1 + MargemLucro%)` (MargemLucro% via lookup na Régua pelo fator)
- **Preço Sugerido (PS)** = `PB × (1 + MargemExtra%)`
- **Total** = `PS × QtdPeças`

## Files

Novos arquivos:
- `c:\Users\Samuel Santos\Desktop\Precificador\requirements.txt` — dependências Python (openpyxl, pytest)
- `c:\Users\Samuel Santos\Desktop\Precificador\.gitignore` — ignorar `__pycache__/`, `.venv/`, `.pytest_cache/`
- `c:\Users\Samuel Santos\Desktop\Precificador\src\build_workbook.ps1` — script de build **primário**: orquestra comandos `officecli` (create/add/set por aba, fórmulas, data validation, estilos) → gera `Precificador.xlsx`
- `c:\Users\Samuel Santos\Desktop\Precificador\src\precificador_builder\__init__.py` — pacote (gerador alternativo/fallback + base de testes)
- `c:\Users\Samuel Santos\Desktop\Precificador\src\precificador_builder\model.py` — dataclasses do schema (fonte única do modelo de dados)
- `c:\Users\Samuel Santos\Desktop\Precificador\src\precificador_builder\seed.py` — dados iniciais (insumos, tipos, tamanhos, padronização, régua)
- `c:\Users\Samuel Santos\Desktop\Precificador\src\precificador_builder\builder.py` — geração com openpyxl (abas, fórmulas, validação de dados, estilos) — **fallback**
- `c:\Users\Samuel Santos\Desktop\Precificador\src\build_workbook.py` — entry point Python (`python src/build_workbook.py` → gera `Precificador.xlsx`) — **fallback**
- `c:\Users\Samuel Santos\Desktop\Precificador\tests\test_build_workbook.py` — testes do gerador
- `c:\Users\Samuel Santos\Desktop\Precificador\docs\Regras de precificação.md` — especificação das fórmulas e da régua de margem (fonte para consulta no Excel)
- `c:\Users\Samuel Santos\Desktop\Precificador\Precificador.xlsx` — artefato gerado (entregável de uso)

Arquivos existentes: sem alteração em `docs/Contexto geral.md` e `AGENTS.md`; `.obsidian/` não será tocado. Inicializar repositório git na raiz (hoje não versionado).

## Functions

**Fórmulas Excel (escritas pelo gerador nas células):**
- `Compras!Valor Unitário` (col. G): `=IF(F{linha}="","",IF(D{linha}>0,F{linha}/D{linha},""))` — guarda contra divisão por zero/vazio.
- `Precificacao` — Valor Unit. Aplicado da linha de insumo `k`: `=IFERROR(MAXIFS(Compras!$G:$G;Compras!$C:$C;$D{k});0)` (ou fórmula de último registro se `regra_valor_insumo=ultimo`).
- `Precificacao` — Subtotal da linha `k`: `=IF($D{k}="";"";E{k}*H{k})` (QtdUsada × ValorAplicado).
- `Precificacao` — Custo Insumos: `=SUM(I{linhas de insumo})`.
- `Precificacao` — Horas: `=IFERROR(XLOOKUP(Tipo&"-"&Tamanho;Padronizacao!$E:$E;Padronizacao!$F:$F);"")`.
- `Precificacao` — Fator: `=IFERROR(XLOOKUP(Tipo&"-"&Tamanho;Padronizacao!$E:$E;Padronizacao!$G:$G);1)`.
- `Precificacao` — Mão de Obra: `=Horas*valor_hora_base` (nome definido `VH_BASE`).
- `Precificacao` — Subtotal: `=(CustoInsumos+MaoObra)*Fator`.
- `Precificacao` — Margem Lucro %: `=IFERROR(INDEX(ReguaMargem!$C:$C;MATCH(Fator;ReguaMargem!$B:$B;1));0)` (aproximação por faixa).
- `Precificacao` — Preço Base: `=IF(Subtotal="";"";Subtotal*(1+MargemLucro%))`.
- `Precificacao` — Preço Sugerido: `=IF(PrecoBase="";"";PrecoBase*(1+MargemExtra%))`.
- `Precificacao` — Total: `=IF(PrecoSugerido="";"";PrecoSugerido*QtdPecas)`.

**Nomes definidos:** `VH_BASE`, `CUSTO_INSUMOS`, `FATOR`, `MARGEM_LUCRO`, `PRECO_BASE`, `PRECO_SUGERIDO` (apontando para as células de `Precificacao`) para fórmulas legíveis.

**Build primário (officecli):** `src/build_workbook.ps1` executa `officecli create Precificador.xlsx` e sequências de `officecli add/set` por aba; fórmulas escritas via `--prop` (ex. `--prop formula="=IF(...)"`) e nomes definidos via comandos de escopo do officecli; antes de gerar, carregar a skill especializada com `officecli load_skill excel`. **Build fallback (Python):** `main()` em `src/build_workbook.py` (CLI: `--output`, `--seed`) delegando a `WorkbookBuilder.build_all()`; helper `fmt_moeda()`/estilos para formatação pt-BR (R$ via número + máscara).

## Classes

Novas classes (não há código pré-existente a modificar/remover):
- `Insumo`, `Tipo`, `Tamanho`, `Padrao`, `Compra`, `Preco` — dataclasses em `model.py`; atributos conforme a seção Types; método `as_row()` devolvendo lista posicional; usadas pelo gerador openpyxl e como referência para os comandos officecli.
- `WorkbookBuilder` — em `builder.py` (gerador de **fallback**/openpyxl); recebe `Workbook`; métodos: `build_all()`, `_setup_config()`, `_build_insumos()`, `_build_tipos()`, `_build_tamanhos()`, `_build_padronizacao()`, `_build_compras()`, `_build_precificacao()`, `_build_precos()`, `_add_data_validations()` (dropdowns de Insumo/Tipo/Tamanho/Categoria/Unidade/Ativo), `_apply_styles()` (cabeçalhos em negrito, congelamento de painéis, largura de colunas), `_write_formulas()`, `_define_names()`.
- A implementação **primária** (officecli) usa funções de script no `build_workbook.ps1` (ex. `New-SheetFromSeed`, `Write-Formula`, `Add-Dropdown`) em vez de classes.

## Dependencies

Ferramentas do ecossistema já disponíveis nesta máquina (inventariado):
- **officecli 1.0.143** — CLI em `C:\Users\Samuel Santos\.local\bin\officecli.cmd`; **ferramenta primária** de geração do `.xlsx` (skill já disponível; carregar `officecli load_skill excel` antes de criar o arquivo).
- **Python 3.14.3 + openpyxl 3.1.5** — gerador de fallback e verificação estrutural (já instalados).
- **pytest** — a confirmar/instalar; usado nos testes do fallback.
- **MCPs/plugins configurados** (github-mcp, playwright-mcp, markitdown-mcp, vercel, figma, canva, atlassian; plugins Codex `spreadsheets`/`documents`/`pdf`) — em sua maioria **não necessários** nesta etapa local; `github-mcp` pode apoiar versionamento; `markitdown`/`spreadsheets` úteis apenas se houver conversão de planilha existente.
- Sem dependência de runtime para o usuário final; sem automação VBA no MVP (registro em `Precos` será por cópia manual de valores ou futura macro — decisão registrada no doc de regras).

## Testing

- Validação do arquivo gerado por officecli: `officecli view Precificador.xlsx` e `officecli dump --json` conferindo abas, cabeçalhos e fórmulas; `officecli validate` para checagens de integridade.
- `tests/test_build_workbook.py` (pytest): gerar o workbook (fallback openpyxl e/ou reabrir o gerado por officecli) e verificar: nomes das abas (`Config`, `ReguaMargem`, `Insumos`, `Compras`, `Tipos`, `Tamanhos`, `Padronizacao`, `Precificacao`, `Precos`); cabeçalhos de cada aba; contagem de linhas de seed (ex. 3 Tipos, 5 Tamanhos com faixas, N insumos); presença das fórmulas-chave (Valor Unitário em Compras; CI/MO/Subtotal/PB/PS/Total em Precificação); existência de data validations nos dropdowns; nomes definidos criados.
- Validação manual (checklist em `docs/Regras de precificação.md`): abrir `Precificador.xlsx` no Excel, conferir dropdowns, inserir uma compra exemplo, precificar uma peça exemplo e bater o resultado numérico esperado contra o cálculo da fórmula.
- Limitação conhecida: nem officecli nem openpyxl recalculam fórmulas no arquivo salvo; o Excel recalcula ao abrir. As verificações validam estrutura/strings de fórmula, não valores calculados.

## Implementation Order

1. `git init` + `.gitignore` + `requirements.txt`; confirmar `officecli --version` e Python.
2. Carregar a skill especializada: `officecli load_skill excel`; definir `model.py`/`seed.py` (modelo de dados único).
3. officecli — criar `Precificador.xlsx` com abas base: `Config`, `ReguaMargem`, `Insumos`, `Tipos`, `Tamanhos`.
4. officecli — `Padronizacao` e `Compras` (fórmula de Valor Unitário + data validations).
5. officecli — telas `Precificacao` (todas as fórmulas + nomes definidos) e `Precos`.
6. `src/build_workbook.ps1` — consolidar os comandos e executar → `Precificador.xlsx` na raiz.
7. Fallback/testes: `builder.py` + `src/build_workbook.py` (openpyxl) + `tests/test_build_workbook.py`; rodar pytest e corrigir.
8. Verificação: `officecli view/dump/validate` + abertura no Excel + conferir dropdowns/fórmulas.
9. `docs/Regras de precificação.md` — documentar fórmulas, régua e checklist de validação manual.