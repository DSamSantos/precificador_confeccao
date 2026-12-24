# Plano de Fechamento — Branch `feat/furrow-preact`

> **Status:** plano aprovado para execução futura; **nenhum código foi alterado** na revisão que o originou.
> **Branch revisada:** `feat/furrow-preact` @ `e31c9b3` (sincronizada com `origin/feat/furrow-preact`, working tree limpo).
>
> **Referências:** `SPEC.md`, `docs/Contexto geral.md`, `docs/Regras de precificação.md`,
> `precificador-pwa/docs/STACK_CONTEXT.md`, `precificador-pwa/CORRECTION_PLAN.md`,
> `precificador-pwa/DEBUG_PLAN.md`, `plans/PLANO_MELHORIA_VISUAL_FURROW.md`.
>
> **Fluxo:** `spec-driven-development` (Specify → aprovação → Plan/Tasks → Implement), com revisão
> de acessibilidade/UX (`frontend-ui-engineering`) e foco em simplicidade (`ponytail-review`).

---

## 1. Objetivo e escopo

Fechar todos os gaps de funcionamento, domínio, UX e acessibilidade da migração para
**Preact + Signals + Vite + IndexedDB** com tema Furrow, preservando a identidade visual acordada
e a formulação documentada do domínio, sem inventar stack nova e sem modelar estoque ou saída
de produtos (o controle é apenas do valor investido por insumo/peça).

**Usuário:** Danielle Corrêa — costureira autônoma de casa de axé, uso em Android, uma mão,
offline, luz variável e pressa. Critério do `SPEC.md`: completar o fluxo
(cadastrar compra → precificar 3 peças → ver histórico → exportar CSV) sem ajuda em < 10 min.

**Fonte de verdade da fórmula** (`docs/Regras de precificação.md`):

- `Valor Unit. Aplicado` = maior preço pago ou último, conforme `regra_valor_insumo`;
- `CI` = soma dos subtotais dos materiais (qtd × valor aplicado);
- `MO` = `horas × valor_hora_base`;
- `Subtotal` = `(CI + MO) × fator` (fator da padronização `Tipo × Tamanho`);
- `Margem Lucro %` = régua por **fator** (`≤ 1,0 → 30%`, `≤ 1,5 → 40%`, `> 1,5 → 50%`);
- `Preço Base` = `Subtotal × (1 + margem)`;
- `Preço Sugerido` = `MAX(PB × (1 + margem extra), valor_min_peca)`;
- `Total` = `PS × qtd`.

**Fora de escopo:** trilha Excel legada em `src/` e `tests/` na raiz (congelada), `.obsidian/`,
migração automática do IndexedDB antigo, estoque e saída de produtos.

---

## 2. Decisões de produto confirmadas

1. **Dificuldade e margem:** derivar do **fator** pela régua configurável
   (`≤ 1,0 → 30%`, `≤ 1,5 → 40%`, `> 1,5 → 50%`). Remover o seletor manual de dificuldade
   da etapa 3 do wizard; manter horas e valor/hora editáveis.
2. **Dados antigos:** **começar limpo** no `precificador-db`; sem migração do `PrecificadorDB`.
3. **Histórico:** **implementar editar e duplicar** de verdade (editar reabre o wizard com o
   registro e materiais; duplicar abre nova peça pré-preenchida); excluir mantém confirmação.

---

## 3. Evidência da revisão

- `npm test -- --run` (`vitest`) em `precificador-pwa/`: **5 arquivos, 100/100 testes passando**.
  A cobertura é quase exclusivamente de funções puras (`pricing`, `domain`, `historico`,
  `validators`); nenhum hook, componente ou tela é testado. Os defeitos abaixo não são
  detectados por essa suíte.
- Não foram executados nesta revisão: `npm run build`, `npm run lint`, `sloplint` e E2E.
  `CORRECTION_PLAN.md` registra `npm run lint` com exit 0 e ~90 warnings de imports/vars
  não usados; `fluxo.spec.js` tem 12 casos.

### 3.1 P0 — Cálculo e persistência quebram o produto

