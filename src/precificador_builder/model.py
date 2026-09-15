"""Modelo de dados do Precificador (fonte única do schema).

Dataclasses usadas pelo gerador openpyxl (fallback) e como referência
para o emissor de comandos do officecli (build primário).
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import List


@dataclass
class Insumo:
    id: str
    nome: str
    categoria: str
    unidade: str
    ativo: str = "S"

    def as_row(self) -> List[object]:
        return [self.id, self.nome, self.categoria, self.unidade, self.ativo]


@dataclass
class Tipo:
    id: str
    nome: str
    descricao: str
    ativo: str = "S"

    def as_row(self) -> List[object]:
        return [self.id, self.nome, self.descricao, self.ativo]


@dataclass
class Tamanho:
    id: str
    tamanho: str
    faixa_etaria: str
    ordem: int

    def as_row(self) -> List[object]:
        return [self.id, self.tamanho, self.faixa_etaria, self.ordem]


@dataclass
class Padrao:
    """Padronização: horas estimadas e fator de dificuldade por (tipo, tamanho)."""

    id: str
    tipo: str
    tamanho: str
    horas_estimadas: float
    fator_dificuldade: float
    observacao: str = ""

    def as_row(self) -> List[object]:
        # A coluna Chave é gerada por fórmula (Tipo&"-"&Tamanho) no builder.
        return [self.id, self.tipo, self.tamanho, self.horas_estimadas,
                self.fator_dificuldade, self.observacao]


@dataclass
class Compra:
    id: str
    data: str
    insumo: str
    quantidade: float
    valor_total: float
    fornecedor: str = ""
    observacao: str = ""

    def as_row(self) -> List[object]:
        # Unidade e Valor Unitário são preenchidos por fórmula no builder.
        return [self.id, self.data, self.insumo, self.quantidade,
                self.valor_total, self.fornecedor, self.observacao]


@dataclass
class Preco:
    """Registro histórico de um preço calculado (cópia manual dos valores)."""

    id: str
    data: str
    tipo: str
    tamanho: str
    faixa_etaria: str
    qtd: int
    custo_insumos: float
    mao_de_obra: float
    fator: float
    subtotal: float
    margem_lucro: float
    preco_base: float
    margem_extra: float
    preco_sugerido: float
    total: float

    def as_row(self) -> List[object]:
        return [self.id, self.data, self.tipo, self.tamanho, self.faixa_etaria,
                self.qtd, self.custo_insumos, self.mao_de_obra, self.fator,
                self.subtotal, self.margem_lucro, self.preco_base,
                self.margem_extra, self.preco_sugerido, self.total]