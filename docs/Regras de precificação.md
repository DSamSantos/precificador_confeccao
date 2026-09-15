# Regras de precificação

Fonte de verdade do domínio: `docs/Contexto geral.md`. Este documento registra
como as regras foram implementadas no `Precificador.xlsx` gerado.

## Fórmula do preço

- **Valor Unit. Aplicado** (por insumo na tela `Precificacao`):
  `MAXIFS(Compras.ValorUnitário; Compras.Insumo; insumo)` — ou o último valor,
  conforme `Config!B3` (`regra_valor_insumo` = `maior` | `ultimo`).
- **Custo Insumos (CI)** = `SUM(E12:E21)` — soma dos subtotais (qtd × valor aplicado).
- **Mão de Obra (MO)** = `HORAS_ESTIMADAS × VH_BASE` (`Config!B2`, R$ 15,00).
- **Horas e Fator** vêm da `Padronizacao` pela chave `TIPO&"-"&TAMANHO`
  (`INDEX` + `MATCH`; fator padrão 1 se não encontrado).
- **Subtotal** = `(CI + MO) × FATOR`.
- **Margem Lucro %** = `INDEX(ReguaMargem; MATCH(FATOR; FatorMáx; 1))` (lookup aproximado).
- **Preço Base (PB)** = `SUBTOTAL × (1 + MARGEM_LUCRO)`.
- **Preço Sugerido (PS)** = `MAX(PB × (1 + MARGEM_EXTRA); VALOR_MIN_PECA)`.
- **Total** = `PS × QTD_PECAS`.

## Régua de margem (`ReguaMargem`)

| Nível | Fator Máx | Margem Lucro % |
|---|---|---|
| Fácil | 1,0 | 30% |
| Médio | 1,5 | 40% |
| Alto | 99 | 50% |

Faixas abertas: a costureira pode ajustar os percentuais e limites.

## Regras de negócio aplicadas

- Sem controle de estoque/saída no MVP — apenas valor investido por insumo.
- Aplica-se o **maior valor pago** por insumo por padrão (protege a margem).
- `Precos` é preenchido por **cópia manual** dos valores calculados (sem VBA no MVP).
- Dropdowns (validação de dados) em: `Insumos` (Categoria/Unidade/Ativo),
  `Compras.Insumo` (→ `Insumos`), `Padronizacao` (→ `Tipos`/`Tamanhos`),
  `Precificacao` (insumos, tipo, tamanho) e `Precos` (tipo/tamanho).

## Checklist de validação manual (no Excel)

1. Abrir `Precificador.xlsx` e confirmar as 9 abas na ordem:
   `Config`, `ReguaMargem`, `Insumos`, `Compras`, `Tipos`, `Tamanhos`,
   `Padronizacao`, `Precificacao`, `Precos`.
2. Em `Compras`, adicionar uma compra exemplo e conferir `Valor Unitário` (= Total/Qtd).
3. Em `Precificacao`, escolher Tipo `Festa` + Tamanho `M`, lançar 2 m de
   `Tecido Voal 100% algodão` e conferir: CI ≈ R$ 24,00; MO = 5 h × R$ 15,00 =
   R$ 75,00; Subtotal = (24 + 75) × 1,4 = R$ 138,60;
   PB = 138,60 × 1,4 = R$ 194,04; PS (extra 10%) ≈ R$ 213,44.
4. Conferir os dropdowns (tipo, tamanho, insumos) e os nomes definidos
   (`VH_BASE`, `TIPO`, `CUSTO_INSUMOS`, `PRECO_BASE`, etc.).

> Limitação: openpyxl/officecli não recalculam fórmulas no arquivo salvo;
> o Excel recalcula ao abrir. Os testes validam estrutura e texto das fórmulas.
