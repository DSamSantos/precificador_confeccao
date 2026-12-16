"""Seed e layout do Precificador (fonte única)."""
from __future__ import annotations
from typing import Dict, List, Tuple
from .model import Compra, Insumo, Padrao, Preco, Tamanho, Tipo

CATEGORIAS = ["Tecido", "Linha", "Aviamento", "Elástico", "Outros"]
UNIDADES = ["m", "cm", "un", "g", "rolo"]
FAIXAS_ETARIAS = ["Bebê", "Criança", "Adulto", "Unissex"]

MAX_ROWS_ENTRY = 500
MAX_ROWS_REF = 200

CONFIG_ROWS: List[Tuple[str, object, str]] = [
    ("valor_hora_base", 15.0, "Valor da hora de mão de obra (R$)"),
    ("regra_valor_insumo", "maior", "maior preço pago ou último (maior|ultimo)"),
    ("valor_min_peça", 0.0, "Piso mínimo por peça (R$)"),
]

REGUA_MARGEM: List[Tuple[str, float, float]] = [
    ("Fácil", 1.0, 0.30), ("Médio", 1.5, 0.40), ("Alto", 99.0, 0.50),
]

SEED_INSUMOS: List[Insumo] = [
    Insumo("INS-001", "Tecido Voal 100% algodão", "Tecido", "m"),
    Insumo("INS-002", "Tecido Oxford", "Tecido", "m"),
    Insumo("INS-003", "Tecido Cetim", "Tecido", "m"),
    Insumo("INS-004", "Renda Guipir", "Aviamento", "m"),
    Insumo("INS-005", "Linha de Costura", "Linha", "un"),
    Insumo("INS-006", "Elástico 2cm", "Elástico", "m"),
    Insumo("INS-007", "Fita de Viés", "Aviamento", "m"),
    Insumo("INS-008", "Botões", "Aviamento", "un"),
    Insumo("INS-009", "Colchetes", "Aviamento", "un"),
    Insumo("INS-010", "Pérolas", "Aviamento", "un"),
]

SEED_TIPOS: List[Tipo] = [
    Tipo("TIP-001", "Ração", "Roupas simples, sem muitos detalhes, geralmente brancas."),
    Tipo("TIP-002", "Festa", "Roupas detalhadas, tecidos e acabamentos rebuscados."),
    Tipo("TIP-003", "Santo", "Roupas para médium; tecidos refinados, sobreposições e acabamentos rebuscados."),
]

SEED_TAMANHOS: List[Tamanho] = [
    Tamanho("TAM-001", "PP", "Bebê", 1),
    Tamanho("TAM-002", "P", "Criança", 2),
    Tamanho("TAM-003", "M", "Criança", 3),
    Tamanho("TAM-004", "G", "Adulto", 4),
    Tamanho("TAM-005", "GG", "Adulto", 5),
]

_PADRAO_BASE: List[Tuple[str, str, float, float]] = [
    ("Ração", "PP", 1.5, 1.0), ("Ração", "P", 2.0, 1.0), ("Ração", "M", 2.5, 1.1),
    ("Ração", "G", 3.0, 1.2), ("Ração", "GG", 3.5, 1.3),
    ("Festa", "PP", 3.0, 1.2), ("Festa", "P", 4.0, 1.3), ("Festa", "M", 5.0, 1.4),
    ("Festa", "G", 6.0, 1.5), ("Festa", "GG", 7.0, 1.6),
    ("Santo", "PP", 5.0, 1.5), ("Santo", "P", 6.5, 1.7), ("Santo", "M", 8.0, 1.9),
    ("Santo", "G", 9.5, 2.1), ("Santo", "GG", 11.0, 2.4),
]

SEED_PADRONIZACAO: List[Padrao] = [
    Padrao(f"PAD-{i:03d}", t, tam, h, f, "Padrão inicial ajustável pela costureira")
    for i, (t, tam, h, f) in enumerate(_PADRAO_BASE, start=1)
]

