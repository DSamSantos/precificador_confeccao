"""Testes do gerador fallback do Precificador (openpyxl + pytest).

Valida a estrutura do workbook gerado: abas, cabeçalhos, seeds,
fórmulas-chave, validações de dados e nomes definidos. Também reabre o
arquivo do build primário (officecli) quando disponível, para garantir
paridade entre os dois geradores.
"""

from __future__ import annotations

from pathlib import Path

import openpyxl
import pytest

from precificador_builder import seed
from precificador_builder.builder import WorkbookBuilder

ROOT = Path(__file__).resolve().parent.parent
PRIMARIO = ROOT / "Precificador.xlsx"


@pytest.fixture(scope="module")
def wb():
    return WorkbookBuilder().build_all().wb


def test_abas_e_ordem(wb):
    assert wb.sheetnames == seed.SHEET_ORDER


def test_cabecalhos_abas_dados(wb):
    for nome in seed.SHEET_ORDER:
        if nome == "Precificacao":
            continue
        ws = wb[nome]
        esperados = [rotulo for rotulo, _larg, _fmt in seed.SHEET_META[nome]["headers"]]
        obtidos = [ws.cell(row=1, column=j).value for j in range(1, len(esperados) + 1)]
        assert obtidos == esperados, f"cabeçalho de {nome}"


def test_contagem_seeds(wb):
    assert wb["Insumos"].max_row - 1 >= len(seed.SEED_INSUMOS) >= 10
    assert wb["Tipos"].max_row - 1 == 3
    assert wb["Tamanhos"].max_row - 1 == 5
    assert wb["Padronizacao"].max_row - 1 == 15  # 3 tipos x 5 tamanhos
    assert wb["Compras"].max_row - 1 >= len(seed.SEED_COMPRAS)


def test_formulas_chave(wb):
    assert str(wb["Compras"]["G2"].value).startswith("=IF(")
    assert "VLOOKUP" in str(wb["Padronizacao"]["D2"].value)
    assert "SUM(E12:E21)" in str(wb["Precificacao"]["B24"].value)
    assert "PRECO_SUGERIDO*QTD_PECAS" in str(wb["Precificacao"]["B32"].value)
    assert "MAXIFS" in str(wb["Precificacao"]["D12"].value) or "MAX" in str(wb["Precificacao"]["D12"].value)


def test_validacoes_e_nomes(wb):
    total_dv = sum(len(ws.data_validations.dataValidation) for ws in wb.worksheets)
    assert total_dv >= len(seed.DROPDOWNS)
    nomes = set(wb.defined_names.keys())
    for nome, _ref in seed.NAMED_RANGES:
        assert nome in nomes, f"nome definido ausente: {nome}"


def test_paridade_com_build_primario(wb):
    if not PRIMARIO.exists():
        pytest.skip("Precificador.xlsx do build primário não encontrado")
    primario = openpyxl.load_workbook(PRIMARIO, data_only=False)
    assert primario.sheetnames == wb.sheetnames
    assert str(primario["Precificacao"]["B24"].value) == str(wb["Precificacao"]["B24"].value)
    assert str(primario["Compras"]["G2"].value) == str(wb["Compras"]["G2"].value)
