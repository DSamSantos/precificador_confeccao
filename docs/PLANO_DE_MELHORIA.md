# Plano de Melhoria — Precificador

**Objetivo:** Transformar o MVP (planilha técnica) em uma ferramenta de uso diário intuitiva para Danielle Corrêa, costureira autônoma sem afinidade tecnológica/matemática avançada.

---

## 1. Diagnóstico Atual (Pontos de Dor)

| Área | Problema | Impacto na Danielle |
|------|----------|---------------------|
| **Onboarding** | Arquivo abre na aba `Config` (dados técnicos), sem guia visual | Não sabe por onde começar; medo de "quebrar" a planilha |
| **Navegação** | 9 abas com nomes técnicos (`ReguaMargem`, `Padronizacao`) | Carga cognitiva alta; não sabe qual aba usar para quê |
| **Entrada de dados** | `Compras` exige preencher 9 colunas, fórmulas visíveis | Processo lento, propenso a erros, intimidador |
| **Precificação** | Tela única com 10 linhas de insumos, fórmulas expostas, terminologia técnica ("Fator Dificuldade", "Margem Lucro %") | Não entende o que cada campo faz; não confia no resultado |
| **Feedback visual** | Cores funcionais (amarelo=input, cinza=cálculo) mas sem hierarquia clara | Não distingue o que deve preencher vs. o que é automático |
| **Histórico** | Aba `Precos` requer cópia manual de 15 colunas | Quase nunca usado; perde rastreabilidade |
| **Ajuste de parâmetros** | `Config` e `ReguaMargem` expostos como abas normais | Risco de alterar valores críticos sem querer |
| **Validação** | Dropdowns existem mas sem mensagens orientativas | Erros silenciosos; não sabe o que escolher |
| **Unidades** | Mistura m, cm, un, g, rolo sem conversão automática | Confusão na hora de lançar qtd usada/peça |
| **Responsividade** | Planilha fixa, não adapta a telas pequenas (notebook) | Uso desconfortável no dia a dia |

---

## 2. Princípios de Design para o Público-Alvo

1. **Zero conhecimento técnico assumido** — Nada de "VLOOKUP", "MAXIFS", "Fator", "Lookup aproximado" na interface.
2. **Uma tela, uma tarefa** — Fluxos lineares: Comprar → Cadastrar → Precificar → Registrar.
3. **Esconder a complexidade** — Fórmulas, nomes definidos, abas técnicas ficam invisíveis no uso diário.
4. **Linguagem do domínio** — "Tipo de roupa", "Tamanho", "Tecido usado", "Horas que vou gastar", "Meu lucro".
5. **Feedback imediato** — Validação ao digitar, prévia do preço em tempo real, mensagens em português claro.
6. **Segurança** — Impossível "quebrar" a planilha acidentalmente; configurações avançadas protegidas.
7. **Acessibilidade** — Contraste alto, fontes ≥14pt, áreas de clique generosas, navegação por Tab lógica.

---

## 3. Melhorias Prioritárias (MVP Usável → Ferramenta Diária)

### 3.1 Reestruturação de Abas e Navegação

| Atual | Nova Estrutura | Rationale |
|-------|----------------|-----------|
| `Config` (aba visível) | **Oculta** (VeryHidden) + botão "⚙️ Configurações" na tela inicial | Protege parâmetros críticos |
| `ReguaMargem` (aba visível) | **Oculta** (VeryHidden) + gerenciada via botão "📊 Regras de Lucro" | Evita alterações acidentais |
| `Insumos`, `Tipos`, `Tamanhos`, `Padronizacao`, `Compras` | **Aba única "📦 Cadastros"** com subtabs (via hyperlinks internos ou abas agrupadas visualmente) | Reduz 5 abas → 1 ponto de entrada |
| `Precificacao` | **Renomear para "💰 Precificar"** — tela principal, abre por default | Foco na tarefa principal |
| `Precos` | **Renomear para "📋 Histórico"** + botão "Salvar este preço" na tela de precificação | Fluxo natural: calcula → salva |

**Nova ordem de abas (visíveis):**
1. `🏠 Início` (dashboard/resumo + botões de ação)
2. `💰 Precificar` (tela principal de trabalho)
3. `📦 Cadastros` (sub-abagrupada: Insumos | Tipos | Tamanhos | Padrões | Compras)
4. `📋 Histórico` (registros salvos)
5. `⚙️ Configurações` (protegida, senha opcional)

### 3.2 Tela Inicial (`🏠 Início`) — Dashboard Simples