SEED_COMPRAS: List[Compra] = [
    Compra("COM-001", "2026-09-01", "Tecido Voal 100% algodão", 10.0, 120.00, "Fornecedor A", ""),
    Compra("COM-002", "2026-09-01", "Linha de Costura", 20.0, 40.00, "Fornecedor A", ""),
    Compra("COM-003", "2026-09-02", "Elástico 2cm", 5.0, 15.00, "Fornecedor B", ""),
]

SEED_PRECOS: List[Preco] = [
    Preco("PRC-001", "2026-09-01", "Festa", "M", "Criança", 1,
          35.00, 75.00, 1.4, 154.00, 0.40, 215.60, 0.10, 237.16, 237.16),
]

# ---------------------------------------------------------------------------
NUMFMT_MOEDA = '"R$" #,##0.00'
NUMFMT_PCT = '0.0%'
NUMFMT_DATA = 'yyyy-mm-dd'
NUMFMT_BOOL = '@'

SHEET_META: Dict[str, Dict[str, object]] = {
    # ===== ABAS VISÍVEIS (interface do usuário) =====
    "Inicio": {
        "headers": [],
        "freeze": "A2",
        "tab": "4472C4",  # azul principal
    },
    "Precificar": {
        "headers": [],
        "freeze": "none",
        "tab": "7030A0",  # roxo/vinho (dinheiro)
    },
    "Cadastros": {
        "headers": [],
        "freeze": "A2",
        "tab": "70AD47",  # verde (cadastros)
    },
    "Historico": {
        "headers": [
            ("ID", 10, None),
            ("Data", 12, NUMFMT_DATA),
            ("Tipo", 12, None),
            ("Tamanho", 12, None),
            ("Faixa Etária", 14, None),
            ("Qtd", 8, "0"),
            ("Custo Insumos", 13, NUMFMT_MOEDA),
            ("Mão de Obra", 13, NUMFMT_MOEDA),
            ("Fator", 8, "0.0"),
            ("Subtotal", 14, NUMFMT_MOEDA),
            ("Margem Lucro %", 14, NUMFMT_PCT),
            ("Preço Base", 14, NUMFMT_MOEDA),
            ("Margem Extra %", 14, NUMFMT_PCT),
            ("Preço Sugerido", 14, NUMFMT_MOEDA),
            ("Total", 14, NUMFMT_MOEDA),
        ],
        "freeze": "A2",
        "tab": "C00000",  # preto/cinza escuro (histórico)
    },
    "Configuracoes": {
        "headers": [
            ("Chave", 28, None),
            ("Valor", 14, None),
            ("Descrição", 62, None),
        ],
        "freeze": "A2",
        "tab": "FFC000",  # amarelo/laranja (configurações)
    },
    # ===== ABAS TÉCNICAS (ocultas VeryHidden) =====
    "ReguaMargem": {
        "headers": [
            ("Nível", 14, None),
            ("Fator Máx", 12, "0.0"),
            ("Margem Lucro %", 16, NUMFMT_PCT),
        ],
        "freeze": "A2",
        "tab": "2E75B6",
    },
    "Insumos": {
        "headers": [
            ("ID", 10, None),
            ("Nome", 34, None),
            ("Categoria", 14, None),
            ("Unidade", 10, None),
            ("Ativo", 8, NUMFMT_BOOL),
        ],
        "freeze": "A2",
        "tab": "70AD47",
    },
    "Compras": {
        "headers": [
            ("ID", 10, None),
            ("Data", 12, NUMFMT_DATA),
            ("Insumo", 32, None),
            ("Quantidade", 12, "0.###"),
            ("Unidade", 10, None),
            ("Valor Total", 14, NUMFMT_MOEDA),
            ("Valor Unitário", 14, NUMFMT_MOEDA),
            ("Fornecedor", 20, None),
            ("Observação", 32, None),
        ],
        "freeze": "A2",
        "tab": "70AD47",
    },
    "Tipos": {
        "headers": [
            ("ID", 10, None),
            ("Nome", 14, None),
            ("Descrição", 66, None),
            ("Ativo", 8, NUMFMT_BOOL),
        ],
        "freeze": "A2",
        "tab": "2E75B6",
    },
    "Tamanhos": {
        "headers": [
            ("ID", 10, None),
            ("Tamanho", 12, None),
            ("Faixa Etária", 16, None),
            ("Ordem", 10, "0"),
        ],
        "freeze": "A2",
        "tab": "2E75B6",
    },
    "Padronizacao": {
        "headers": [
            ("ID", 10, None),
            ("Tipo", 12, None),
            ("Tamanho", 12, None),
            ("Faixa Etária", 16, None),
            ("Chave", 18, None),
            ("Horas Estimadas", 14, "0.0"),
            ("Fator Dificuldade", 16, "0.0"),
            ("Observação", 42, None),
        ],
        "freeze": "A2",
        "tab": "2E75B6",
    },
    # ===== ABA DE DADOS BRUTOS (oculta) =====
    "Precos": {
        "headers": [
            ("ID", 10, None),
            ("Data", 12, NUMFMT_DATA),
            ("Tipo", 12, None),
            ("Tamanho", 12, None),
            ("Faixa Etária", 14, None),
            ("Qtd", 8, "0"),
            ("Custo Insumos", 13, NUMFMT_MOEDA),
            ("Mão de Obra", 13, NUMFMT_MOEDA),
            ("Fator", 8, "0.0"),
            ("Subtotal", 14, NUMFMT_MOEDA),
            ("Margem Lucro %", 14, NUMFMT_PCT),
            ("Preço Base", 14, NUMFMT_MOEDA),
            ("Margem Extra %", 14, NUMFMT_PCT),
            ("Preço Sugerido", 14, NUMFMT_MOEDA),
            ("Total", 14, NUMFMT_MOEDA),
        ],
        "freeze": "A2",
        "tab": "C00000",
    },
}