| Arquivo:linha | Problema | Correção |
|---|---|---|
| `precificador-pwa/src/hooks/usePricing.js:31` | `getPadrao(fd.tipo, fd.tamanho)` é chamado com 2 argumentos, mas a assinatura é `getPadrao(padroes, tipo, tamanho)` (`src/lib/domain.js:9`). Terceiro arg `undefined` faz `!tamanho` retornar `null` sempre: horas/fator/dificuldade do padrão nunca carregam. | Passar `padroes` e testar o hook/fluxo com valores reais de padrão. |
| `precificador-pwa/src/hooks/usePricing.js:36-44` | Preview ignora `minhaHora`, `regraLucro` e `precoMinimoPeca`; usa `fd.horas` em vez das horas do padrão e `fator` cai sempre em `1.0`. | Montar parâmetros do cálculo a partir do padrão + configs + overrides da etapa 3. |
| `precificador-pwa/src/lib/pricing.js:43,82-89` | Margem hardcoded por `dificuldade`; não usa a régua configurável nem o fator. | Criar `getMargemLucroPorFator(fator, regraLucro)` (primeira regra com `fatorMax >= fator`) e derivar o nível exibido do fator. |
| `precificador-pwa/src/hooks/usePricing.js:92-112` | `savePricing` salva sem validar tipo/tamanho/materiais, sem estado de salvamento, sem feedback e sem guardar `quantidade`/totais exibidos; grava `horas: fd.horas` em vez do efetivo. | Validar, bloquear duplo clique, usar valores efetivos do preview, emitir toast, resetar só após sucesso. |
| `precificador-pwa/src/hooks/useStore.js:57-83,187-192` + `precificador-pwa/src/App.jsx:15-23` | `dbReady` vira `true` dentro de `getDB()` antes de `hydrateStore()` terminar; `seedIfEmpty` corre em corrida com a hidratação. | Separar `dbReady` de `hydrated`; só liberar UI e rodar seed após hidratação; adicionar loading/erro. |
| `precificador-pwa/src/hooks/useStore.js:37-52` | Persistência debounced faz `clear()` + `put()` de toda a store; escritas concorrentes podem perder dados. | Persistir por operação (transação por ação) ou serializar fila de escrita; nunca reescrever a store inteira a cada input. |

### 3.2 P1 — Fluxos principais incompletos ou incorretos

