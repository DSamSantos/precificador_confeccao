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
    # `kind` indica a semântica ("list" = lista inline, "ref" = faixa de outra
    # aba); o officecli/Excel usam type=list nos dois casos, com formula1
    # contendo a lista inline ou a referência (ex.: Insumos!$B$2:$B$200).
    return {"command": "add", "parent": f"/{sheet}", "type": "validation", "props": {
        "type": "list", "ref": ref, "formula1": source,
        "allowBlank": "true", "showError": "true", "showInput": "true",
        "errorStyle": "stop", "errorTitle": "Valor inválido",
        "error": "Escolha um valor da lista.",
        "promptTitle": "Selecione", "prompt": "Escolha um valor da lista.",
    }}


def add_data_sheets(ops: list) -> None:
    """Abas de dados: cabeçalho estilizado, largura/formato por coluna e freeze."""
    for name in seed.SHEET_ORDER:
        if name == "Precificacao":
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

    for name in seed.SHEET_ORDER:
        ops.append({"command": "add", "parent": "/", "type": "sheet",
                    "props": {"name": name, "tabColor": seed.SHEET_META[name]["tab"]}})
    ops.append({"command": "remove", "path": "/Sheet1"})

    add_data_sheets(ops)

    # Config
    for i, (chave, valor, desc) in enumerate(seed.CONFIG_ROWS):
        r = i + 2
        ops.append(set_cell("Config", f"A{r}", value=chave))
        vprops = {"value": valor}
        if i in (0, 2):
            vprops["numberformat"] = seed.NUMFMT_MOEDA
        ops.append(set_cell("Config", f"B{r}", **vprops))
        ops.append(set_cell("Config", f"C{r}", value=desc))

    # Régua de margem
    for i, (nivel, fator, margem) in enumerate(seed.REGUA_MARGEM):
        r = i + 2
        ops.append(set_cell("ReguaMargem", f"A{r}", value=nivel))
        ops.append(set_cell("ReguaMargem", f"B{r}", value=fator))
        ops.append(set_cell("ReguaMargem", f"C{r}", value=margem))

    # Insumos
    for i, item in enumerate(seed.SEED_INSUMOS):
        r = i + 2
        for j, val in enumerate(item.as_row(), start=1):
            ops.append(set_cell("Insumos", f"{col(j)}{r}", value=val))

    # Compras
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

    # Tipos / Tamanhos
    for i, item in enumerate(seed.SEED_TIPOS):
        r = i + 2
        for j, val in enumerate(item.as_row(), start=1):
            ops.append(set_cell("Tipos", f"{col(j)}{r}", value=val))
    for i, item in enumerate(seed.SEED_TAMANHOS):
        r = i + 2
        for j, val in enumerate(item.as_row(), start=1):
            ops.append(set_cell("Tamanhos", f"{col(j)}{r}", value=val))

    # Padronização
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

    # Tela Precificação
    ops += precificacao_ops()

    # Registro de preços
    for i, item in enumerate(seed.SEED_PRECOS):
        r = i + 2
        vals = list(item.as_row())
        vals[1] = date_serial(item.data)
        for j, val in enumerate(vals, start=1):
            ops.append(set_cell("Precos", f"{col(j)}{r}", value=val))

    # Dropdowns
    for sheet, ref, kind, source in seed.DROPDOWNS:
        ops.append(add_validation(sheet, ref, kind, source))

    # Nomes definidos
    for name, ref in seed.NAMED_RANGES:
        ops.append({"command": "add", "parent": "/", "type": "namedrange",
                    "props": {"name": name, "ref": ref, "scope": "workbook",
                              "comment": "Definido pelo Precificador"}})

    # Metadados do workbook
    ops.append({"command": "set", "path": "/", "props": {
        "title": "Precificador",
        "author": "Precificador",
        "category": "MVP",
        "subject": "Precificação de costura",
        "keywords": "precificacao,costura,insumos,margem",
    }})
    return ops
