# Deploy — Versão Furrow (PWA Precificador da Danielle)

## Visão geral

- **Aplicação:** Precificador da Danielle — PWA mobile-first para precificação de peças de costura
- **Stack:** Preact + Signals + Vite + IndexedDB, offline-first
- **Branch:** `feat/furrow-preact` (commit `3902822`, já pushada para `origin`)
- **Build:** `dist/` gerado com `vite build` (PWA via `vite-plugin-pwa`)
- **Versão:** 1.0.0 (package.json)

---

## 1. Pré-requisitos

Antes de realizar o deploy, confirme:

- [ ] Código commitado e pushado na branch `feat/furrow-preact`
- [ ] `npm test -- --run` passando (137/137 testes)
- [ ] `npm run build` concluído com sucesso (pasta `dist/` gerada)
- [ ] `npm run lint` sem erros novos
- [ ] Variável de ambiente `VITE_BASE` definida (ex: `/precificador_confeccao/furrow/` para preview paralelo)

---

## 2. Build de produção

```bash
cd precificador-pwa
npm run build
```

Saída esperada:
- `dist/index.html` — ponto de entrada
- `dist/assets/*.js` / `dist/assets/*.css` — bundles otimizados
- `dist/sw.js` — Service Worker (Workbox)
- `dist/workbox-*.js` — runtime do Workbox
- `dist/manifest.webmanifest` — manifesto PWA
- `dist/registerSW.js` — registro do SW

O build usa **`generateSW`** (Workbox) com 40 entradas em precache (~753 KiB).

---

## 3. Estratégia de deploy

A PWA é estática. Não há servidor backend. O deploy consiste em publicar o conteúdo de `dist/` em um servidor de arquivos estáticos (GitHub Pages, Netlify, Vercel, S3+CloudFront, etc.).

### Opção A — GitHub Pages (recomendado para este projeto)

O projeto já tem histórico de publicação no GitHub Pages (commit `870b2ee` — "ci(pwa): publica preview Furrow paralelo no GitHub Pages").

```bash
# Build com base path para preview paralelo
VITE_BASE=/precificador_confeccao/furrow/ npm run build

# Publicar pasta dist/ no GitHub Pages
# (via GitHub Actions ou gh-pages)
```

### Opção B — Servidor estático qualquer

```bash
# Copiar conteúdo de dist/ para a raiz do servidor web
# Garantir que o servidor sirva index.html para rotas desconhecidas (SPA fallback)
# Garantir que service-worker.js seja servido no escopo raiz (/)
```

---

## 4. Configuração PWA (manifest)

Verificar `dist/manifest.webmanifest`:

| Campo | Valor |
|-------|-------|
| `name` | Precificador da Danielle |
| `short_name` | Precificador |
| `start_url` | `/` (ou `base` configurada) |
| `display` | standalone |
| `orientation` | portrait-primary |
| `theme_color` | #E37616 |
| `background_color` | #F5F0EB |
| `lang` | pt-BR |
| `share_target` | **REMOVIDO** (não implementado — veja `vite.config.js`) |

> **Nota:** O `share_target` foi removido do `vite.config.js` pois não havia rota/handler implementado. Se quiser reativar, implemente a rota `/share` no servidor.

---

## 5. Service Worker / Offline

O SW é gerado pelo Workbox (`generateSW`):

- **Precache:** 40 entradas (~753 KiB) — HTML, CSS, JS, ícones, manifest
- **Runtime caching:** Fontes Google (CacheFirst, 1 ano)
- **skipWaiting + clientsClaim:** ativação imediata do novo SW
- **cleanupOutdatedCaches:** limpeza automática de caches antigos

### Verificação pós-deploy (offline)

1. Abra a PWA no navegador com internet
2. Ative o modo offline (DevTools → Network → Offline)
3. Recarregue a página — deve carregar do cache do SW
4. Teste o fluxo básico: Home → Precificar → Histórico (dados já seedados no IndexedDB)

---

## 6. Versionamento (Semantic Versioning)

| Componente | Versão | Arquivo |
|------------|--------|---------|
| Aplicação | 1.0.0 | `package.json` |
| Build PWA | — | `vite.config.js` (vite-plugin-pwa v0.17.5) |

Para novas versões:
```bash
npm version patch|minor|major  # atualiza package.json + git tag
npm run build                   # recompila
git push && git push --tags
```

---

## 7. Rollback

Como é um deploy estático, o rollback é simples:

1. Reverter o commit na branch de produção (`git revert` ou `git checkout <commit-anterior>`)
2. Rebuildar (`npm run build`)
3. Republicar a pasta `dist/` anterior no servidor

O Service Worker com `skipWaiting` garante que usuários recebam a nova versão rapidamente; no rollback, o SW antigo será substituído pelo novo automaticamente.

---

## 8. Checklist de verificação pós-deploy

- [ ] PWA carrega em HTTPS (obrigatório para service worker)
- [ ] Ícone "Adicionar à tela inicial" aparece
- [ ] Funciona offline (modo avião / DevTools Offline)
- [ ] Manifest válido (DevTools → Application → Manifest)
- [ ] Service Worker ativo (DevTools → Application → Service Workers)
- [ ] Nenhum erro no console
- [ ] Fluxo completo: cadastrar compra → precificar 3 peças → ver histórico → exportar CSV
- [ ] Cálculos idênticos à régua documentada (`docs/Regras de precificação.md`)

---

## 9. Comandos de verificação

```bash
cd precificador-pwa

# Testes
npm test -- --run

# Build
npm run build

# Lint
npm run lint

# Build com base path para preview paralelo
VITE_BASE=/precificador_confeccao/furrow/ npm run build

# Preview local
npm run preview  # http://localhost:4173
```

---

## 10. Arquivos não deployar

Não publicar:
- `node_modules/`
- `dist/` (é o artefato de build, publicar apenas seu conteúdo)
- `.vite/`, `coverage/`, `lighthouse-report.json`
- `plans/PLANO_FECHAMENTO_FURROW_PREACT.md` (documentação interna)
- Trilha Excel legada (`src/`, `tests/` na raiz do repositório)

---

## 11. Histórico de versões

| Versão | Commit | Data | Mudanças |
|--------|--------|------|----------|
| 1.0.0 | `3902822` | 23/12/2026 | Fechamento Furrow — 6 fases concluídas (regras puras, persistência, wizard, cadastros/config, histórico/home, acessibilidade) |

---

**Responsável:** deploy automático via CI/CD (GitHub Actions) ou manual conforme este guia.

**Suporte:** DSamSantos (DSamSantos) — repositório `DSamSantos/precificador_confeccao`
