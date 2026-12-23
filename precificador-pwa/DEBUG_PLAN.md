# Plano de Debug — Precificador da Danielle PWA (status final)

> Este arquivo foi consolidado em `CORRECTION_PLAN.md` (plano de correção + validação).
> Contexto de APIs/documentação da stack: `docs/STACK_CONTEXT.md`.

## Status atual

- **Unit tests (`npm test -- --run`)**: 100/100 ✅
- **E2E (`npx playwright test tests/e2e/fluxo.spec.js --project=chromium`)**: 12/12 ✅
- **Build (`npm run build`)**: ✅
- **Sloplint (`npm run sloplint`)**: clean ✅ (render tier sem Chrome no PATH)
- **Lint (`npm run lint`)**: exit 0 (0 errors; 90 warnings de imports não usados no ESLint) ✅

## Falhas originais (5) e causa raiz

1. **Cadastros — "Novo" não abria formulário** (`should add a new insumo`, `should register a compra`)
   - Causa: `handleNew` não limpava o form; campos chamavam `actions.updateCadastroField` (inexistente no store); inputs sem `name`; `handleSubmit` tratava `'new'` como id de update; sheet fechava após salvar escondendo a lista.
   - Correção: `CadastrosScreen.jsx` + `useCadastros.js` + `Field.jsx` (ver `CORRECTION_PLAN.md`, Grupo A).
2. **Histórico — filtro "Por Tipo"** (`should filter by tipo after saving`)
   - Causa: `<Field><SelectField/></Field>` fazia o `Field` espalhar `children` no `<input>`, deixando o `<select>` dentro de um input (DOM inválido → controle "hidden" para o Playwright).
   - Correção: `Field.jsx` trata `children` como wrapper; wrappers redundantes removidos de `HistoricoScreen.jsx`.
3. **Configurações — selects ocultos** (`should change theme`, `should change color mode`)
   - Causa: mesmo bug de `Field`/`SelectField` aninhados.
   - Correção: wrappers removidos em `ConfigScreen.jsx`; selects agora visíveis e testados com `selectOption` real + `data-color-mode` no `<html>`.

## Arquivos de debug temporários

Todos os `tests/e2e/debug-*.spec.js`, `tests/e2e/debug.spec.js`, `vite.config.js.timestamp-*.mjs`, `test-results/` e `playwright-report/` foram removidos.

## Comandos de validação

```bash
cd precificador-pwa
npm test -- --run
npm run build
npx playwright test tests/e2e/fluxo.spec.js --project=chromium
npm run sloplint
npm run lint
```