| Arquivo:linha | Problema | Correção |
|---|---|---|
| `precificador-pwa/src/components/screens/ConfigScreen.jsx:69-105` | `saveRules` persiste o `config` antigo por closure após `setConfig`; `startEditRule` nunca é acionada (tabela em `204-218` não tem coluna de ações); `saveEditRule` divide `margemLucro` por 100 duas vezes (`86-91` + `213`). | Atualizar estado e persistir explicitamente o próximo valor; adicionar ações editar/excluir na régua; corrigir unidade percentual ↔ fração; validar faixas. |
| `precificador-pwa/src/components/screens/ConfigScreen.jsx:129-150` | Duas selects ligadas ao mesmo `colorMode` (`temaVisual` e `modoCor`), com rótulos diferentes e a mesma ação. | Uma única configuração de aparência (Auto/Claro/Escuro); remover configs duplicadas `tema`/`modoCor` do seed. |
| `precificador-pwa/src/lib/pricing.js:95-107` | Ordenação de compras subtrai strings de data ISO → `NaN`; regra `'ultimo'` retorna ordem de inserção, não a compra mais recente. | Normalizar data para timestamp ou comparar `YYYY-MM-DD` lexicograficamente; helper único de data. |
| `precificador-pwa/src/components/screens/CadastrosScreen.jsx:34` | `new Date().toISOString().split('T')[0]` usa UTC: à noite no Brasil abre com o dia seguinte. | Usar data local (`getFullYear/getMonth/getDate`). |
| `precificador-pwa/src/components/common/DataTable.jsx:86-90` / `precificador-pwa/src/lib/historico.js:89-93` | `dateRenderer`/`formatDate` fazem `new Date('YYYY-MM-DD')` (UTC → dia anterior em BRT). `HomeScreen.jsx:80` faz `Math.max` em strings ISO → `Invalid Date`. | Definir representação de data de compra (`YYYY-MM-DD` local) e helpers de parse/format/comparação; corrigir Home e tabelas. |
| `precificador-pwa/src/components/screens/CadastrosScreen.jsx:208-212` + `precificador-pwa/src/hooks/useCadastros.js:37-61` | Validadores puros de `domain.js` não são usados; não há confirmação nem integridade ao excluir (insumo em compra/padrão, tipo/tamanho em padrão; índice único `tipo-tamanho` pode lançar `ConstraintError` não tratado). | Integrar validadores antes de persistir, exibir erros por campo, bloquear exclusão de registro referenciado, confirmar exclusões. |
| `precificador-pwa/src/components/screens/CadastrosScreen.jsx:83` + `useCadastros.js:43-45` | Tabela de compras renderiza `row.insumoNome || v`, mas `insumoNome` não é gravado → aparece o ID do insumo. | Gravar `insumoNome` ou resolver pelo ID; recalcular `valorUnitario` também na edição. |
| `precificador-pwa/src/components/common/Toast.jsx:11-27,79-87` | Toasts são no-op (`console.log`); `ToastContainer` não é montado (`AppShell` tem div vazia `#toast-container`); nenhuma tela dá feedback. | Store global de toasts com signal; montar `ToastContainer` no `AppShell` com `aria-live`, auto-dismiss e fechar. |
| `precificador-pwa/src/hooks/usePricing.js:25-26` + `precificador-pwa/src/router.jsx:36-38` | Rascunho do wizard vive em signals locais; navegar para Cadastros (inclusive por `MaterialSheet.jsx:197-200`) desmonta e perde tudo. | Mover rascunho para signal global/sessão; “Ir para Cadastros” abre seção Insumos; voltar preserva a peça. |
| `precificador-pwa/src/components/screens/PricingWizard.jsx:266-319` | Recibo não mostra quantidade, total, margem aplicada nem piso; “Copiar Preço Sugerido” não tem feedback nem fallback. | Exibir total/quantidade/margem/piso; copiar com toast e fallback. |
| `precificador-pwa/src/components/screens/MaterialSheet.jsx:168` | “Adicionar/Salvar” fica `disabled={!isValid}`, impedindo submeter para ver erros de campos não tocados. | Manter submit habilitado; validar no submit e exibir erros; desabilitar só durante salvamento. |
| `precificador-pwa/src/components/screens/HomeScreen.jsx:96-109` | Estado vazio “Sua caixa de tecidos está vazia” aparece mesmo com insumos seedados e leva a Cadastros em vez de Precificar. | Separar “sem cadastros” de “sem peças precificadas”; ajustar copy e CTA. |
| `precificador-pwa/src/components/screens/HistoricoScreen.jsx:48-65,148-160,166-176` | CSV manual sem escapar vírgulas/aspas (`historico.js:53-84` já tem `generateCSV` RFC 4180); filtro duplicado; ações editar/duplicar são stubs; estado vazio enganoso com filtro ativo. | Reutilizar `filterPrecificacoes`/`generateCSV`/`formatDate`; implementar editar e duplicar; distinguir vazio real de filtro sem resultados. |

### 3.3 P2 — Acessibilidade, CSS e limpeza

