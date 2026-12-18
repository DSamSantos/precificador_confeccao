# Plano de Melhoria — Precificador

**Objetivo:** Transformar o MVP (planilha técnica) em uma ferramenta de uso diário intuitiva para Danielle Corrêa, costureira autônoma sem afinidade tecnológica/matemática avançada.

> **Status (dez/2026):** o plano foi executado no **PWA** (`precificador-pwa/`), produto ativo do projeto. A trilha Excel (`src/`, `tests/`, `Precificador*.xlsx`) foi **congelada como legado** — as menções a abas, macros e `officecli` nas seções 3–6 deste documento são históricas e não devem ser executadas. Estado atual: PWA mobile-first offline (HTML/CSS/JS vanilla + IndexedDB + Service Worker), com Início, wizard de precificação em 3 etapas, Cadastros (Compras, Insumos, Tipos, Tamanhos, Padrões), Histórico com filtros reais/CSV e Configurações.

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

## 5. Roadmap de Implementação — executado no PWA

> Checklist abaixo reflete a entrega no PWA (`precificador-pwa/`), não mais em abas Excel.

### Fase 1 — Fundação
- [x] Navegação única com Início (dashboard + ações), Precificar, Cadastrar, Histórico e Configurações
- [x] Wizard de precificação em 3 etapas (Tipo/Tamanho/Qtd → Materiais → Trabalho e Lucro)
- [x] Parâmetros críticos centralizados em Configurações (hora, regra de valor, piso, régua de lucro, tema)
- [x] Dados locais offline (IndexedDB) + PWA instalável (manifest, ícones, Service Worker)

### Fase 2 — Tela de Precificação
- [x] Seleção por cards acessíveis (Tipo, Tamanho, Dificuldade) e stepper de quantidade
- [x] Entrada de materiais guiada (insumo, quantidade, valor unitário aplicado automático, subtotal)
- [x] Prévia do preço em tempo real (custo, mão de obra, subtotal, fator, margem, preço base, sugerido e total)
- [x] "Salvar no histórico" automático + "Nova peça"
- [x] Regras puras em `scripts/pricing.js` cobertas por testes (`node --test`)

### Fase 3 — Cadastros
- [x] Tela Cadastros com 5 seções em sheets: Compras, Insumos, Tipos de Roupa, Tamanhos e Padrões
- [x] Compras: formulário simplificado (data default hoje, insumo, qtd, valor total, fornecedor) com valor unitário automático e lista com editar/excluir
- [x] Insumos: criar, editar, desativar/reativar (sem estoque — apenas valor investido)
- [x] Tipos: cards editáveis; renomear mantém a padronização coerente
- [x] Tamanhos: faixa etária, ordem de exibição e status
- [x] Padrões: matriz Tipo × Tamanho editável (horas e fator de dificuldade)
- [x] Regras puras em `scripts/domain.js` cobertas por testes

### Fase 4 — Histórico e Configurações
- [x] Histórico com filtros reais (Todos, Este Mês, Por Tipo, Faixa de Preço)
- [x] Ações: editar (reabre no wizard), duplicar e excluir
- [x] Exportação CSV com escaping (RFC 4180) e proteção contra fórmulas
- [x] Configurações: minha hora, regra de valor do insumo (maior/último), piso por peça, régua de lucro, tema (Axé original / Raízes Vivas) e restaurar padrões

### Fase 5 — Polimento e Testes
- [x] Design system (`card`, `btn`, `input-field`, `number-stepper`, `sheet`, `toast`, `data-table`), dark mode e contraste AA
- [x] Acessibilidade: foco visível, aria em cards de rádio, `prefers-reduced-motion`, alvos ≥44px
- [x] Testes unitários (`npm test`) e roteiro E2E automatizado (`npm run test:e2e`)
- [ ] Teste de uso com Danielle e ajustes de feedback
- [ ] Conversão de unidades auxiliar (ex.: cm ↔ m) — evolução futura
- [ ] Exportação em PDF/impressão de orçamento — evolução futura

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

## 8. Decisões Técnicas Tomadas

1. **Salvar no Histórico:** resolvido no PWA — botão "Salvar" grava direto no IndexedDB (sem cópia manual).
2. **Cadastros:** resolvido no PWA — uma tela `Cadastros` com 5 seções abertas em bottom sheets.
3. **Proteção/estrutura:** resolvido pela arquitetura do PWA — sem planilha para quebrar; configurações ficam em tela própria.
4. **Trilha Excel:** congelada como legado (decisão de escopo; não recebe novas builds nem testes).

---

## 9. Próximos Passos

1. Validar o PWA em uso real com Danielle (sessão guiada) e coletar feedback
2. Evoluções candidatas: conversão de unidades, exportação PDF/impressão, backup/importação dos dados locais
3. Manter testes (`npm test`) e E2E (`npm run test:e2e`) verdes a cada entrega

---

*Documento vivo — atualizar conforme decisões e aprendizados.*