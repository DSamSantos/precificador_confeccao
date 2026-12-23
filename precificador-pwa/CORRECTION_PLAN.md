# Plano de Correção Pontual — Validação PWA (Furrow)

Ciclo: revisão completa → erros encontrados → planos agrupados → ajustes aplicados → validação → repetir.

## Baseline da revisão (antes dos ajustes)

- `npm test -- --run`: **100/100 ✅**
- `npm run build`: **✅** (Vite 5 + PWA v0.17.5, 38 entries precache)
- `npx playwright test tests/e2e/fluxo.spec.js --project=chromium`: **10/12 — ❌ 2 falhas**
  - `Cadastros › should add a new insumo` — timeout esperando `input[name="nome"]`
  - `Cadastros › should register a compra` — timeout esperando `input[name="data"]`
- `npm run sloplint`: **❌ script aponta para caminho inexistente**
- `npm run lint`: **❌ ESLint sem arquivo de configuração** (`npx eslint` não encontra config)
- `npm run build` ✅ (sem erros de compilação)

## Erros encontrados (agrupados)

### Grupo A — Formulários de Cadastros (bloqueia 2 E2E) 🔴

| ID | Arquivo | Problema |
|---|---|---|
| A1 | `src/components/common/Field.jsx` | `Field`/`SelectField` não repassam `name`; `...props` espalha `children`/`helperText` no `<input>`; não suporta `as="textarea"`; ids aleatórios a cada render (`Math.random`) |
| A2 | `src/components/screens/CadastrosScreen.jsx` | Campos chamam `actions.updateCadastroField` (não existe em `useStore`); `handleEdit` é stub vazio; `handleSubmit(currentSection.id, 'new')` envia `'new'` como id; campos sem `name`/defaults; "Cancelar" chama `handleNew` (não fecha/cancela); trocar de seção mantém `editingId` antigo |
| A3 | `src/hooks/useCadastros.js` | `handleSubmit` trata `'new'` como id de update (`if (editingId)`); converte `''` em `false` para qualquer campo; logs de debug |

### Grupo B — Selects ocultos e erros de UI/JS 🟠

| ID | Arquivo | Problema |
|---|---|---|
| B1 | `src/components/screens/ConfigScreen.jsx` | `<Field><SelectField/></Field>` e `<Field><Field/></Field>`: como `Field` espalha `children` no `<input>`, o `<select>` fica dentro de um `<input>` (DOM inválido → Playwright reporta hidden); comentários `// ...` literais dentro do JSX aparecem como texto na tela |
| B2 | `src/components/screens/HistoricoScreen.jsx` | `<Field><SelectField/></Field>` (mesmo problema do filtro "Por Tipo"); botão excluir chama `actions.deletePricing` (não existe; correto é `actions.delete('precificacoes', id)`) |
| B3 | `src/components/common/Sheet.jsx` | `useEffect` de Escape declarado **após** `if (!isOpen) return null` (viola regras de hooks); closure de `handleClose` sem deps |
| B4 | `src/components/screens/PricingWizard.jsx` | `console.log` de debug nos handlers de tipo/tamanho |
| B5 | `src/App.jsx`, `src/router.jsx` | `console.error` de debug a cada render/rota (polui console e testes que exigem zero erros) |

### Grupo C — Ferramentas e limpeza 🟡

| ID | Arquivo | Problema |
|---|---|---|
| C1 | `package.json` (`sloplint`) | Caminho `../.config/opencode/skills/hallmark/scripts/sloplint.mjs` não existe; skill está em `%USERPROFILE%/.config/opencode/skills/hallmark/scripts/sloplint.mjs` |
| C2 | projeto | Sem `.eslintrc*`/`eslint.config.*` → `npm run lint` falha antes de lintar |
| C3 | `tests/e2e/debug-*.spec.js`, `vite.config.js.timestamp-*.mjs`, `test-results/`, `playwright-report/` | Artefatos/specs temporários de debug versionáveis; remover antes de fechar |

## Ajustes aplicados (em ordem)

1. **Field/SelectField** (`A1`/`B1`/`B2`): suporte a `children` (wrapper), `name`, `as="textarea"`, `helperText`, ids estáveis com `useId`, sem vazar `children`/`helperText` para o input.
2. **CadastrosScreen + useCadastros** (`A2`/`A3`): usar `updateCadastroField`/`setFormData` do hook; passar `name`; defaults por seção; `handleEdit` popula o form; `'new'` cria (não atualiza); cancelar fecha; limpar `editingId` ao trocar seção/fechar; remover logs; converter somente checkbox.
3. **Sheet** (`B3`): efeitos antes do early return, `handleClose` estável, listener de Escape com cleanup.
4. **ConfigScreen/HistoricoScreen** (`B1`/`B2`): remover wrappers `<Field>` desnecessários; corrigir delete; remover `//` literais no JSX.
5. **Logs** (`B4`/`B5`): remover `console.log`/`console.error` de debug do app (manter apenas erros reais de store/seed).
6. **Tooling** (`C1`/`C2`/`C3`): corrigir caminho do `sloplint`; adicionar config mínima de ESLint; remover specs/artefatos temporários.

## Ajustes adicionais encontrados na 2ª rodada

- **Sheet/Cadastros**: após salvar, o sheet fechava e a lista atualizada não ficava visível (2 E2E falhavam na asserção do item criado). `useCadastros.handleSubmit` agora mantém o sheet aberto e limpa o formulário; `CadastrosScreen` volta para a lista (`setEditingId(null)`); `Sheet` ganhou botão "Fechar".
- **Testes E2E reforçados**: removidos os bypasses com `page.evaluate`/`btn.click()`; Cadastros usa clique real em "Novo", filtro do Histórico usa `selectOption('select[name="filtroTipo"]')` com asserção de filtragem real, e Config usa `select[name="temaVisual"]`/`select[name="modoCor"]` com verificação de `data-color-mode` no `<html>`.
- **CSS inválido**: `styles/main.css` usava `@extend` (sintaxe SCSS inexistente em CSS puro) para classes legadas não referenciadas no `src/`; bloco removido.

## Validação (após ajustes) — 2ª rodada ✅

- [x] `npm test -- --run` → **100/100**
- [x] `npm run build` → **ok** (Vite 5 + PWA v0.17.5, 38 entries precache)
- [x] `npx playwright test tests/e2e/fluxo.spec.js --project=chromium` → **12/12**
- [x] `npm run sloplint` → **clean: 0 FAIL, 0 REFLEX, 0 WARN** (render tier não roda sem Chrome/Chromium no PATH; `CHROME_PATH` não definido)
- [x] `npm run lint` → **exit 0** (ESLint: 0 errors, 90 warnings de imports/vars não usados; Stylelint: 0 errors)
- [x] Sem `console.error` de debug do app no browser durante E2E
- [ ] `mobile-chrome` não executado nesta rodada (rodar `--project=mobile-chrome` quando desejado)

## Follow-ups (não bloqueiam a validação atual)

- `Toast`/`ToastContainer` não exibem toasts de fato (store global não conectada).
- `HistoricoScreen`: ações de editar/duplicar são stubs.
- `ConfigScreen`: duas selects ligadas ao mesmo `colorMode` (Tema Visual / Modo de Cor); `addRule`/`saveRules` podem salvar array antigo por causa do estado assíncrono.
- `PricingWizard`: etapa 2 não permite editar materiais inline (testes só adicionam).
- Migrar router hash manual para `preact-router` (ou remover dependência não usada).
