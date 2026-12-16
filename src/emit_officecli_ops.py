"""Emissor de comandos batch do officecli a partir do seed (fonte única).

Gera `.build/chunk_XX.json` (arrays JSON consumidos por `officecli batch`).
Uso: python src/emit_officecli_ops.py
"""

from __future__ import annotations
import json
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from precificador_builder import seed


def col(n: int) -> str:
    """Índice 1-based → letra de coluna (1→A, 27→AA)."""
    s = ""
    while n:
        n, r = divmod(n - 1, 26)
        s = chr(65 + r) + s
    return s


def date_serial(value: str) -> float:
    """Data ISO → número de série do Excel (base 1899-12-30)."""
    return float((datetime.strptime(value, "%Y-%m-%d") - datetime(1899, 12, 30)).days)


def set_cell(sheet: str, ref: str, **props) -> dict:
    return {"command": "set", "path": f"/{sheet}/{ref}", "props": props}


def add_validation(sheet: str, ref: str, kind: str, source: str) -> dict:
    return {"command": "add", "parent": f"/{sheet}", "type": "validation", "props": {
        "type": "list", "ref": ref, "formula1": source,
        "allowBlank": "true", "showError": "true", "showInput": "true",
        "errorStyle": "stop", "errorTitle": "Valor inválido",
        "error": "Escolha um valor da lista.",
        "promptTitle": "Selecione", "prompt": "Escolha um valor da lista.",
    }}


def add_sheet_props(ops: list) -> None:
    """Cria abas e define propriedades (cor da aba, VeryHidden para técnicas)."""
    abas_visiveis = {"Inicio", "Precificar", "Cadastros", "Historico", "Configuracoes"}
    abas_tecnicas = {"ReguaMargem", "Insumos", "Compras", "Tipos", "Tamanhos", "Padronizacao", "Precos"}

    for name in seed.SHEET_ORDER:
        props = {"name": name, "tabColor": seed.SHEET_META[name]["tab"]}
        if name in abas_tecnicas:
            props["state"] = "veryHidden"
        ops.append({"command": "add", "parent": "/", "type": "sheet", "props": props})
    ops.append({"command": "remove", "path": "/Sheet1"})


def add_data_sheets(ops: list) -> None:
    """Abas de dados técnicos: cabeçalho, largura/formato por coluna, freeze."""
    for name in seed.SHEET_ORDER:
        # Pula abas visuais com estrutura customizada
        if name in ("Inicio", "Precificar", "Cadastros", "Configuracoes"):
            continue
        meta = seed.SHEET_META[name]
        for j, (label, width, fmt) in enumerate(meta["headers"], start=1):
            letter = col(j)
            ops.append(set_cell(name, f"{letter}1", value=label, bold="true",
                                **{"font.color": seed.COR_TEXTO_BRANCO},
                                fill=seed.COR_HEADER))
            props = {"width": width}
            if fmt:
                props["numberformat"] = fmt
            ops.append({"command": "set", "path": f"/{name}/col[{letter}]", "props": props})
        ops.append({"command": "set", "path": f"/{name}",
                    "props": {"freeze": meta["freeze"]}})


