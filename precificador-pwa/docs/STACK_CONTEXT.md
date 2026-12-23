# Contexto de Stack e Documentação (Precificador PWA)

> Fonte consultada via Context7 (`context7` MCP) antes de corrigir os erros de validação.
> Use este arquivo como referência rápida antes de alterar APIs das bibliotecas.

## Versões em uso (`package.json`)

| Biblioteca | Versão | Papel |
|---|---|---|
| `preact` | `^10.19.0` | UI (componentes, hooks, `preact/compat`) |
| `@preact/signals` | `^1.2.0` | Estado reativo global e local |
| `preact-router` | `^4.1.0` | Roteamento (atualmente o app usa router por hash próprio em `src/router.jsx`) |
| `vite` | `^5.0.0` | Dev server e build |
| `vite-plugin-pwa` | `^0.17.0` | Manifest + Service Worker (Workbox `generateSW`) |
| `vitest` | `^1.0.0` | Testes unitários |
| `@playwright/test` | `^1.40.0` | Testes E2E (CLI) |

## Preact + `@preact/signals` (docs: `/preactjs/signals`, `/preactjs/preact`)

- **Dentro de componentes**: usar hooks `useSignal`, `useComputed`, `useSignalEffect` de `@preact/signals`.
- **Fora de componentes (módulo)**: usar `signal()`, `computed()`, `effect()` de `@preact/signals`.
- **Nunca** chamar `useSignal`/`useComputed` no nível de módulo (hooks dependem da instância do componente).
- Sinais são acessados via `.value`; componentes que leem `.value` no render são reexecutados automaticamente.
- `computed()` / `useComputed()` devem ser **puros**: não escrever em outro signal dentro do callback.
- O pacote `@preact/signals` **não expõe** o subpath `@preact/signals/core` (import quebraria o Vite).
- Regras de Hooks do Preact valem igual ao React: **nenhum hook após `return` condicional**. Efeitos devem vir sempre antes de qualquer early return.
- Em JSX, `children` passado via `{...props}` para um `<input>` é inválido: componentes de formulário devem tratar `children` explicitamente (ex.: `Field` com stepper/select dentro).

## preact-router (docs: `/preactjs/preact-router`)

```jsx
import { Router, Route } from 'preact-router';

<Router>
  <Route path="/" component={Home} />
  <Route path="/users" component={Users} users={users} />
  <Route default component={Home} />
</Router>
```

- `Route` repassa props extras ao componente; query params e `:params` viram props.
- `<Route default />` é fallback de menor prioridade (rank 0).
- O app atual usa hash routing manual (`hashchange` + `window.location.hash`) para funcionar em GitHub Pages/offline; manter consistência ao navegar (`href="#/rota"` ou `location.hash = '#/rota'`).

## Vite + vite-plugin-pwa (docs: `/vitejs/vite`, `/vite-pwa/vite-plugin-pwa`)

- Config atual: `VitePWA({ registerType: 'autoUpdate', workbox: { ... }, devOptions: { enabled: false } })`.
- `devOptions.enabled: true` ativa o Service Worker em desenvolvimento (não registra a PWA em si).
- `registerType: 'autoUpdate'` + `skipWaiting`/`clientsClaim` exige `vite-plugin-pwa >= 0.12.2` (estamos em `0.17.5` instalado).
- Manifest e SW são gerados no `vite build` (`dist/`); em dev o registro vem de `src/main.jsx` (`virtual:pwa-register`).
- Servidor de dev Playwright: `npx vite --port 3000`; build validado com `npm run build`.

## Vitest (docs: `/vitest-dev/vitest`)

- Configuração em `vitest.config.js` (environment `jsdom`, aliases iguais ao Vite, setup `tests/setup.js`).
- Execução não interativa: `npm test -- --run` (100 testes em `tests/unit/`).
- `@testing-library/preact` e `jsdom` para testes de componentes; lógica pura testada em `src/lib/*`.

## Playwright (docs: `/microsoft/playwright`)

- CLI é o runner oficial do projeto (`npm run test:e2e` / `npx playwright test`); config em `playwright.config.js`.
- `webServer` sobe o Vite na porta 3000; `reuseExistingServer` fora de CI.
- Fixture `tests/e2e/obscura.fixture.js`: usa Chromium normal quando não há endpoint CDP; contexto/página isolados por teste.
- **Selects/inputs nativos**: Playwright considera visível apenas o que tem caixa renderizada; wrappers inválidos (`<select>` dentro de `<input>`) fazem o controle existir no DOM mas ficar "hidden". Preferir seletores por `name`/label e comportamento real do app em vez de `force: true`.
- Para preencher seletores nativos com segurança: `page.selectOption(...)` (dispara `change` e testa de verdade o handler do app).
- Testes E2E devem rodar com `workers: 1` aqui por causa do IndexedDB compartilhado entre testes.

## Checklist antes de rodar validações

1. `npm test -- --run` (unitários, 100/100).
2. `npm run build` (Vite + PWA + Workbox).
3. `npx playwright test tests/e2e/fluxo.spec.js --project=chromium` (12 fluxos).
4. `npm run sloplint` (ver `CORRECTION_PLAN.md` sobre o caminho do script).
5. Sem `console.error` de debug do app no console do browser.