```
┌─────────────────────────────────────────────────────────────┐
│  PRECIFICADOR DA DANIELLE                          [⚙️] [?] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   👋 Olá, Danielle! Vamos precificar sua peça hoje?        │
│                                                             │
│   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│   │ 💰 PRECIFICAR│  │ 📦 CADASTRAR │  │ 📋 HISTÓRICO │       │
│   │   Nova peça  │  │  Compras/    │  │  Ver preços  │       │
│   │              │  │  Insumos     │  │  anteriores  │       │
│   │  [IR AGORA]  │  │              │  │              │       │
│   │              │  │  [IR AGORA]  │  │  [IR AGORA]  │       │
│   └─────────────┘  └─────────────┘  └─────────────┘       │
│                                                             │
│   ┌─ Resumo rápido ─────────────────────────────────────┐  │
│   │  Insumos cadastrados: 10    │  Última compra: 02/09 │  │
│   │  Tipos de roupa: 3          │  Peças precificadas: 1 │  │
│   └─────────────────────────────────────────────────────┘  │
│                                                             │
│   💡 Dica: Comece cadastrando suas compras de tecidos      │
│      e linhas na aba "Cadastros" → "Compras".              │
└─────────────────────────────────────────────────────────────┘
```

### 3.3 Tela de Precificação (`💰 Precificar`) — Redesenho Completo

**Layout em 3 etapas visuais (wizard linear):**

```
ETAPA 1 — O QUE VOU FAZER
┌────────────────────────────────────────────────────────────┐
│  Tipo de roupa:  [Ração ▼]   Tamanho: [M ▼]   Qtd: [ 1 ]  │
│                                                             │
│  📌 Ração = simples, brancas  |  Festa = detalhadas        │
│  📌 Santo = refinadas, p/ médium                          │
│                                                             │
│                    [PRÓXIMO: MATERIAIS →]                  │
└────────────────────────────────────────────────────────────┘

ETAPA 2 — MATERIAIS QUE VOU USAR
┌────────────────────────────────────────────────────────────┐
│  Tecido principal:  [Tecido Voal 100% algodão ▼]  Qtd: [2] m│
│  Forro:             [Nenhum ▼]                       Qtd: [ ]│
│  Linha:             [Linha de Costura ▼]              Qtd: [1] un│
│  Elástico:          [Elástico 2cm ▼]                  Qtd: [0.5] m│
│  Aviamentos:        [Botões ▼]                        Qtd: [6] un│
│  + [Adicionar outro material]                              │
│                                                             │
│  💰 Custo dos materiais (automático): R$ 24,00             │
│                                                             │
│  [← VOLTAR]                          [PRÓXIMO: TRABALHO →] │
└────────────────────────────────────────────────────────────┘

ETAPA 3 — MEU TRABALHO E LUCRO
┌────────────────────────────────────────────────────────────┐
│  ⏱️ Tempo estimado: [5,0] horas  (sugerido: 5h p/ Festa M)│
│  💲 Minha hora: R$ 15,00  (configure em ⚙️ Configurações)  │
│                                                             │
│  📊 Dificuldade da peça: [Médio ▼]  →  Lucro sugerido: 40% │
│     Fácil (30%)  |  Médio (40%)  |  Alto (50%)             │
│                                                             │
│  🎯 Margem extra (opcional): [10%]  (para imprevistos)     │
│                                                             │
│  ┌─ PRÉVIA DO PREÇO ────────────────────────────────────┐  │
│  │  Custo materiais:      R$  24,00                      │  │
│  │  Minha mão de obra:    R$  75,00  (5h × R$ 15)        │  │
│  │  Subtotal:             R$  99,00                      │  │
│  │  × Dificuldade (1,4):  R$ 138,60                      │  │
│  │  + Lucro (40%):        R$ 194,04  ← PREÇO BASE        │  │
│  │  + Margem extra (10%): R$ 213,44  ← PREÇO SUGERIDO    │  │
│  │  × Quantidade (1):     R$ 213,44  ← TOTAL             │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  [← VOLTAR]          [SALVAR NO HISTÓRICO]  [NOVA PEÇA]    │
└────────────────────────────────────────────────────────────┘
```

**Mudanças-chave vs. atual:**
- Remove tabela de 10 linhas → entrada guiada por categoria de material
- Esconde "Fator Dificuldade" numérico → mostra "Fácil/Médio/Alto" com % de lucro
- Prévia do preço **sempre visível** e atualiza em tempo real
- Botão "Salvar no histórico" faz a cópia automática para aba `Histórico`
- Valores sugeridos (horas, dificuldade) vêm da padronização mas **editáveis**

### 3.4 Tela de Cadastros (`📦 Cadastros`) — Agrupamento Visual

**Sub-abas (implementadas como seções colapsáveis ou hyperlinks internos):**