def build_ops() -> list:
    ops: list = []

    # 1. Criar abas
    add_sheet_props(ops)

    # 2. Abas de dados técnicos
    add_data_sheets(ops)

    # 3. Régua de margem (técnica)
    for i, (nivel, fator, margem) in enumerate(seed.REGUA_MARGEM):
        r = i + 2
        ops.append(set_cell("ReguaMargem", f"A{r}", value=nivel))
        ops.append(set_cell("ReguaMargem", f"B{r}", value=fator))
        ops.append(set_cell("ReguaMargem", f"C{r}", value=margem))

    # 5. Insumos (técnica)
    for i, item in enumerate(seed.SEED_INSUMOS):
        r = i + 2
        for j, val in enumerate(item.as_row(), start=1):
            ops.append(set_cell("Insumos", f"{col(j)}{r}", value=val))

    # 6. Compras (técnica)
    for i, item in enumerate(seed.SEED_COMPRAS):
        r = i + 2
        ops.append(set_cell("Compras", f"A{r}", value=item.id))
        ops.append(set_cell("Compras", f"B{r}", value=date_serial(item.data)))
        ops.append(set_cell("Compras", f"C{r}", value=item.insumo))
        ops.append(set_cell("Compras", f"D{r}", value=item.quantidade))
        ops.append(set_cell("Compras", f"E{r}",
                            formula=seed.FORMULA_COMPRA_UNIDADE.format(r=r)))
        ops.append(set_cell("Compras", f"F{r}", value=item.valor_total))
        ops.append(set_cell("Compras", f"G{r}",
                            formula=seed.FORMULA_COMPRA_VALOR_UNIT.format(r=r)))
        ops.append(set_cell("Compras", f"H{r}", value=item.fornecedor))
        ops.append(set_cell("Compras", f"I{r}", value=item.observacao))

    # 7. Tipos / Tamanhos (técnicas)
    for i, item in enumerate(seed.SEED_TIPOS):
        r = i + 2
        for j, val in enumerate(item.as_row(), start=1):
            ops.append(set_cell("Tipos", f"{col(j)}{r}", value=val))
    for i, item in enumerate(seed.SEED_TAMANHOS):
        r = i + 2
        for j, val in enumerate(item.as_row(), start=1):
            ops.append(set_cell("Tamanhos", f"{col(j)}{r}", value=val))

    # 8. Padronização (técnica)
    for i, item in enumerate(seed.SEED_PADRONIZACAO):
        r = i + 2
        ops.append(set_cell("Padronizacao", f"A{r}", value=item.id))
        ops.append(set_cell("Padronizacao", f"B{r}", value=item.tipo))
        ops.append(set_cell("Padronizacao", f"C{r}", value=item.tamanho))
        ops.append(set_cell("Padronizacao", f"D{r}",
                            formula=seed.FORMULA_PADRAO_FAIXA.format(r=r)))
        ops.append(set_cell("Padronizacao", f"E{r}",
                            formula=seed.FORMULA_PADRAO_CHAVE.format(r=r)))
        ops.append(set_cell("Padronizacao", f"F{r}", value=item.horas_estimadas))
        ops.append(set_cell("Padronizacao", f"G{r}", value=item.fator_dificuldade))
        ops.append(set_cell("Padronizacao", f"H{r}", value=item.observacao))

    # 9. Abas visuais
    ops += inicio_ops()
    ops += precificar_ops()
    ops += cadastros_ops()
    ops += historico_ops()

    # 9b. Configuracoes (aba visível com interface amigável)
    ops += configuracoes_ops()

    # 10. Registro de preços (técnica - Precos)
    for i, item in enumerate(seed.SEED_PRECOS):
        r = i + 2
        vals = list(item.as_row())
        vals[1] = date_serial(item.data)
        for j, val in enumerate(vals, start=1):
            ops.append(set_cell("Precos", f"{col(j)}{r}", value=val))

    # 11. Dropdowns
    for sheet, ref, kind, source in seed.DROPDOWNS:
        ops.append(add_validation(sheet, ref, kind, source))

    # 12. Nomes definidos
    for name, ref in seed.NAMED_RANGES:
        ops.append({"command": "add", "parent": "/", "type": "namedrange",
                    "props": {"name": name, "ref": ref, "scope": "workbook",
                              "comment": "Definido pelo Precificador"}})

    # 13. Metadados do workbook
    ops.append({"command": "set", "path": "/", "props": {
        "title": "Precificador",
        "author": "Precificador",
        "category": "MVP",
        "subject": "Precificação de costura",
        "keywords": "precificacao,costura,insumos,margem",
    }})
    return ops