| Arquivo:linha | Problema | Correção |
|---|---|---|
| `precificador-pwa/src/components/common/Sheet.jsx:22-57` | Só trata Escape: sem focus trap, foco inicial/restauração, scroll lock, id único de título (`sheet-title` fixo) e `aria-labelledby` correto. | Implementar ciclo de foco, foco inicial, restauração no trigger, `aria-modal`, id único e bloqueio de scroll. |
| `precificador-pwa/src/components/common/DataTable.jsx:45-49` | Linhas clicáveis sem `tabIndex`/teclado/role; ações dependem de clique na linha. | Tornar linhas acionáveis acessíveis por teclado ou usar botão/link na célula; `aria-label` contextual. |
| `precificador-pwa/src/components/common/ChoiceCard.jsx:40-53` + `PricingWizard.jsx:72,87,243` | `role="radio"` em `<button>` com `aria-pressed` redundante; grupo sem setas nem roving tabindex. | `radiogroup` acessível (setas, Home/End, `tabIndex` gerenciado) ou inputs nativos estilizados. |
| `precificador-pwa/src/components/common/NumberStepper.jsx:44-53` | Campo `readOnly`: só +/-; para horas (até 99, passo 0,5) fica impraticável. | Permitir digitação e validação; botões como incremento/decremento. |
| `precificador-pwa/src/components/screens/PricingWizard.jsx:156-167` | Remover material sem confirmação/desfazer. | Confirmação ou toast com desfazer. |
| `precificador-pwa/styles/layout.css:596-599` + `styles/components-furrow.css` | Utilitários responsivos invertidos: `.sm\:block` só vale em `max-width: 374px`, então `hidden sm:block` em `ChoiceCard.jsx:70` mantém a descrição sempre oculta; `.rounded-pill` usado na Home não existe (só `.rounded-full`); breakpoints `sm:` em 430px. | Corrigir utilitários ou usar classes semânticas; criar `.rounded-pill` ou usar `.rounded-full`; validar 360/390/768/1280. |
| `precificador-pwa/styles/global.css`, `components.css`, `tokens.css`, `tokens-raizes-vivas.css`, `manifest.json`, `sw.js`, `scripts/` | Arquivos legados não importados pelo build Vite permanecem no repo. | Confirmar ausência de referências e remover; não tocar na trilha Excel na raiz. |
| `precificador-pwa/vite.config.js:45-50,95-97` + `package.json:32,35` | `share_target` aponta para `/share` sem rota/handler; `preact-router` e `goober` não são usados em `src/` mas entram no `manualChunks`. | Remover `share_target` não implementado e deps mortas; conferir `base`/`start_url` no preview `/furrow/`. |
| `precificador-pwa/src/hooks/useTheme.js:7` | Chave `color-mode` no localStorage é compartilhada com o app estável na mesma origem do preview. | Namespacear (`precificador-furrow-color-mode`). |
| `precificador-pwa/tests/unit/*.test.js` | Testes validam a fórmula hardcoded por dificuldade e não cobrem datas em string, régua configurável, hooks, CSS nem o fluxo real de cálculo; E2E só verifica presença de textos. | Atualizar/expandir unitários e E2E com asserções de valores, persistência, filtros, CSV e console limpo. |

---

## 4. Plano de execução em fatias verificáveis

### Fase 0 — Contratos e regras puras

**Objetivo:** fechar o domínio antes de tocar na UI.
- Em `pricing.js`: adicionar `getDificuldadePorFator(fator)` e
  `getMargemLucroPorFator(fator, regraLucro)`; atualizar `calculatePreview` para receber
  `regraLucro`/`margemLucro` e `precoMinimo` sem fallback hardcoded por dificuldade.
- Criar `dates.js` (ou helpers em `lib/`) com `parseLocalDate`, `formatDateBR`, `toDateTime`
  para unificar compras (`YYYY-MM-DD` local) e histórico (timestamp).
- Atualizar `seed.js`/`padroes`: fator é a fonte da dificuldade; `dificuldade` fica derivada/legada.
- **Testes primeiro:** faixas exatas `1.0`, `1.01`, `1.5`, `1.51`; margem configurável;
  `regraValorInsumo` com datas ISO; `generateCSV` com vírgulas/aspas; datas em `America/Sao_Paulo`.
- **Aceite:** unitários verdes; nenhuma regra de margem hardcoded no fluxo.

### Fase 1 — Persistência, hidratação e seed

- Separar `dbReady`/`hydrated`; `App` só renderiza dados após hidratação, com loading e erro amigável.
- Serializar escritas e persistir por operação; remover `clear()` + `put()` global do debounce.
- `seedIfEmpty` somente após hidratação completa; manter **começar limpo** (sem migração do `PrecificadorDB`).
- Tratar erros de IndexedDB com toast e estado de erro recuperável.
- **Aceite:** primeira carga sem duplicar seed; reload preserva dados; console sem erros.

### Fase 2 — Wizard de precificação

- Corrigir `getPadrao` com `padroes` reais e aplicar padrão + configurações
  (`minhaHora`, `precoMinimoPeca`, `regraLucro`, `regraValorInsumo`).
- Etapa 3: remover seletor de dificuldade; exibir dificuldade e margem calculadas do fator;
  manter horas/valor hora editáveis pré-preenchidos.