| Seção | Melhorias de UX |
|-------|-----------------|
| **Insumos** | Cards visuais por categoria (Tecidos, Linhas, Aviamentos, Elásticos, Outros); botão "+ Novo insumo" abre formulário modal (linha nova com dropdowns pré-preenchidos) |
| **Tipos de Roupa** | 3 cards fixos (Ração, Festa, Santo) com ícones; editar descrição inline |
| **Tamanhos** | Tabela simples PP→GG com faixa etária; ordenação por "Ordem" |
| **Padrões (Horas/Dificuldade)** | Matriz visual Tipo × Tamanho com horas e nível (Fácil/Médio/Alto); clicar para editar |
| **Compras** | **Formulário simplificado**: Data (hoje por default) | Insumo (dropdown) | Qtd | Unidade (auto) | Valor Total | Fornecedor | [Salvar] → calcula Valor Unitário automaticamente e adiciona à lista abaixo |

### 3.5 Histórico (`📋 Histórico`) — Utilizável

- Tabela limpa: Data | Tipo | Tamanho | Qtd | Preço Base | Preço Sugerido | Total | Ações
- Botão "📋 Copiar para nova precificação" → pré-preenche tela de precificação
- Filtro por período, tipo, tamanho
- Exportar para PDF/imprimir (receita para cliente)

### 3.6 Configurações (`⚙️ Configurações`) — Protegida

- Acesso via botão na tela inicial (não aba visível)
- Opção de senha simples (proteger estrutura da planilha)
- Campos: Minha hora (R$), Regra de valor do insumo (Maior/Último), Preço mínimo por peça
- Regras de lucro: tabela editável Fácil/Médio/Alto com % e limite de fator
- Botão "Restaurar padrões originais"

---

## 4. Melhorias Técnicas para Suportar a UX

### 4.1 Proteção de Estrutura (Sem VBA)
- Abas técnicas (`Config`, `ReguaMargem`, `Padronizacao` internas) → `VeryHidden`
- Planilha protegida (`Review → Protect Workbook`) com senha opcional
- Células de input desbloqueadas; fórmulas e cabeçalhos travados
- `DataValidation` com `InputMessage` orientativo em **todas** células de entrada

### 4.2 Nomes Definidos Amigáveis (para fórmulas legíveis)
```
VH_BASE           →  MinhaHora
REGRA_VALOR_INSUMO → RegraValorInsumo
TIPO              → TipoEscolhido
TAMANHO           → TamanhoEscolhido
CUSTO_INSUMOS     → CustoMateriais
HORAS_ESTIMADAS   → HorasEstimadas
FATOR             → FatorDificuldade
MARGEM_LUCRO      → PorcentagemLucro
PRECO_BASE        → PrecoBase
PRECO_SUGERIDO    → PrecoSugerido
TOTAL             → TotalPecas
```

### 4.3 Formatação Condicional Inteligente
- **Input vazio obrigatório** → fundo rosa claro + borda vermelha
- **Valor calculado** → fundo cinza claro, fonte azul, negrito
- **Preço Base/Sugerido** → destaque verde (resultado final)
- **Alerta se Preço Sugerido < Preço Mínimo** → fundo amarelo + ícone ⚠️

### 4.4 Conversão de Unidades (Auxiliar)
- Tabela de conversão oculta: `1 m = 100 cm`, `1 rolo = X m` (por insumo)
- Na tela de precificação: se insumo é "m" mas digita "cm", converte automaticamente
- Mostra unidade esperada ao lado do campo Qtd: `Qtd: [ 2 ]  m`

### 4.5 Validações e Mensagens Orientativas
```excel
Exemplo para célula Tipo (B5 na aba Precificacao):
DataValidation:
  - Tipo: Lista (Tipos!$B$2:$B$100)
  - InputMessage: "Escolha o tipo de roupa: Ração (simples), Festa (detalhada) ou Santo (refinada)"
  - ErrorMessage: "Selecione um tipo válido da lista"
```

---

## 5. Roadmap de Implementação

### Fase 1 — Fundação (Semana 1-2)
- [ ] Reordenar/renomear abas conforme seção 3.1
- [ ] Ocultar abas técnicas (`VeryHidden`)
- [ ] Criar aba `Início` com dashboard e botões de navegação (hyperlinks internos)
- [ ] Renomear `Precificacao` → `Precificar`, `Precos` → `Histórico`
- [ ] Proteger workbook + desbloquear apenas células de input
- [ ] Atualizar `NAMED_RANGES` para nomes amigáveis (seção 4.2)