def inicio_ops() -> list:
    """Aba Início — Dashboard com cards de navegação."""
    ops: list = []
    fs = seed

    # Título
    ops.append(set_cell("Inicio", "A1",
        value=fs.INICIO_TITULO, merge="A1:H1",
        bold="true", size="18pt", **{"font.color": fs.COR_TEXTO_BRANCO},
        fill=fs.COR_TITULO))
    ops.append(set_cell("Inicio", "A1:H1",
        bold="true", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_TITULO))

    # Subtítulo
    ops.append(set_cell("Inicio", "A2",
        value=fs.INICIO_SUBTITULO, merge="A2:H2",
        italic="true", size="12pt", **{"font.color": "404040"}))

    # Cards de navegação
    cards = [
        ("A", "💰 PRECIFICAR", "Nova peça", "7030A0", "Precificar"),
        ("D", "📦 CADASTRAR", "Compras / Insumos", "70AD47", "Cadastros"),
        ("G", "📋 HISTÓRICO", "Ver preços anteriores", "C00000", "Historico"),
    ]
    for col_letter, titulo, desc, color, target in cards:
        ops.append(set_cell("Inicio", f"{col_letter}5",
            value=titulo, merge=f"{col_letter}5:{chr(ord(col_letter)+2)}5",
            bold="true", size="14pt", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=color))
        ops.append(set_cell("Inicio", f"{col_letter}5:{chr(ord(col_letter)+2)}5",
            bold="true", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=color))
        ops.append(set_cell("Inicio", f"{col_letter}6",
            value=desc, merge=f"{col_letter}6:{chr(ord(col_letter)+2)}6",
            **{"font.color": "404040"}))
        ops.append(set_cell("Inicio", f"{col_letter}7",
            value=f"[IR PARA {target.upper()}]", merge=f"{col_letter}7:{chr(ord(col_letter)+2)}7",
            bold="true", **{"font.color": "0066CC"}, underline="single"))

    # Resumo rápido
    ops.append(set_cell("Inicio", "A9",
        value="RESUMO RÁPIDO", merge="A9:H9",
        bold="true", fill=fs.COR_SECAO))
    for i, (label, _) in enumerate(fs.INICIO_RESUMO_LABELS):
        r = 10 + i
        ops.append(set_cell("Inicio", f"A{r}", value=label, bold="true"))
        ops.append(set_cell("Inicio", f"B{r}",
            **{"border.all": "thin"}, fill=fs.COR_CALC))

    # Dica
    ops.append(set_cell("Inicio", "A14",
        value="💡 Dica: Comece cadastrando suas compras de tecidos e linhas na aba 'Cadastros' → 'Compras'.",
        merge="A14:H14", italic="true", **{"font.color": "006600"}))

    # Larguras
    for letter, width in [("A", 30), ("B", 20), ("C", 15), ("D", 30), ("E", 20), ("F", 15), ("G", 25), ("H", 15)]:
        ops.append({"command": "set", "path": f"/Inicio/col[{letter}]", "props": {"width": width}})
    return ops