- Persistir rascunho entre rotas; “Ir para Cadastros” abre seção Insumos; voltar preserva a peça.
- Recibo: quantidade, total, margem e piso aplicado; copiar preço com toast/fallback.
- Salvar: validação completa, guarda contra duplo envio, toast, reset só após sucesso.
- `MaterialSheet`: submit habilitado para validar; confirmar remoção de material; tratar insumo inativo.
- **Aceite:** Ração/P, Festa/M e Santo/G produzem valores da régua; mudar configs altera o
  resultado; navegar e voltar não perde a peça; salvar aparece no Histórico.

### Fase 3 — Cadastros e Configurações

- Integrar validadores de domínio e erros por campo nas 5 seções.
- Compras: data local, nome do insumo visível, recálculo de `valorUnitario` na criação e edição.
- Exclusão com confirmação e bloqueio de registros referenciados, com mensagem clara.
- Configurações: corrigir persistência da régua, adicionar editar/excluir regra, validar
  intervalos/percentuais, remover select duplicada de tema e usar só `useTheme`.
- **Aceite:** não criar duplicatas/inválidos; editar regra persiste após reload; tema único persiste.

### Fase 4 — Histórico e Home

- Reutilizar `filterPrecificacoes`, `generateCSV` e `formatDate`.
- Implementar **editar** (reabrir wizard com registro e materiais) e **duplicar** (nova peça
  pré-preenchida); excluir com confirmação; distinguir vazio real de filtro sem resultados; toasts.
- Home: corrigir “Última compra” com helper de data; revisar estado vazio e CTA.
- **Aceite:** editar/duplicar funcionam e persistem; filtros combinam; CSV com aspas/vírgulas
  corretas; Home sem `Invalid Date` nem mensagem contraditória.

### Fase 5 — Acessibilidade, CSS e limpeza

- `Sheet`: focus trap, restauração de foco, foco inicial, `aria-labelledby` único, scroll lock.
- `DataTable`: linhas acionáveis por teclado; ações com labels contextuais.
- `ChoiceCard`/radiogroups: setas + roving tabindex; remover `aria-pressed` redundante.
- `NumberStepper`: permitir digitação.
- Corrigir `.rounded-pill` e utilitários responsivos; remover CSS/arquivos legados não usados.
- Ajustar `vite.config.js`/`package.json` (share_target, deps mortas) e namespace do tema.
- **Aceite:** navegação completa por teclado, foco visível, toasts anunciados, zero overflow
  horizontal em 360/390/768/1280, lint/sloplint sem regressões.

### Fase 6 — Testes, documentação e verificação final

- Expandir unitários das regras puras alteradas; adicionar E2E com valores calculados,
  edição/duplicação, CSV, configurações persistentes e ausência de erros no console.
- Atualizar `SPEC.md`, `CORRECTION_PLAN.md`, `DEBUG_PLAN.md` (ou plano em `plans/`) com
  decisões e status; remover artefatos temporários.
- Comandos de verificação:

```bash
cd precificador-pwa
npm test -- --run
npm run lint
npm run build
npx playwright test tests/e2e/fluxo.spec.js --project=chromium
npx playwright test tests/e2e/fluxo.spec.js --project=mobile-chrome
npm run sloplint
```

- Verificar preview com `VITE_BASE=/precificador_confeccao/furrow/ npm run build`,
  manifest/SW e funcionamento offline básico.
- **Aceite global:** critérios aplicáveis do `SPEC.md`, sem regressão visual Furrow, sem
  perda de dados e com cálculo idêntico à régua documentada.

---

## 5. Ordem recomendada e risco

1. **Fase 0 → 1 → 2** primeiro: sem corrigir cálculo/hidratação, o restante mascara bugs.
2. Depois **3 → 4 → 5 → 6**.
3. Evitar novas dependências (regra do `SPEC.md`). `fake-indexeddb` só com aprovação explícita;
   não é necessário se a persistência for validada via E2E/Playwright.
4. Risco principal: alterar a unidade da margem (`%` ↔ fração) sem atualizar seed, testes e
   formulário juntos — por isso a Fase 0 centraliza as regras puras antes de qualquer tela.
