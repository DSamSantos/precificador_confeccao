"""Gerador fallback do Precificador com openpyxl.

Espelha o build primário (officecli, ver emit_officecli_ops.py) a partir do
mesmo seed (`precificador_builder/seed.py`), produzindo um `.xlsx`
estruturalmente equivalente — útil para testes automatizados e para
reproduzir o arquivo sem depender da CLI officecli.

Notas de paridade:
- Fórmulas com funções modernas recebem o prefixo `_xlfn.` exigido pelo
  OOXML/Excel (ex.: MAXIFS). O officecli aplica esse prefixo internamente; o
  openpyxl precisa recebê-lo explícito na string de fórmula.
- Datas são gravadas como número de série do Excel (base 1899-12-30), como no
  build primário.
- Faixas de título/seções da aba Precificação usam mesclagem: valor apenas na
  célula-âncora, estilo em toda a faixa.
"""

from __future__ import annotations

from datetime import datetime
from typing import Dict

from openpyxl import Workbook
from openpyxl.styles import Border, Font, PatternFill, Side
from openpyxl.styles.colors import Color
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.worksheet import Worksheet

from . import seed

_THIN = Side(style="thin")
_BORDER = Border(left=_THIN, right=_THIN, top=_THIN, bottom=_THIN)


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


def xl_fn(formula: str) -> str:
    """Torna explícito o prefixo `_xlfn.` de funções modernas (MAXIFS)."""
    return formula.replace("MAXIFS(", "_xlfn.MAXIFS(")