def precificacao_ops() -> list:
    ops: list = []
    fs = seed

    for rng, label, extra in [
        ("A1:H1", fs.PRECIF_TITULO, {"bold": "true", "size": "16pt",
                                     **{"font.color": fs.COR_TEXTO_BRANCO},
                                     "fill": fs.COR_TITULO}),
        ("A2:H2", fs.PRECIF_SUBTITULO, {"italic": "true", "font.color": "404040"}),
        ("A4:H4", "PARÂMETROS", {"bold": "true", "fill": fs.COR_SECAO}),
        ("A10:H10", "INSUMOS DA PEÇA", {"bold": "true", "fill": fs.COR_SECAO}),
        ("A23:H23", "CÁLCULO", {"bold": "true", "fill": fs.COR_SECAO}),
    ]:
        # Célula-âncora: valor + mesclagem (banda visual única). O restante da
        # faixa recebe apenas o estilo — evita valor replicado que truncaria o texto.
        a1, _ = rng.split(":")
        props = {"value": label, "merge": rng}
        props.update(extra)
        ops.append({"command": "set", "path": f"/Precificacao/{a1}", "props": props})
        ops.append({"command": "set", "path": f"/Precificacao/{rng}", "props": dict(extra)})

    for label, r in fs.PRECIF_PARAMETROS:
        ops.append({"command": "set", "path": f"/Precificacao/A{r}",
                    "props": {"value": label, "bold": "true"}})
        props = {"fill": fs.COR_INPUT, "border.all": "thin"}
        if r == 7:
            props["numberformat"] = "0"
        elif r == 8:
            props["numberformat"] = fs.NUMFMT_PCT
        ops.append({"command": "set", "path": f"/Precificacao/B{r}", "props": props})

    # Valores iniciais dos parâmetros (demonstração calculada ao abrir)
    ops.append({"command": "set", "path": "/Precificacao/B5", "props": {"value": "Festa"}})
    ops.append({"command": "set", "path": "/Precificacao/B6", "props": {"value": "M"}})
    ops.append({"command": "set", "path": "/Precificacao/B7", "props": {"value": 1}})
    ops.append({"command": "set", "path": "/Precificacao/B8", "props": {"value": 0.10}})

    # Cabeçalho da tabela de insumos
    for j, label in enumerate(fs.PRECIF_TABELA_HEADER, start=1):
        letter = col(j)
        ops.append({"command": "set", "path": f"/Precificacao/{letter}11",
                    "props": {"value": label, "bold": "true",
                              **{"font.color": fs.COR_TEXTO_BRANCO},
                              "fill": fs.COR_HEADER}})

    for r in fs.PRECIF_TABELA_LINHAS:
        ops.append({"command": "set", "path": f"/Precificacao/B{r}",
                    "props": {"fill": fs.COR_INPUT, "border.all": "thin"}})
        ops.append({"command": "set", "path": f"/Precificacao/C{r}",
                    "props": {"formula": fs.FORMULA_PRECIF_UNIDADE.format(r=r)}})
        ops.append({"command": "set", "path": f"/Precificacao/D{r}",
                    "props": {"formula": fs.FORMULA_PRECIF_VALOR_APLICADO.format(r=r),
                              "numberformat": fs.NUMFMT_MOEDA}})
        ops.append({"command": "set", "path": f"/Precificacao/E{r}",
                    "props": {"formula": fs.FORMULA_PRECIF_SUBTOTAL.format(r=r),
                              "numberformat": fs.NUMFMT_MOEDA}})

    # Linha de exemplo: 1 insumo (voal) para demonstrar o cálculo
    ops.append({"command": "set", "path": "/Precificacao/A12",
                "props": {"value": "Tecido Voal 100% algodão", "border.all": "thin"}})
    ops.append({"command": "set", "path": "/Precificacao/B12", "props": {"value": 2}})

    for label, r in fs.PRECIF_CALCULO:
        ops.append({"command": "set", "path": f"/Precificacao/A{r}",
                    "props": {"value": label, "bold": "true"}})
        formula, fmt = CALC_FORMULAS[r]
        props = {"formula": formula, "numberformat": fmt,
                 "fill": fs.COR_CALC, "border.all": "thin"}
        if r == 32:
            props["bold"] = "true"
        ops.append({"command": "set", "path": f"/Precificacao/B{r}", "props": props})

    for letter, width in [("A", 34), ("B", 18), ("C", 12), ("D", 20),
                          ("E", 14), ("F", 12), ("G", 12), ("H", 12)]:
        ops.append({"command": "set", "path": f"/Precificacao/col[{letter}]",
                    "props": {"width": width}})
    return ops


CALC_FORMULAS = {
    24: (seed.FORMULA_CUSTO_INSUMOS, seed.NUMFMT_MOEDA),
    25: (seed.FORMULA_HORAS, "0.0"),
    26: (seed.FORMULA_FATOR, "0.0"),
    27: (seed.FORMULA_MAO_DE_OBRA, seed.NUMFMT_MOEDA),
    28: (seed.FORMULA_SUBTOTAL, seed.NUMFMT_MOEDA),
    29: (seed.FORMULA_MARGEM_LUCRO, seed.NUMFMT_PCT),
    30: (seed.FORMULA_PRECO_BASE, seed.NUMFMT_MOEDA),
    31: (seed.FORMULA_PRECO_SUGERIDO, seed.NUMFMT_MOEDA),
    32: (seed.FORMULA_TOTAL, seed.NUMFMT_MOEDA),
}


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