SHEET_ORDER: List[str] = [
    # Abas visíveis (ordem de navegação do usuário)
    "Inicio", "Precificar", "Cadastros", "Historico", "Configuracoes",
    # Abas técnicas (ocultas VeryHidden via builder)
    "ReguaMargem", "Insumos", "Compras", "Tipos",
    "Tamanhos", "Padronizacao",
    # Aba de dados brutos (oculta)
    "Precos",
]
# ---------------------------------------------------------------------------

DROPDOWNS: List[Tuple[str, str, str, str]] = [
    ("Insumos", f"C2:C{MAX_ROWS_ENTRY}", "list", ",".join(CATEGORIAS)),
    ("Insumos", f"D2:D{MAX_ROWS_ENTRY}", "list", ",".join(UNIDADES)),
    ("Insumos", f"E2:E{MAX_ROWS_ENTRY}", "list", "S,N"),
    ("Tamanhos", f"C2:C{MAX_ROWS_ENTRY}", "list", ",".join(FAIXAS_ETARIAS)),
    ("Compras", f"C2:C{MAX_ROWS_ENTRY}", "ref", f"Insumos!$B$2:$B${MAX_ROWS_REF}"),
    ("Padronizacao", f"B2:B{MAX_ROWS_ENTRY}", "ref", f"Tipos!$B$2:$B${MAX_ROWS_REF}"),
    ("Padronizacao", f"C2:C{MAX_ROWS_ENTRY}", "ref", f"Tamanhos!$B$2:$B${MAX_ROWS_REF}"),
    ("Precificar", "A12:A21", "ref", f"Insumos!$B$2:$B${MAX_ROWS_REF}"),
    ("Precificar", "B5", "ref", f"Tipos!$B$2:$B${MAX_ROWS_REF}"),
    ("Precificar", "B6", "ref", f"Tamanhos!$B$2:$B${MAX_ROWS_REF}"),
    ("Precos", f"C2:C{MAX_ROWS_ENTRY}", "ref", f"Tipos!$B$2:$B${MAX_ROWS_REF}"),
    ("Precos", f"D2:D{MAX_ROWS_ENTRY}", "ref", f"Tamanhos!$B$2:$B${MAX_ROWS_REF}"),
]