class WorkbookBuilder:
    """Constrói o workbook Precificador a partir do seed."""

    def __init__(self) -> None:
        self.wb = Workbook()
        self.wb.remove(self.wb.active)  # remove a aba padrão Sheet1

    # ------------------------------------------------------------------ API
    def build_all(self) -> "WorkbookBuilder":
        for name in seed.SHEET_ORDER:
            sheet = self.wb.create_sheet(name)
            sheet.sheet_properties.tabColor = Color(rgb="FF" + seed.SHEET_META[name]["tab"])
        self._apply_styles()
        self._setup_config()
        self._build_insumos()
        self._build_compras()
        self._build_tipos()
        self._build_tamanhos()
        self._build_padronizacao()
        self._build_precificacao()
        self._build_precos()
        self._add_data_validations()
        self._define_names()
        self._write_metadata()
        return self

    def save(self, path: str) -> None:
        self.wb.save(path)

    # ---------------------------------------------------------------- helpers
    def _sheet(self, name: str) -> Worksheet:
        return self.wb[name]

    def _style_header(self, cell) -> None:
        cell.font = Font(bold=True, color=seed.COR_TEXTO_BRANCO)
        cell.fill = PatternFill("solid", fgColor=seed.COR_HEADER)

    def _apply_styles(self) -> None:
        """Cabeçalhos, larguras, freeze e formatos de coluna das abas de dados."""
        for name in seed.SHEET_ORDER:
            meta = seed.SHEET_META[name]
            ws = self._sheet(name)
            if name == "Precificacao":
                continue
            for j, (label, width, fmt) in enumerate(meta["headers"], start=1):
                ws.cell(row=1, column=j, value=label)
                self._style_header(ws.cell(row=1, column=j))
                cd = ws.column_dimensions[col(j)]
                cd.width = width
                # Espelha o build primário: número/formato no nível da
                # coluna (officecli escreve `<col ... numFmt>`), não na
                # célula — a paridade estrutural e a leitura por célula
                # ficam idênticas (células seguem General).
                if fmt:
                    cd.number_format = fmt
            if meta["freeze"] != "none":
                ws.freeze_panes = meta["freeze"]

    # ------------------------------------------------------------------ abas
    def _setup_config(self) -> None:
        ws = self._sheet("Config")
        for i, (chave, valor, desc) in enumerate(seed.CONFIG_ROWS):
            r = i + 2
            ws.cell(row=r, column=1, value=chave)
            ws.cell(row=r, column=3, value=desc)
            b = ws.cell(row=r, column=2, value=valor)
            if i in (0, 2):  # valor_hora_base e valor_min_peça são moeda
                b.number_format = seed.NUMFMT_MOEDA

    def _build_insumos(self) -> None:
        for i, item in enumerate(seed.SEED_INSUMOS):
            for j, val in enumerate(item.as_row(), start=1):
                self._sheet("Insumos").cell(row=i + 2, column=j, value=val)

    def _build_compras(self) -> None:
        ws = self._sheet("Compras")
        for i, item in enumerate(seed.SEED_COMPRAS):
            r = i + 2
            ws.cell(row=r, column=1, value=item.id)
            ws.cell(row=r, column=2, value=date_serial(item.data))
            ws.cell(row=r, column=3, value=item.insumo)
            ws.cell(row=r, column=4, value=item.quantidade)
            ws.cell(row=r, column=5,
                    value=xl_fn(seed.FORMULA_COMPRA_UNIDADE.format(r=r)))
            ws.cell(row=r, column=6, value=item.valor_total)
            ws.cell(row=r, column=7,
                    value=xl_fn(seed.FORMULA_COMPRA_VALOR_UNIT.format(r=r)))
            ws.cell(row=r, column=8, value=item.fornecedor)
            ws.cell(row=r, column=9, value=item.observacao)

    def _build_tipos(self) -> None:
        for i, item in enumerate(seed.SEED_TIPOS):
            for j, val in enumerate(item.as_row(), start=1):
                self._sheet("Tipos").cell(row=i + 2, column=j, value=val)

    def _build_tamanhos(self) -> None:
        for i, item in enumerate(seed.SEED_TAMANHOS):
            for j, val in enumerate(item.as_row(), start=1):
                self._sheet("Tamanhos").cell(row=i + 2, column=j, value=val)

    def _build_padronizacao(self) -> None:
        ws = self._sheet("Padronizacao")
        for i, item in enumerate(seed.SEED_PADRONIZACAO):
            r = i + 2
            ws.cell(row=r, column=1, value=item.id)
            ws.cell(row=r, column=2, value=item.tipo)
            ws.cell(row=r, column=3, value=item.tamanho)
            ws.cell(row=r, column=4,
                    value=xl_fn(seed.FORMULA_PADRAO_FAIXA.format(r=r)))
            ws.cell(row=r, column=5,
                    value=xl_fn(seed.FORMULA_PADRAO_CHAVE.format(r=r)))
            ws.cell(row=r, column=6, value=item.horas_estimadas)
            ws.cell(row=r, column=7, value=item.fator_dificuldade)
            ws.cell(row=r, column=8, value=item.observacao)

    def _build_precificacao(self) -> None:
        ws = self._sheet("Precificacao")
        bandas = [
            ("A1:H1", seed.PRECIF_TITULO,
             {"bold": True, "size": 16, "color": seed.COR_TEXTO_BRANCO,
              "fill": seed.COR_TITULO}),
            ("A2:H2", seed.PRECIF_SUBTITULO,
             {"italic": True, "color": "404040"}),
            ("A4:H4", "PARÂMETROS", {"bold": True, "fill": seed.COR_SECAO}),
            ("A10:H10", "INSUMOS DA PEÇA", {"bold": True, "fill": seed.COR_SECAO}),
            ("A23:H23", "CÁLCULO", {"bold": True, "fill": seed.COR_SECAO}),
        ]
        for rng, label, style in bandas:
            a1 = rng.split(":")[0]
            ws.merge_cells(rng)
            self._apply_text_style(ws[a1], label, style)
            for row in ws[rng]:
                for cell in row:
                    self._apply_band_style(cell, style)
        for label, r in seed.PRECIF_PARAMETROS:
            ws.cell(row=r, column=1, value=label).font = Font(bold=True)
            b = ws.cell(row=r, column=2)
            b.border = _BORDER
            b.fill = PatternFill("solid", fgColor=seed.COR_INPUT)
            if r == 7:
                b.number_format = "0"
            elif r == 8:
                b.number_format = seed.NUMFMT_PCT
        ws["B5"] = "Festa"
        ws["B6"] = "M"
        ws["B7"] = 1
        ws["B8"] = 0.10
        for j, label in enumerate(seed.PRECIF_TABELA_HEADER, start=1):
            self._style_header(ws.cell(row=11, column=j, value=label))
        for r in seed.PRECIF_TABELA_LINHAS:
            b = ws.cell(row=r, column=2)
            b.border = _BORDER
            b.fill = PatternFill("solid", fgColor=seed.COR_INPUT)
            ws.cell(row=r, column=3,
                    value=xl_fn(seed.FORMULA_PRECIF_UNIDADE.format(r=r)))
            d = ws.cell(row=r, column=4,
                        value=xl_fn(seed.FORMULA_PRECIF_VALOR_APLICADO.format(r=r)))
            d.number_format = seed.NUMFMT_MOEDA
            e = ws.cell(row=r, column=5,
                        value=xl_fn(seed.FORMULA_PRECIF_SUBTOTAL.format(r=r)))
            e.number_format = seed.NUMFMT_MOEDA
        a12 = ws["A12"]
        a12.value = "Tecido Voal 100% algodão"
        a12.border = _BORDER
        ws["B12"] = 2
        calc_formulas = {
            24: ("FORMULA_CUSTO_INSUMOS", seed.NUMFMT_MOEDA),
            25: ("FORMULA_HORAS", "0.0"),
            26: ("FORMULA_FATOR", "0.0"),
            27: ("FORMULA_MAO_DE_OBRA", seed.NUMFMT_MOEDA),
            28: ("FORMULA_SUBTOTAL", seed.NUMFMT_MOEDA),
            29: ("FORMULA_MARGEM_LUCRO", seed.NUMFMT_PCT),
            30: ("FORMULA_PRECO_BASE", seed.NUMFMT_MOEDA),
            31: ("FORMULA_PRECO_SUGERIDO", seed.NUMFMT_MOEDA),
            32: ("FORMULA_TOTAL", seed.NUMFMT_MOEDA),
        }
        for label, r in seed.PRECIF_CALCULO:
            ws.cell(row=r, column=1, value=label).font = Font(bold=True)
            fname, fmt = calc_formulas[r]
            formula = xl_fn(getattr(seed, fname))
            b = ws.cell(row=r, column=2, value=formula)
            b.number_format = fmt
            b.fill = PatternFill("solid", fgColor=seed.COR_CALC)
            b.border = _BORDER
            if r == 32:
                b.font = Font(bold=True)
        for letter, width in [("A", 34), ("B", 18), ("C", 12), ("D", 20),
                              ("E", 14), ("F", 12), ("G", 12), ("H", 12)]:
            ws.column_dimensions[letter].width = width

    def _build_precos(self) -> None:
        ws = self._sheet("Precos")
        for i, item in enumerate(seed.SEED_PRECOS):
            vals = list(item.as_row())
            vals[1] = date_serial(item.data)
            for j, val in enumerate(vals, start=1):
                ws.cell(row=i + 2, column=j, value=val)

    def _add_data_validations(self) -> None:
        for sheet_name, ref, _kind, source in seed.DROPDOWNS:
            ws = self._sheet(sheet_name)
            dv = DataValidation(
                type="list",
                formula1=source,
                allow_blank=True,
                showErrorMessage=True,
                showInputMessage=True,
                errorStyle="stop",
                errorTitle="Valor inválido",
                error="Escolha um valor da lista.",
                promptTitle="Selecione",
                prompt="Escolha um valor da lista.",
            )
            ws.add_data_validation(dv)
            dv.add(ref)

    def _define_names(self) -> None:
        for name, ref in seed.NAMED_RANGES:
            self.wb.defined_names.add(
                DefinedName(name, attr_text=ref, comment="Definido pelo Precificador")
            )

    def _write_metadata(self) -> None:
        props = self.wb.properties
        props.title = "Precificador"
        props.creator = "Precificador"
        props.category = "MVP"
        props.subject = "Precificação de costura"
        props.keywords = "precificacao,costura,insumos,margem"

    @staticmethod
    def _apply_band_style(cell, style: Dict[str, object]) -> None:
        """Aplica o estilo visual de uma faixa à célula (sem alterar valor)."""
        font_kwargs: dict = {}
        if style.get("bold"):
            font_kwargs["bold"] = True
        if style.get("italic"):
            font_kwargs["italic"] = True
        if style.get("size"):
            font_kwargs["size"] = style["size"]
        if style.get("color"):
            font_kwargs["color"] = style["color"]
        if font_kwargs:
            cell.font = Font(**font_kwargs)
        if style.get("fill"):
            cell.fill = PatternFill("solid", fgColor=style["fill"])

    def _apply_text_style(self, cell, label: str, style: Dict[str, object]) -> None:
        cell.value = label
        self._apply_band_style(cell, style)