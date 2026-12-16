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
- Abas técnicas são ocultadas como VeryHidden (openpyxl: `sheet_state="veryHidden"`).
"""

from __future__ import annotations

from datetime import datetime
from typing import Dict

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.styles.colors import Color
from openpyxl.worksheet.worksheet import Worksheet
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.datavalidation import DataValidation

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
        self._apply_visibility()  # Oculta abas técnicas
        self._setup_config()
        self._build_insumos()
        self._build_compras()
        self._build_tipos()
        self._build_tamanhos()
        self._build_padronizacao()
        self._build_precificar()      # Nova aba principal
        self._build_inicio()          # Nova aba dashboard
        self._build_cadastros()       # Nova aba índice de cadastros
        self._build_historico()
        self._build_configuracoes()   # Nova aba configurações (visível)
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
            # Pula abas visuais que têm estrutura customizada
            if name in ("Inicio", "Precificar", "Cadastros", "Configuracoes"):
                continue
            for j, (label, width, fmt) in enumerate(meta["headers"], start=1):
                ws.cell(row=1, column=j, value=label)
                self._style_header(ws.cell(row=1, column=j))
                cd = ws.column_dimensions[col(j)]
                cd.width = width
                if fmt:
                    cd.number_format = fmt
            if meta["freeze"] != "none":
                ws.freeze_panes = meta["freeze"]

    def _apply_visibility(self) -> None:
        """Oculta abas técnicas como VeryHidden (não visíveis na UI do Excel)."""
        abas_tecnicas = {"ReguaMargem", "Insumos", "Compras", "Tipos", "Tamanhos", "Padronizacao", "Precos"}
        for name in abas_tecnicas:
            if name in self.wb.sheetnames:
                self.wb[name].sheet_state = "veryHidden"

    # ------------------------------------------------------------------ abas
    def _setup_config(self) -> None:
        ws = self._sheet("Configuracoes")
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

    # ===== Novas abas visuais =====

    def _build_inicio(self) -> None:
        """Aba Início — Dashboard com cards de navegação e resumo."""
        ws = self._sheet("Inicio")
        meta = seed.SHEET_META["Inicio"]

        # Título principal
        ws.merge_cells("A1:H1")
        self._apply_text_style(ws["A1"], seed.INICIO_TITULO, {
            "bold": True, "size": 18, "color": seed.COR_TEXTO_BRANCO, "fill": seed.COR_TITULO
        })
        for row in ws["A1:H1"]:
            for cell in row:
                self._apply_band_style(cell, {"fill": seed.COR_TITULO, "color": seed.COR_TEXTO_BRANCO})

        # Subtítulo
        ws.merge_cells("A2:H2")
        self._apply_text_style(ws["A2"], seed.INICIO_SUBTITULO, {
            "italic": True, "size": 12, "color": "404040"
        })

        # Cards de navegação (linha 4-8)
        ws.merge_cells("A4:H4")
        self._apply_text_style(ws["A4"], "AÇÕES RÁPIDAS", {"bold": True, "fill": seed.COR_SECAO})

        # Card 1 - Precificar
        ws.merge_cells("A5:C5")
        self._apply_text_style(ws["A5"], "💰 PRECIFICAR", {"bold": True, "size": 14, "color": seed.COR_TEXTO_BRANCO, "fill": "7030A0"})
        ws.merge_cells("A6:C6")
        self._apply_text_style(ws["A6"], "Nova peça", {"color": "404040"})
        ws.merge_cells("A7:C7")
        self._apply_text_style(ws["A7"], "[IR PARA PRECIFICAR]", {"bold": True, "color": "0066CC", "underline": "single"})

        # Card 2 - Cadastrar
        ws.merge_cells("D5:F5")
        self._apply_text_style(ws["D5"], "📦 CADASTRAR", {"bold": True, "size": 14, "color": seed.COR_TEXTO_BRANCO, "fill": "70AD47"})
        ws.merge_cells("D6:F6")
        self._apply_text_style(ws["D6"], "Compras / Insumos", {"color": "404040"})
        ws.merge_cells("D7:F7")
        self._apply_text_style(ws["D7"], "[IR PARA CADASTROS]", {"bold": True, "color": "0066CC", "underline": "single"})

        # Card 3 - Histórico
        ws.merge_cells("G5:H5")
        self._apply_text_style(ws["G5"], "📋 HISTÓRICO", {"bold": True, "size": 14, "color": seed.COR_TEXTO_BRANCO, "fill": "C00000"})
        ws.merge_cells("G6:H6")
        self._apply_text_style(ws["G6"], "Ver preços anteriores", {"color": "404040"})
        ws.merge_cells("G7:H7")
        self._apply_text_style(ws["G7"], "[IR PARA HISTÓRICO]", {"bold": True, "color": "0066CC", "underline": "single"})

        # Resumo rápido (linha 9-12)
        ws.merge_cells("A9:H9")
        self._apply_text_style(ws["A9"], "RESUMO RÁPIDO", {"bold": True, "fill": seed.COR_SECAO})

        for i, (label, _) in enumerate(seed.INICIO_RESUMO_LABELS):
            r = 10 + i
            ws.cell(row=r, column=1, value=label).font = Font(bold=True)
            ws.cell(row=r, column=2).border = _BORDER
            ws.cell(row=r, column=2).fill = PatternFill("solid", fgColor=seed.COR_CALC)

        # Dica
        ws.merge_cells("A14:H14")
        self._apply_text_style(ws["A14"], "💡 Dica: Comece cadastrando suas compras de tecidos e linhas na aba 'Cadastros' → 'Compras'.", {"italic": True, "color": "006600"})

        # Larguras
        for letter, width in [("A", 30), ("B", 20), ("C", 15), ("D", 30), ("E", 20), ("F", 15), ("G", 25), ("H", 15)]:
            ws.column_dimensions[letter].width = width

    def _build_precificar(self) -> None:
        """Aba Precificar — Wizard em 3 etapas visuais."""
        ws = self._sheet("Precificar")

        # --- ETAPA 1: O QUE VOU FAZER ---
        ws.merge_cells("A1:H1")
        self._apply_text_style(ws["A1"], "ETAPA 1 — O QUE VOU FAZER", {"bold": True, "size": 16, "color": seed.COR_TEXTO_BRANCO, "fill": seed.COR_TITULO})
        for row in ws["A1:H1"]:
            for cell in row:
                self._apply_band_style(cell, {"fill": seed.COR_TITULO, "color": seed.COR_TEXTO_BRANCO})

        # Parâmetros Etapa 1
        for label, r in seed.ETAPA1_PARAMETROS:
            ws.cell(row=r, column=1, value=label).font = Font(bold=True)
            b = ws.cell(row=r, column=2)
            b.border = _BORDER
            b.fill = PatternFill("solid", fgColor=seed.COR_INPUT)
            if r == 7:  # Quantidade
                b.number_format = "0"

        # Valores padrão
        ws["B5"] = "Festa"
        ws["B6"] = "M"
        ws["B7"] = 1

        # Dicas
        ws.merge_cells("A8:H8")
        self._apply_text_style(ws["A8"], "📌 Ração = simples, brancas  |  Festa = detalhadas  |  Santo = refinadas, p/ médium", {"italic": True, "color": "006600"})

        # Botão próximo (visual)
        ws.merge_cells("A9:H9")
        btn = ws["A9"]
        btn.value = "[PRÓXIMO: MATERIAIS →]"
        btn.font = Font(bold=True, size=12, color=seed.COR_TEXTO_BRANCO)
        btn.fill = PatternFill("solid", fgColor="7030A0")
        btn.alignment = Alignment(horizontal="center")

        # --- ETAPA 2: MATERIAIS QUE VOU USAR ---
        ws.merge_cells("A10:H10")
        self._apply_text_style(ws["A10"], "ETAPA 2 — MATERIAIS QUE VOU USAR", {"bold": True, "size": 16, "color": seed.COR_TEXTO_BRANCO, "fill": seed.COR_TITULO})
        for row in ws["A10:H10"]:
            for cell in row:
                self._apply_band_style(cell, {"fill": seed.COR_TITULO, "color": seed.COR_TEXTO_BRANCO})

        # Cabeçalho tabela materiais
        for j, label in enumerate(seed.ETAPA2_TABELA_HEADER, start=1):
            self._style_header(ws.cell(row=11, column=j, value=label))

        # Linhas de entrada de materiais
        for r in seed.ETAPA2_TABELA_LINHAS:
            b = ws.cell(row=r, column=2)  # Qtd
            b.border = _BORDER
            b.fill = PatternFill("solid", fgColor=seed.COR_INPUT)
            # Unidade (auto via fórmula)
            ws.cell(row=r, column=3, value=xl_fn(seed.FORMULA_PRECIF_UNIDADE.format(r=r)))
            # Valor Unit. Aplicado
            d = ws.cell(row=r, column=4, value=xl_fn(seed.FORMULA_PRECIF_VALOR_APLICADO.format(r=r)))
            d.number_format = seed.NUMFMT_MOEDA
            # Subtotal
            e = ws.cell(row=r, column=5, value=xl_fn(seed.FORMULA_PRECIF_SUBTOTAL.format(r=r)))
            e.number_format = seed.NUMFMT_MOEDA

        # Linha exemplo
        a12 = ws["A12"]
        a12.value = "Tecido Voal 100% algodão"
        a12.border = _BORDER
        ws["B12"] = 2

        # Custo materiais (auto)
        ws.merge_cells("A22:C22")
        custo_cell = ws["A22"]
        custo_cell.value = "💰 Custo dos materiais (automático):"
        custo_cell.font = Font(bold=True, size=12, color="006600")
        custo_cell.fill = PatternFill("solid", fgColor="E2EFDA")
        # Fórmula na célula D22 (não mesclada)
        custo_val = ws["D22"]
        custo_val.value = xl_fn(seed.FORMULA_CUSTO_INSUMOS)
        custo_val.number_format = seed.NUMFMT_MOEDA
        custo_val.font = Font(bold=True, size=12, color="006600")
        custo_val.fill = PatternFill("solid", fgColor="E2EFDA")
        # Estender o fundo para E22:H22
        for col_letter in ["E", "F", "G", "H"]:
            cell = ws[f"{col_letter}22"]
            cell.fill = PatternFill("solid", fgColor="E2EFDA")

        # Botões navegação
        ws.merge_cells("A23:D23")
        btn_voltar = ws["A23"]
        btn_voltar.value = "[← VOLTAR]"
        btn_voltar.font = Font(bold=True, color="0066CC", underline="single")
        ws.merge_cells("E23:H23")
        btn_prox = ws["E23"]
        btn_prox.value = "[PRÓXIMO: TRABALHO →]"
        btn_prox.font = Font(bold=True, size=12, color=seed.COR_TEXTO_BRANCO)
        btn_prox.fill = PatternFill("solid", fgColor="7030A0")
        btn_prox.alignment = Alignment(horizontal="center")

        # --- ETAPA 3: MEU TRABALHO E LUCRO ---
        ws.merge_cells("A24:H24")
        self._apply_text_style(ws["A24"], "ETAPA 3 — MEU TRABALHO E LUCRO", {"bold": True, "size": 16, "color": seed.COR_TEXTO_BRANCO, "fill": seed.COR_TITULO})
        for row in ws["A24:H24"]:
            for cell in row:
                self._apply_band_style(cell, {"fill": seed.COR_TITULO, "color": seed.COR_TEXTO_BRANCO})

        # Parâmetros Etapa 3
        # Horas estimadas
        ws.cell(row=25, column=1, value="⏱️ Tempo estimado:").font = Font(bold=True)
        b25 = ws.cell(row=25, column=2)
        b25.border = _BORDER
        b25.fill = PatternFill("solid", fgColor=seed.COR_INPUT)
        b25.number_format = "0.0"
        ws.merge_cells("C25:H25")
        ws["C25"].value = "(sugerido: 5h p/ Festa M)"
        ws["C25"].font = Font(italic=True, color="666666")

        # Minha hora
        ws.cell(row=26, column=1, value="💲 Minha hora:").font = Font(bold=True)
        b26 = ws.cell(row=26, column=2)
        b26.value = xl_fn("=MinhaHora")
        b26.number_format = seed.NUMFMT_MOEDA
        b26.fill = PatternFill("solid", fgColor=seed.COR_CALC)
        b26.border = _BORDER
        ws.merge_cells("C26:H26")
        ws["C26"].value = "(configure em ⚙️ Configurações)"
        ws["C26"].font = Font(italic=True, color="666666")

        # Dificuldade
        ws.cell(row=27, column=1, value="📊 Dificuldade da peça:").font = Font(bold=True)
        b27 = ws.cell(row=27, column=2)
        b27.border = _BORDER
        b27.fill = PatternFill("solid", fgColor=seed.COR_INPUT)
        b27.value = "Médio"
        ws.merge_cells("C27:H27")
        ws["C27"].value = "→  Lucro sugerido: 40%  |  Fácil (30%)  |  Médio (40%)  |  Alto (50%)"
        ws["C27"].font = Font(italic=True, color="666666")

        # Margem extra
        ws.cell(row=28, column=1, value="🎯 Margem extra (opcional):").font = Font(bold=True)
        b28 = ws.cell(row=28, column=2)
        b28.border = _BORDER
        b28.fill = PatternFill("solid", fgColor=seed.COR_INPUT)
        b28.number_format = seed.NUMFMT_PCT
        b28.value = 0.10
        ws.merge_cells("C28:H28")
        ws["C28"].value = "(para imprevistos)"
        ws["C28"].font = Font(italic=True, color="666666")

        # --- PRÉVIA DO PREÇO (sempre visível) ---
        ws.merge_cells("A29:H29")
        self._apply_text_style(ws["A29"], "🎯 PRÉVIA DO PREÇO (atualiza em tempo real)", {"bold": True, "size": 14, "color": seed.COR_TEXTO_BRANCO, "fill": "375623"})
        for row in ws["A29:H29"]:
            for cell in row:
                self._apply_band_style(cell, {"fill": "375623", "color": seed.COR_TEXTO_BRANCO})

        calc_formulas = {
            30: ("Custo Materiais (R$)", "FORMULA_CUSTO_INSUMOS", seed.NUMFMT_MOEDA),
            31: ("Horas Estimadas (h)", "FORMULA_HORAS", "0.0"),
            32: ("Fator de Dificuldade", "FORMULA_FATOR", "0.0"),
            33: ("Mão de Obra (R$)", "FORMULA_MAO_DE_OBRA", seed.NUMFMT_MOEDA),
            34: ("Subtotal (R$)", "FORMULA_SUBTOTAL", seed.NUMFMT_MOEDA),
            35: ("Margem de Lucro (%)", "FORMULA_MARGEM_LUCRO", seed.NUMFMT_PCT),
            36: ("Preço Base (R$)", "FORMULA_PRECO_BASE", seed.NUMFMT_MOEDA),
            37: ("Margem Extra (%)", "MargemExtra", seed.NUMFMT_PCT),  # named range reference
            38: ("Preço Sugerido (R$)", "FORMULA_PRECO_SUGERIDO", seed.NUMFMT_MOEDA),
            39: ("Total (R$)", "FORMULA_TOTAL", seed.NUMFMT_MOEDA),
        }

        for r, (label, formula_ref, fmt) in calc_formulas.items():
            ws.cell(row=r, column=1, value=label).font = Font(bold=True)
            # MargemExtra é um named range, não uma constante do seed
            if formula_ref == "MargemExtra":
                formula = "MargemExtra"
            else:
                formula = xl_fn(getattr(seed, formula_ref))
            b = ws.cell(row=r, column=2, value=formula)
            b.number_format = fmt
            b.fill = PatternFill("solid", fgColor=seed.COR_CALC)
            b.border = _BORDER
            if r == 39:
                b.font = Font(bold=True, size=14, color="006600")

        # Botões finais
        ws.merge_cells("A40:C40")
        btn_voltar2 = ws["A40"]
        btn_voltar2.value = "[← VOLTAR]"
        btn_voltar2.font = Font(bold=True, color="0066CC", underline="single")
        ws.merge_cells("D40:F40")
        btn_salvar = ws["D40"]
        btn_salvar.value = "[SALVAR NO HISTÓRICO]"
        btn_salvar.font = Font(bold=True, size=12, color=seed.COR_TEXTO_BRANCO)
        btn_salvar.fill = PatternFill("solid", fgColor="375623")
        btn_salvar.alignment = Alignment(horizontal="center")
        ws.merge_cells("G40:H40")
        btn_nova = ws["G40"]
        btn_nova.value = "[NOVA PEÇA]"
        btn_nova.font = Font(bold=True, color="0066CC", underline="single")

        # Larguras
        for letter, width in [("A", 34), ("B", 18), ("C", 12), ("D", 20), ("E", 14), ("F", 12), ("G", 12), ("H", 12)]:
            ws.column_dimensions[letter].width = width

    def _build_cadastros(self) -> None:
        """Aba Cadastros — Índice visual para as 5 sub-seções de cadastro."""
        ws = self._sheet("Cadastros")

        ws.merge_cells("A1:H1")
        self._apply_text_style(ws["A1"], "CADASTROS", {"bold": True, "size": 18, "color": seed.COR_TEXTO_BRANCO, "fill": seed.COR_TITULO})
        for row in ws["A1:H1"]:
            for cell in row:
                self._apply_band_style(cell, {"fill": seed.COR_TITULO, "color": seed.COR_TEXTO_BRANCO})

        # Seções como cards
        sections = [
            ("A3:B3", "📦 INSUMOS", "Tecidos, Linhas, Aviamentos, Elásticos, Outros", "70AD47", "Insumos"),
            ("D3:E3", "👗 TIPOS DE ROUPA", "Ração, Festa, Santo", "2E75B6", "Tipos"),
            ("F3:G3", "📏 TAMANHOS", "PP, P, M, G, GG com faixas etárias", "2E75B6", "Tamanhos"),
            ("A5:B5", "⏱️ PADRÕES (HORAS/DIFICULDADE)", "Matriz Tipo × Tamanho com horas e nível", "7030A0", "Padronizacao"),
            ("D5:E5", "💰 COMPRAS", "Registrar compras de insumos (calcula valor unitário)", "FFC000", "Compras"),
        ]

        for rng, title, desc, color, target_sheet in sections:
            a1, _ = rng.split(":")
            ws.merge_cells(rng)
            self._apply_text_style(ws[a1], title, {"bold": True, "size": 12, "color": seed.COR_TEXTO_BRANCO, "fill": color})
            for row in ws[rng]:
                for cell in row:
                    self._apply_band_style(cell, {"fill": color, "color": seed.COR_TEXTO_BRANCO})

            # Descrição na linha abaixo
            desc_row = int(a1[1:]) + 1
            ws.merge_cells(f"{a1[0]}{desc_row}:{rng.split(':')[1][0]}{desc_row}")
            desc_cell = ws[f"{a1[0]}{desc_row}"]
            desc_cell.value = desc
            desc_cell.font = Font(italic=True, color="666666")
            desc_cell.fill = PatternFill("solid", fgColor="F2F2F2")

        # Larguras
        for letter, width in [("A", 25), ("B", 25), ("C", 2), ("D", 25), ("E", 25), ("F", 25), ("G", 25), ("H", 10)]:
            ws.column_dimensions[letter].width = width

    def _build_configuracoes(self) -> None:
        """Aba Configurações — Parâmetros editáveis (visível, acessada por botão)."""
        ws = self._sheet("Configuracoes")
        meta = seed.SHEET_META["Configuracoes"]

        # Cabeçalhos
        for j, (label, width, fmt) in enumerate(meta["headers"], start=1):
            ws.cell(row=1, column=j, value=label)
            self._style_header(ws.cell(row=1, column=j))
            cd = ws.column_dimensions[col(j)]
            cd.width = width
            if fmt:
                cd.number_format = fmt
        ws.freeze_panes = meta["freeze"]

        # Seção: Parâmetros principais
        ws.merge_cells("A1:C1")
        self._apply_text_style(ws["A1"], "PARÂMETROS PRINCIPAIS", {"bold": True, "fill": seed.COR_SECAO})

        for i, (label, chave, desc) in enumerate(seed.CONFIGURACOES_CAMPOS):
            r = i + 2
            ws.cell(row=r, column=1, value=label).font = Font(bold=True)
            b = ws.cell(row=r, column=2)
            b.border = _BORDER
            b.fill = PatternFill("solid", fgColor=seed.COR_INPUT)
            ws.cell(row=r, column=3, value=desc).font = Font(italic=True, color="666666")
            if "R$" in label:
                b.number_format = seed.NUMFMT_MOEDA

        # Valores padrão
        ws["B2"] = 15.0
        ws["B2"].number_format = seed.NUMFMT_MOEDA
        ws["B3"] = "maior"
        ws["B4"] = 0.0
        ws["B4"].number_format = seed.NUMFMT_MOEDA

        # Seção: Regras de lucro
        ws.merge_cells("A6:C6")
        self._apply_text_style(ws["A6"], "REGRAS DE LUCRO (Régua de Margem)", {"bold": True, "fill": seed.COR_SECAO})

        # Cabeçalho régua
        self._style_header(ws.cell(row=7, column=1, value="Nível"))
        self._style_header(ws.cell(row=7, column=2, value="Fator Máx"))
        self._style_header(ws.cell(row=7, column=3, value="Margem Lucro %"))

        for i, (nivel, fator, margem) in enumerate(seed.REGRAS_LUCRO_CAMPOS):
            r = i + 8
            ws.cell(row=r, column=1, value=nivel)
            b = ws.cell(row=r, column=2, value=fator)
            b.number_format = "0.0"
            c = ws.cell(row=r, column=3, value=margem)
            c.number_format = seed.NUMFMT_PCT
            for col_idx in (1, 2, 3):
                ws.cell(row=r, column=col_idx).border = _BORDER
                if i % 2 == 0:
                    ws.cell(row=r, column=col_idx).fill = PatternFill("solid", fgColor="F2F2F2")

        # Botão restaurar
        ws.merge_cells("A12:C12")
        btn = ws["A12"]
        btn.value = "[RESTAURAR PADRÕES ORIGINAIS]"
        btn.font = Font(bold=True, color="CC0000", underline="single")

    def _build_historico(self) -> None:
        """Aba Histórico — Tabela limpa com dados do Precos."""
        ws = self._sheet("Historico")
        meta = seed.SHEET_META["Historico"]

        for j, (label, width, fmt) in enumerate(meta["headers"], start=1):
            ws.cell(row=1, column=j, value=label)
            self._style_header(ws.cell(row=1, column=j))
            cd = ws.column_dimensions[col(j)]
            cd.width = width
            if fmt:
                cd.number_format = fmt
        ws.freeze_panes = meta["freeze"]

        # Dados de exemplo (mesmo seed de Precos)
        for i, item in enumerate(seed.SEED_PRECOS):
            vals = list(item.as_row())
            vals[1] = date_serial(item.data)
            for j, val in enumerate(vals, start=1):
                ws.cell(row=i + 2, column=j, value=val)

        # Filtro automático
        ws.auto_filter.ref = f"A1:{col(len(meta['headers']))}{len(seed.SEED_PRECOS) + 1}"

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