NAMED_RANGES: List[Tuple[str, str]] = [
    # Nomes amigáveis (linguagem do domínio)
    ("MinhaHora", "Configuracoes!$B$2"),
    ("RegraValorInsumo", "Configuracoes!$B$3"),
    ("ValorMinimoPeca", "Configuracoes!$B$4"),
    ("TipoEscolhido", "Precificar!$B$5"),
    ("TamanhoEscolhido", "Precificar!$B$6"),
    ("QtdPecas", "Precificar!$B$7"),
    ("MargemExtra", "Precificar!$B$8"),
    ("CustoMateriais", "Precificar!$B$24"),
    ("HorasEstimadas", "Precificar!$B$25"),
    ("FatorDificuldade", "Precificar!$B$26"),
    ("MaoDeObra", "Precificar!$B$27"),
    ("Subtotal", "Precificar!$B$28"),
    ("PorcentagemLucro", "Precificar!$B$29"),
    ("PrecoBase", "Precificar!$B$30"),
    ("PrecoSugerido", "Precificar!$B$31"),
    ("TotalPecas", "Precificar!$B$32"),
    # Nomes legados (compatibilidade com fórmulas existentes)
    ("VH_BASE", "Configuracoes!$B$2"),
    ("REGRA_VALOR_INSUMO", "Configuracoes!$B$3"),
    ("VALOR_MIN_PECA", "Configuracoes!$B$4"),
    ("TIPO", "Precificar!$B$5"),
    ("TAMANHO", "Precificar!$B$6"),
    ("QTD_PECAS", "Precificar!$B$7"),
    ("MARGEM_EXTRA", "Precificar!$B$8"),
    ("CUSTO_INSUMOS", "Precificar!$B$24"),
    ("HORAS_ESTIMADAS", "Precificar!$B$25"),
    ("FATOR", "Precificar!$B$26"),
    ("MAO_DE_OBRA", "Precificar!$B$27"),
    ("SUBTOTAL", "Precificar!$B$28"),
    ("MARGEM_LUCRO", "Precificar!$B$29"),
    ("PRECO_BASE", "Precificar!$B$30"),
    ("PRECO_SUGERIDO", "Precificar!$B$31"),
    ("TOTAL", "Precificar!$B$32"),
]

FORMULA_COMPRA_UNIDADE = '=IF(C{r}="","",VLOOKUP(C{r},Insumos!$B$2:$D$200,3,0))'
FORMULA_COMPRA_VALOR_UNIT = '=IF(OR(F{r}="",D{r}=""),"",F{r}/D{r})'
FORMULA_PADRAO_FAIXA = '=IF(C{r}="","",VLOOKUP(C{r},Tamanhos!$B$2:$D$200,2,0))'
FORMULA_PADRAO_CHAVE = '=IF(B{r}="","",B{r}&"-"&C{r})'
FORMULA_PRECIF_UNIDADE = '=IF(A{r}="","",VLOOKUP(A{r},Insumos!$B$2:$D$200,3,0))'
FORMULA_PRECIF_VALOR_APLICADO = (
    '=IF(A{r}="","",IF(RegraValorInsumo="ultimo",'
    'LOOKUP(2,1/(Compras!$C$2:$C$500=A{r}),Compras!$G$2:$G$500),'
    'MAXIFS(Compras!$G$2:$G$500,Compras!$C$2:$C$500,A{r})))'
)
FORMULA_PRECIF_SUBTOTAL = '=IF(B{r}="","",B{r}*D{r})'
FORMULA_CUSTO_INSUMOS = '=IF(COUNT(E12:E21)=0,"",SUM(E12:E21))'
FORMULA_HORAS = (
    '=IF(TipoEscolhido="","",IFERROR(INDEX(Padronizacao!$F$2:$F$500,'
    'MATCH(TipoEscolhido&"-"&TamanhoEscolhido,Padronizacao!$E$2:$E$500,0)),""))'
)
FORMULA_FATOR = (
    '=IF(TipoEscolhido="","",IFERROR(INDEX(Padronizacao!$G$2:$G$500,'
    'MATCH(TipoEscolhido&"-"&TamanhoEscolhido,Padronizacao!$E$2:$E$500,0)),1))'
)
FORMULA_MAO_DE_OBRA = '=IF(HorasEstimadas="","",HorasEstimadas*MinhaHora)'
FORMULA_SUBTOTAL = '=IF(FatorDificuldade="","",(CustoMateriais+MaoDeObra)*FatorDificuldade)'
FORMULA_MARGEM_LUCRO = (
    '=IF(FatorDificuldade="","",IFERROR(INDEX(ReguaMargem!$C$2:$C$100,'
    'MATCH(FatorDificuldade,ReguaMargem!$B$2:$B$100,1)),""))'
)
FORMULA_PRECO_BASE = '=IF(Subtotal="","",Subtotal*(1+PorcentagemLucro))'
FORMULA_PRECO_SUGERIDO = (
    '=IF(PrecoBase="","",MAX(PrecoBase*(1+MargemExtra),ValorMinimoPeca))'
)
FORMULA_TOTAL = '=IF(PrecoSugerido="","",PrecoSugerido*QtdPecas)'