def precificar_ops() -> list:
    """Aba Precificar — Wizard em 3 etapas visuais."""
    ops: list = []
    fs = seed

    # --- ETAPA 1 ---
    ops.append(set_cell("Precificar", "A1",
        value="ETAPA 1 — O QUE VOU FAZER", merge="A1:H1",
        bold="true", size="16pt", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_TITULO))
    ops.append(set_cell("Precificar", "A1:H1",
        bold="true", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_TITULO))

    for label, r in fs.ETAPA1_PARAMETROS:
        ops.append(set_cell("Precificar", f"A{r}", value=label, bold="true"))
        props = {"fill": fs.COR_INPUT, "border.all": "thin"}
        if r == 7:
            props["numberformat"] = "0"
        ops.append(set_cell("Precificar", f"B{r}", **props))

    # Valores padrão
    ops.append(set_cell("Precificar", "B5", value="Festa"))
    ops.append(set_cell("Precificar", "B6", value="M"))
    ops.append(set_cell("Precificar", "B7", value=1))

    # Dicas
    ops.append(set_cell("Precificar", "A8",
        value="📌 Ração = simples, brancas  |  Festa = detalhadas  |  Santo = refinadas, p/ médium",
        merge="A8:H8", italic="true", **{"font.color": "006600"}))

    # Botão próximo
    ops.append(set_cell("Precificar", "A9",
        value="[PRÓXIMO: MATERIAIS →]", merge="A9:H9",
        bold="true", size="12pt", **{"font.color": fs.COR_TEXTO_BRANCO},
        fill="7030A0", **{"alignment.horizontal": "center"}))

    # --- ETAPA 2 ---
    ops.append(set_cell("Precificar", "A10",
        value="ETAPA 2 — MATERIAIS QUE VOU USAR", merge="A10:H10",
        bold="true", size="16pt", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_TITULO))
    ops.append(set_cell("Precificar", "A10:H10",
        bold="true", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_TITULO))

    # Cabeçalho tabela
    for j, label in enumerate(fs.ETAPA2_TABELA_HEADER, start=1):
        letter = col(j)
        ops.append(set_cell("Precificar", f"{letter}11",
            value=label, bold="true", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_HEADER))

    # Linhas de entrada
    for r in fs.ETAPA2_TABELA_LINHAS:
        ops.append(set_cell("Precificar", f"B{r}",
            fill=fs.COR_INPUT, **{"border.all": "thin"}))
        ops.append(set_cell("Precificar", f"C{r}",
            formula=fs.FORMULA_PRECIF_UNIDADE.format(r=r)))
        ops.append(set_cell("Precificar", f"D{r}",
            formula=fs.FORMULA_PRECIF_VALOR_APLICADO.format(r=r), numberformat=fs.NUMFMT_MOEDA))
        ops.append(set_cell("Precificar", f"E{r}",
            formula=fs.FORMULA_PRECIF_SUBTOTAL.format(r=r), numberformat=fs.NUMFMT_MOEDA))

    # Linha exemplo
    ops.append(set_cell("Precificar", "A12", value="Tecido Voal 100% algodão", **{"border.all": "thin"}))
    ops.append(set_cell("Precificar", "B12", value=2))

    # Custo materiais (auto) - linha 22
    ops.append(set_cell("Precificar", "A22",
        value="💰 Custo dos materiais (automático):", merge="A22:C22",
        bold="true", size="12pt", **{"font.color": "006600"}, fill="E2EFDA"))
    ops.append(set_cell("Precificar", "D22",
        formula=fs.FORMULA_CUSTO_INSUMOS, numberformat=fs.NUMFMT_MOEDA,
        bold="true", size="12pt", **{"font.color": "006600"}, fill="E2EFDA"))
    for cl in ["E", "F", "G", "H"]:
        ops.append(set_cell("Precificar", f"{cl}22", fill="E2EFDA"))

    # Botões navegação etapa 2
    ops.append(set_cell("Precificar", "A23",
        value="[← VOLTAR]", merge="A23:D23",
        bold="true", **{"font.color": "0066CC"}, underline="single"))
    ops.append(set_cell("Precificar", "E23",
        value="[PRÓXIMO: TRABALHO →]", merge="E23:H23",
        bold="true", size="12pt", **{"font.color": fs.COR_TEXTO_BRANCO},
        fill="7030A0", **{"alignment.horizontal": "center"}))

    # --- ETAPA 3 ---
    ops.append(set_cell("Precificar", "A24",
        value="ETAPA 3 — MEU TRABALHO E LUCRO", merge="A24:H24",
        bold="true", size="16pt", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_TITULO))
    ops.append(set_cell("Precificar", "A24:H24",
        bold="true", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_TITULO))

    # Horas estimadas
    ops.append(set_cell("Precificar", "A25", value="⏱️ Tempo estimado:", bold="true"))
    ops.append(set_cell("Precificar", "B25",
        fill=fs.COR_INPUT, **{"border.all": "thin"}, numberformat="0.0"))
    ops.append(set_cell("Precificar", "C25",
        value="(sugerido: 5h p/ Festa M)", merge="C25:H25",
        italic="true", **{"font.color": "666666"}))

    # Minha hora
    ops.append(set_cell("Precificar", "A26", value="💲 Minha hora:", bold="true"))
    ops.append(set_cell("Precificar", "B26",
        formula="=MinhaHora", numberformat=fs.NUMFMT_MOEDA,
        fill=fs.COR_CALC, **{"border.all": "thin"}))
    ops.append(set_cell("Precificar", "C26",
        value="(configure em ⚙️ Configurações)", merge="C26:H26",
        italic="true", **{"font.color": "666666"}))

    # Dificuldade
    ops.append(set_cell("Precificar", "A27", value="📊 Dificuldade da peça:", bold="true"))
    ops.append(set_cell("Precificar", "B27",
        value="Médio", fill=fs.COR_INPUT, **{"border.all": "thin"}))
    ops.append(set_cell("Precificar", "C27",
        value="→  Lucro sugerido: 40%  |  Fácil (30%)  |  Médio (40%)  |  Alto (50%)",
        merge="C27:H27", italic="true", **{"font.color": "666666"}))

    # Margem extra
    ops.append(set_cell("Precificar", "A28", value="🎯 Margem extra (opcional):", bold="true"))
    ops.append(set_cell("Precificar", "B28",
        value=0.10, fill=fs.COR_INPUT, **{"border.all": "thin"}, numberformat=fs.NUMFMT_PCT))
    ops.append(set_cell("Precificar", "C28",
        value="(para imprevistos)", merge="C28:H28",
        italic="true", **{"font.color": "666666"}))

    # Prévia do preço
    ops.append(set_cell("Precificar", "A29",
        value="🎯 PRÉVIA DO PREÇO (atualiza em tempo real)", merge="A29:H29",
        bold="true", size="14pt", **{"font.color": fs.COR_TEXTO_BRANCO}, fill="375623"))
    ops.append(set_cell("Precificar", "A29:H29",
        bold="true", **{"font.color": fs.COR_TEXTO_BRANCO}, fill="375623"))

    # Cálculos Etapa 3 (linhas 30-39)
    calc_formulas = {
        30: ("Custo Materiais (R$)", fs.FORMULA_CUSTO_INSUMOS, fs.NUMFMT_MOEDA),
        31: ("Horas Estimadas (h)", fs.FORMULA_HORAS, "0.0"),
        32: ("Fator de Dificuldade", fs.FORMULA_FATOR, "0.0"),
        33: ("Mão de Obra (R$)", fs.FORMULA_MAO_DE_OBRA, fs.NUMFMT_MOEDA),
        34: ("Subtotal (R$)", fs.FORMULA_SUBTOTAL, fs.NUMFMT_MOEDA),
        35: ("Margem de Lucro (%)", fs.FORMULA_MARGEM_LUCRO, fs.NUMFMT_PCT),
        36: ("Preço Base (R$)", fs.FORMULA_PRECO_BASE, fs.NUMFMT_MOEDA),
        37: ("Margem Extra (%)", "MargemExtra", fs.NUMFMT_PCT),
        38: ("Preço Sugerido (R$)", fs.FORMULA_PRECO_SUGERIDO, fs.NUMFMT_MOEDA),
        39: ("Total (R$)", fs.FORMULA_TOTAL, fs.NUMFMT_MOEDA),
    }

    for r, (label, formula, fmt) in calc_formulas.items():
        ops.append(set_cell("Precificar", f"A{r}", value=label, bold="true"))
        props = {"formula": formula, "numberformat": fmt,
                 "fill": fs.COR_CALC, "border.all": "thin"}
        if r == 39:
            props["bold"] = "true"
            props["size"] = "14pt"
            props["font.color"] = "006600"
        ops.append(set_cell("Precificar", f"B{r}", **props))

    # Botões finais
    ops.append(set_cell("Precificar", "A40",
        value="[← VOLTAR]", merge="A40:C40",
        bold="true", **{"font.color": "0066CC"}, underline="single"))
    ops.append(set_cell("Precificar", "D40",
        value="[SALVAR NO HISTÓRICO]", merge="D40:F40",
        bold="true", size="12pt", **{"font.color": fs.COR_TEXTO_BRANCO},
        fill="375623", **{"alignment.horizontal": "center"}))
    ops.append(set_cell("Precificar", "G40",
        value="[NOVA PEÇA]", merge="G40:H40",
        bold="true", **{"font.color": "0066CC"}, underline="single"))

    # Larguras
    for letter, width in [("A", 34), ("B", 18), ("C", 12), ("D", 20), ("E", 14), ("F", 12), ("G", 12), ("H", 12)]:
        ops.append({"command": "set", "path": f"/Precificar/col[{letter}]", "props": {"width": width}})
    return ops