### Fase 2 — Tela de Precificação (Semana 2-3)
- [ ] Redesenhar layout em 3 etapas (seção 3.3) usando áreas mescladas + formatação condicional
- [ ] Substituir tabela de 10 linhas por entrada guiada por categoria
- [ ] Implementar prévia de preço em tempo real (fórmulas em área visível)
- [ ] Adicionar botão "Salvar no Histórico" com macro simples (ou instrução clara de copiar/colar especial)
- [ ] Dropdowns com `InputMessage` explicativo

### Fase 3 — Cadastros Unificados (Semana 3-4)
- [ ] Criar aba `Cadastros` com 5 seções visualmente separadas (bordas, cores de fundo)
- [ ] Formulário de Compras simplificado (linha de entrada + botão "Adicionar" via fórmula `HYPERLINK` ou instrução)
- [ ] Matriz visual de Padrões (Tipo × Tamanho) com edição inline
- [ ] Cards de Insumos por categoria

### Fase 4 — Histórico e Configurações (Semana 4)
- [ ] Tabela de Histórico limpa com filtros (AutoFilter nativo do Excel)
- [ ] Botão "Copiar para nova precificação" (fórmulas `HYPERLINK` + instrução)
- [ ] Aba `Configurações` protegida com campos editáveis
- [ ] Opção de senha para proteger estrutura

### Fase 5 — Polimento e Testes (Semana 5)
- [ ] Formatação condicional completa (seção 4.3)
- [ ] Conversão de unidades auxiliar (seção 4.4)
- [ ] Testes com usuária real (Danielle) — observação de uso
- [ ] Ajustes baseados em feedback
- [ ] Documentação de uso embutida (aba `📖 Ajuda` ou comentários em células-chave)

---

## 6. Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Excel não recalcula fórmulas ao abrir (modo protegido) | Alta | Médio | Instrução clara: "Habilite edição" + botão "Calcular agora" (F9) |
| Usuária apaga fórmulas acidentalmente | Média | Alto | Proteção de planilha + células de input desbloqueadas apenas |
| `officecli` não suporta `VeryHidden` / proteção avançada | Média | Médio | Fallback: openpyxl no builder Python para ajustes finos pós-build |
| Complexidade de 3 etapas na tela de precificação | Baixa | Médio | Teste cedo com Danielle; simplificar se necessário |
| Histórico não sendo preenchido (cópia manual) | Alta | Médio | Botão "Salvar" que usa `HYPERLINK("#Histórico!A"&LINHAS(Histórico!A:A)+1; "Salvar")` + instrução de colar valores |

---

## 7. Métricas de Sucesso (Pós-Entrega)

1. **Tempo para precificar uma peça** < 3 min (hoje ~10 min)
2. **Taxa de erro em cadastro de compras** < 5% (hoje ~30% por confusão de colunas)
3. **Uso do Histórico** > 80% das precificações salvas (hoje ~0%)
4. **Autonomia** — Danielle consegue usar sem ajuda após 1 sessão guiada
5. **Confiança** — Ela entende *por que* o preço saiu aquele valor (pré-visualização clara)

---

## 8. Decisões Técnicas Pendentes (Para Alinhar)

1. **Macro/VBA para "Salvar no Histórico"** — O MVP evita VBA. Opções:
   - A) Manter cópia manual + instrução visual clara (zero risco, baixa adesão)
   - B) `HYPERLINK` que navega para próxima linha vazia do Histórico + "Cole aqui (Ctrl+Shift+V)" (sem VBA, média adesão)
   - C) Macro simples `Sub SalvarPreco()` assinada/digitally signed (alta adesão, requer habilitar macros)
   - **Recomendação:** Começar com B; evoluir para C se adesão for baixa.

2. **Navegação por "sub-abas" na aba Cadastros** — Excel não tem sub-abas nativas. Opções:
   - A) Hyperlinks internos para áreas nomeadas na mesma aba (simples, nativo)
   - B) Abas separadas mas agrupadas visualmente (cores de aba iguais) + aba `Cadastros` como índice
   - **Recomendação:** B — mais familiar para usuários de Excel.

3. **Proteção com senha** — Danielle pode esquecer.
   - **Recomendação:** Proteger estrutura sem senha (apenas `Protect Workbook` sem password) + orientação "não apague abas ocultas". Senha só se ela pedir.

---

## 9. Próximos Passos Imediatos

1. **Alinhar este plano com você** — confirmar prioridades, escopo da Fase 1
2. **Criar branch `feat/ux-overhaul`** e iniciar Fase 1
3. **Atualizar `seed.py` e `builder.py`** para gerar nova estrutura
4. **Testar build primário (officecli) + fallback (openpyxl)** com novas abas
5. **Validar com Danielle** (sessão de 30 min) após Fase 2

---

*Documento vivo — atualizar conforme decisões e aprendizados.*