COR_TITULO = "2F5496"
COR_HEADER = "4472C4"
COR_SECAO = "D9E2F3"
COR_INPUT = "FFF2CC"
COR_CALC = "E7E6E6"
COR_TEXTO_BRANCO = "FFFFFF"

PRECIF_TITULO = "PRECIFICADOR DE PEÇAS"
PRECIF_SUBTITULO = "Formação de preço — insumos + mão de obra + margem"

# --- Novas constantes para abas visuais ---

INICIO_TITULO = "PRECIFICADOR DA DANIELLE"
INICIO_SUBTITULO = "Olá, Danielle! Vamos precificar sua peça hoje?"

INICIO_CARDS = [
    ("💰 PRECIFICAR", "Nova peça", "Precificar"),
    ("📦 CADASTRAR", "Compras / Insumos", "Cadastros"),
    ("📋 HISTÓRICO", "Ver preços anteriores", "Historico"),
]

INICIO_RESUMO_LABELS = [
    ("Insumos cadastrados:", "InsumosCount"),
    ("Tipos de roupa:", "TiposCount"),
    ("Última compra:", "UltimaCompra"),
    ("Peças precificadas:", "PrecosCount"),
]

CONFIGURACOES_CAMPOS = [
    ("Minha Hora (R$)", "valor_hora_base", "Valor da hora de mão de obra"),
    ("Regra Valor Insumo", "regra_valor_insumo", "maior | ultimo"),
    ("Preço Mínimo Peça (R$)", "valor_min_peça", "Piso opcional por peça"),
]

REGRAS_LUCRO_CAMPOS = [
    ("Fácil", 1.0, 0.30),
    ("Médio", 1.5, 0.40),
    ("Alto", 99.0, 0.50),
]

# Parâmetros da Etapa 1 — O QUE VOU FAZER
ETAPA1_PARAMETROS = [
    ("Tipo de Roupa", 5),
    ("Tamanho", 6),
    ("Quantidade", 7),
]

# Entrada de materiais da Etapa 2 — MATERIAIS QUE VOU USAR
ETAPA2_TABELA_HEADER = ["Material", "Qtd Usada/Peça", "Unidade", "Valor Unit. Aplicado", "Subtotal"]
ETAPA2_TABELA_LINHAS = range(12, 22)

# Cálculos da Etapa 3 — MEU TRABALHO E LUCRO
ETAPA3_CALCULO = [
    ("Custo Materiais (R$)", 24),
    ("Horas Estimadas (h)", 25),
    ("Fator de Dificuldade", 26),
    ("Mão de Obra (R$)", 27),
    ("Subtotal (R$)", 28),
    ("Margem de Lucro (%)", 29),
    ("Preço Base (R$)", 30),
    ("Margem Extra (%)", 31),
    ("Preço Sugerido (R$)", 32),
    ("Total (R$)", 33),
]

# Compatibilidade (nomes antigos usados pelo builder)
PRECIF_PARAMETROS = ETAPA1_PARAMETROS
PRECIF_TABELA_HEADER = ETAPA2_TABELA_HEADER
PRECIF_TABELA_LINHAS = ETAPA2_TABELA_LINHAS
PRECIF_CALCULO = ETAPA3_CALCULO