def cadastros_ops() -> list:
    """Aba Cadastros — Índice visual para as 5 sub-seções."""
    ops: list = []
    fs = seed

    ops.append(set_cell("Cadastros", "A1",
        value="CADASTROS", merge="A1:H1",
        bold="true", size="18pt", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_TITULO))
    ops.append(set_cell("Cadastros", "A1:H1",
        bold="true", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_TITULO))

    sections = [
        ("A3:B3", "📦 INSUMOS", "Tecidos, Linhas, Aviamentos, Elásticos, Outros", "70AD47"),
        ("D3:E3", "👗 TIPOS DE ROUPA", "Ração, Festa, Santo", "2E75B6"),
        ("F3:G3", "📏 TAMANHOS", "PP, P, M, G, GG com faixas etárias", "2E75B6"),
        ("A5:B5", "⏱️ PADRÕES (HORAS/DIFICULDADE)", "Matriz Tipo × Tamanho com horas e nível", "7030A0"),
        ("D5:E5", "💰 COMPRAS", "Registrar compras de insumos (calcula valor unitário)", "FFC000"),
    ]

    for rng, title, desc, color in sections:
        a1, _ = rng.split(":")
        ops.append(set_cell("Cadastros", a1,
            value=title, merge=rng,
            bold="true", size="12pt", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=color))
        ops.append(set_cell("Cadastros", rng,
            bold="true", **{"font.color": fs.COR_TEXTO_BRANCO}, fill=color))

        desc_row = int(a1[1:]) + 1
        desc_range = f"{a1[0]}{desc_row}:{rng.split(':')[1][0]}{desc_row}"
        ops.append(set_cell("Cadastros", f"{a1[0]}{desc_row}",
            value=desc, merge=desc_range,
            italic="true", **{"font.color": "666666"}, fill="F2F2F2"))

    for letter, width in [("A", 25), ("B", 25), ("C", 2), ("D", 25), ("E", 25), ("F", 25), ("G", 25), ("H", 10)]:
        ops.append({"command": "set", "path": f"/Cadastros/col[{letter}]", "props": {"width": width}})
    return ops


def historico_ops() -> list:
    """Aba Histórico — Tabela limpa."""
    ops: list = []
    meta = seed.SHEET_META["Historico"]

    for j, (label, width, fmt) in enumerate(meta["headers"], start=1):
        letter = col(j)
        ops.append(set_cell("Historico", f"{letter}1", value=label, bold="true",
                            **{"font.color": seed.COR_TEXTO_BRANCO}, fill=seed.COR_HEADER))
        props = {"width": width}
        if fmt:
            props["numberformat"] = fmt
        ops.append({"command": "set", "path": f"/Historico/col[{letter}]", "props": props})
    ops.append({"command": "set", "path": "/Historico", "props": {"freeze": meta["freeze"]}})

    # Dados de exemplo
    for i, item in enumerate(seed.SEED_PRECOS):
        r = i + 2
        vals = list(item.as_row())
        vals[1] = date_serial(item.data)
        for j, val in enumerate(vals, start=1):
            ops.append(set_cell("Historico", f"{col(j)}{r}", value=val))

    # AutoFilter
    ops.append({"command": "set", "path": "/Historico",
        "props": {"autofilter": f"A1:{col(len(meta['headers']))}{len(seed.SEED_PRECOS) + 1}"}})
    return ops


def configuracoes_ops() -> list:
    """Aba Configurações — Parâmetros editáveis (visível, acessada por botão)."""
    ops: list = []
    fs = seed

    # Cabeçalhos
    meta = fs.SHEET_META["Configuracoes"]
    for j, (label, width, fmt) in enumerate(meta["headers"], start=1):
        letter = col(j)
        ops.append(set_cell("Configuracoes", f"{letter}1", value=label, bold="true",
                            **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_HEADER))
        props = {"width": width}
        if fmt:
            props["numberformat"] = fmt
        ops.append({"command": "set", "path": f"/Configuracoes/col[{letter}]", "props": props})
    ops.append({"command": "set", "path": "/Configuracoes", "props": {"freeze": meta["freeze"]}})

    # Seção: Parâmetros principais
    ops.append(set_cell("Configuracoes", "A1",
        value="PARÂMETROS PRINCIPAIS", merge="A1:C1",
        bold="true", fill=fs.COR_SECAO))

    for i, (label, chave, desc) in enumerate(fs.CONFIGURACOES_CAMPOS):
        r = i + 2
        ops.append(set_cell("Configuracoes", f"A{r}", value=label, bold="true"))
        props = {"fill": fs.COR_INPUT, "border.all": "thin"}
        if "R$" in label:
            props["numberformat"] = fs.NUMFMT_MOEDA
        ops.append(set_cell("Configuracoes", f"B{r}", **props))
        ops.append(set_cell("Configuracoes", f"C{r}", value=desc,
                            italic="true", **{"font.color": "666666"}))

    # Valores padrão
    ops.append(set_cell("Configuracoes", "B2", value=15.0, numberformat=fs.NUMFMT_MOEDA))
    ops.append(set_cell("Configuracoes", "B3", value="maior"))
    ops.append(set_cell("Configuracoes", "B4", value=0.0, numberformat=fs.NUMFMT_MOEDA))

    # Seção: Regras de lucro
    ops.append(set_cell("Configuracoes", "A6",
        value="REGRAS DE LUCRO (Régua de Margem)", merge="A6:C6",
        bold="true", fill=fs.COR_SECAO))

    # Cabeçalho régua
    ops.append(set_cell("Configuracoes", "A7", value="Nível", bold="true",
                        **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_HEADER))
    ops.append(set_cell("Configuracoes", "B7", value="Fator Máx", bold="true",
                        **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_HEADER))
    ops.append(set_cell("Configuracoes", "C7", value="Margem Lucro %", bold="true",
                        **{"font.color": fs.COR_TEXTO_BRANCO}, fill=fs.COR_HEADER))

    for i, (nivel, fator, margem) in enumerate(fs.REGRAS_LUCRO_CAMPOS):
        r = i + 8
        ops.append(set_cell("Configuracoes", f"A{r}", value=nivel))
        ops.append(set_cell("Configuracoes", f"B{r}", value=fator, numberformat="0.0"))
        ops.append(set_cell("Configuracoes", f"C{r}", value=margem, numberformat=fs.NUMFMT_PCT))
        for col_letter in ["A", "B", "C"]:
            ops.append(set_cell("Configuracoes", f"{col_letter}{r}", **{"border.all": "thin"}))
            if i % 2 == 0:
                ops.append(set_cell("Configuracoes", f"{col_letter}{r}", fill="F2F2F2"))

    # Botão restaurar
    ops.append(set_cell("Configuracoes", "A12",
        value="[RESTAURAR PADRÕES ORIGINAIS]", merge="A12:C12",
        bold="true", **{"font.color": "CC0000"}, underline="single"))

    return ops


def write_chunks(ops: list, build_dir: Path) -> tuple:
    build_dir.mkdir(parents=True, exist_ok=True)
    for f in build_dir.glob("chunk_*.json"):
        f.unlink()
    files = []
    while ops:
        chunk, ops = ops[:50], ops[50:]
        path = build_dir / f"chunk_{len(files) + 1:02d}.json"
        path.write_text(json.dumps(chunk, ensure_ascii=False, indent=1),
                        encoding="utf-8")
        files.append(path.name)
    return len(files), files


def main() -> None:
    ops = build_ops()
    total = len(ops)
    build_dir = Path(__file__).resolve().parent.parent / ".build"
    nfiles, files = write_chunks(ops, build_dir)
    print(f"[emit] {total} ops em {nfiles} chunks: {', '.join(files)}")


if __name__ == "__main__":
    main()