# Spec: Precificador da Danielle — v0 para validação da cliente

**Data:** 2026-12-18
**Status:** G0 aprovado; `ui-v0` implementado e validado; Anti-Slop instalada (modo `after`), auditoria
T10–T11 e G1 pendentes; publicação T13–T15 pendente de G1 + G2.
**Plano ordenado com ferramentas:** [`plans/2026-12-18.md`](./2026-12-18.md)

---

## Mapa de capacidades

| Module id | Responsabilidade | Depende de |
|---|---|---|
| `ui-v0` | Identidade (`logo.jpg`), remoção de referências culturais e frases associadas, títulos em negrito, cor clara no valor da quantidade, botão "Toque aqui para adicionar materiais" e refinamento visual mobile-first pelo `Novo Design System.md` | — |
| `anti-slop-audit` | Executar a skill Anti-Slop, coletar melhorias visuais/telas, inserir no plano e validar com o usuário | `ui-v0` |
| `release-v0` | Homologação interna, publicação no ambiente e validação de disponibilidade/uso | `ui-v0`, `anti-slop-audit`, validação das melhorias (G1), autorização de publicação (G2) |

**Ordem de construção:** `ui-v0` → `anti-slop-audit` → `release-v0`.

**Gates:** G0 aprovado; G1 validação das melhorias visuais antes de publicar; G2 autorização
explícita de publicação.

---

## Premissas (resolvidas)

1. "v0 para validação da cliente" = PWA ajustado para Danielle validar; publicação só depois da
   validação das melhorias e de autorização explícita.
2. Remoção das referências obrigatória em UI, código e `.md` (inclusive `docs/COLOR_SCHEMES.md`).
3. "Títulos de cada página" = títulos de tela, cabeçalhos de sheets, seções e cards, em peso 700.
4. "Caixa Quantidade" = stepper `#step-1-qtd` e demais `.number-stepper`; cor clara sobre fundo
   escuro/marca com contraste AA em light/dark (5,50:1).
5. "Visual de botão" em "Toque aqui para adicionar materiais" = `<button type="button">` real,
   full-width, variante secundária, ≥48px de altura, ícone + rótulo único; citação
   "Tecidos, linhas, aviamentos, elásticos" removida apenas desse bloco (mantida no card Insumos).
6. Logo: `precificador-pwa/logo.jpg` como fonte única; header e ícones PNG/favicons/manifest gerados
   dela sem novas dependências; SVG antigo removido.
7. Design system: base Mistral em `styles/tokens.css` refinada conforme `Novo Design System.md` —
   display serif (Lora como fallback de PP Editorial Old) + Inter, cartões flat com hairlines,
   elevação reservada a sheets, sunset stripe no rodapé, superfícies creme, alvos ≥44px, contraste AA,
   foco visível, safe-area e dark mode — sem regressões funcionais/offline.
8. Skill Anti-Slop v4.1.1 instalada em `C:\Users\santo\.config\opencode\skills\`; execução em modo
   `after` (auditoria → G1 → implementação).
9. Legado Excel (`src/`, `tests/`, `*.xlsx`) congelado; `receipts/receipts.jsonl` fora dos commits.

---

## 1. Objective

Entregar a v0 do PWA do Precificador da Danielle pronta para validação da cliente, com:

- nova identidade visual a partir de `logo.jpg`;
- remoção das referências culturais e frases associadas;
- títulos de página, seções e cards em negrito 700;
- valor da caixa Quantidade em cor clara (legível nos dois temas);
- "Toque aqui para adicionar materiais" com aparência de botão e sem a citação de tecidos;
- design e uso mobile-first elevados com as boas práticas do `Novo Design System.md`;
- auditoria Anti-Slop executada, com melhorias coletadas, inseridas no plano e validadas;
- após validação: homologação interna, publicação no ambiente (GitHub Pages + Actions) e validação
  de disponibilidade e uso.

**Sucesso** = todas as mudanças verificadas em light/dark/offline, testes unitários e E2E verdes, sem
erros de console, melhorias validadas por G1 e ambiente publicado acessível e utilizável.

---

## 2. Commands

```powershell
cd "C:\Users\santo\OneDrive\Área de Trabalho\Calculadora - Costura\precificador-pwa"

# Desenvolvimento (http://localhost:3000)
npm run dev

# Testes unitários (node --test tests/) — 30 testes
npm test

# E2E (requer dev server rodando; usa puppeteer-core + Edge/Chrome) — 11 verificações
npm run test:e2e

# Ícones (a partir de ./logo.jpg)
npm run build:icons

# Build (vanilla JS/CSS; hoje é no-op)
npm run build
```

Variáveis opcionais do E2E: `BASE_URL` (default `http://localhost:3000`) e `BROWSER_PATH`
(default tenta Edge/Chrome instalados).

---

## 3. Tech Stack

- HTML5 + CSS3 com tokens (`styles/tokens.css`, `components.css`, `layout.css`, `main.css`) e tema
  alternativo `data-theme="raizes-vivas"` (`tokens-raizes-vivas.css`, sem glassmorphism).
- JavaScript vanilla ES Modules, sem framework e sem etapa de build; estado reativo + IndexedDB
  (`scripts/state.js`), regras puras em `pricing.js`, `domain.js` e `historico.js`.
- PWA: `manifest.json`, Service Worker (`sw.js`, v1.5.0, cache-first offline), ícones em `icons/`.
- Testes: `node --test` (unitários) e `puppeteer-core` (E2E/visual).
- Sem novas dependências.
- Legado congelado: trilha Excel em `src/`, `tests/`, `Precificador*.xlsx` (não alterar/executar).

---

## 4. Project Structure

```
Calculadora - Costura/
├── plans/
│   ├── 2026-12-18.md                 # plano ordenado com ferramentas/status
│   └── SPEC-v0-validacao-cliente.md  # esta spec
├── docs/                             # regras de negócio e design system (fonte da verdade)
├── precificador-pwa/                 # produto ativo
│   ├── index.html                    # telas: Início, wizard 3 etapas, Cadastros, Histórico, Config
│   ├── logo.jpg                      # nova logo (fonte única)
│   ├── manifest.json                 # manifest PWA (ícones, shortcuts, screenshots)
│   ├── sw.js                         # Service Worker (v1.5.0)
│   ├── icons/                        # PNGs/favicons/apple-touch/maskable/shortcuts
│   ├── screenshots/                  # mobile-1.png (375×812) e desktop-1.png (1280×720)
│   ├── styles/                       # tokens.css, components.css, layout.css, main.css, tokens-raizes-vivas.css
│   ├── scripts/
│   │   ├── state.js                  # estado + IndexedDB + persistência
│   │   ├── pricing.js                # regras de preço puras
│   │   ├── domain.js                 # regras de cadastro puras
│   │   ├── historico.js              # filtros/CSV do histórico (puro)
│   │   ├── wizard.js                 # lógica do wizard
│   │   ├── cadastros.js              # UI dos cadastros em sheets
│   │   ├── app.js                    # bootstrap/seed/home/histórico/config/SW
│   │   ├── router.js                 # router por hash
│   │   └── components.js             # toast/sheet/loading/formatadores/escapeHtml
│   └── tests/
│       ├── pricing.test.mjs          # 8 testes
│       ├── domain.test.mjs           # 11 testes
│       ├── historico.test.mjs        # 11 testes
│       └── e2e/fluxo.mjs             # roteiro E2E (Puppeteer-core + Edge)
├── Novo Design System.md             # referência visual (Mistral AI)
├── src/, tests/, *.xlsx              # legado Excel congelado — não tocar
└── receipts/, review-receipts/       # não incluir receipts/receipts.jsonl em commits
```

---

## 5. Code Style

- Idioma pt-BR em código, comentários, docs e UI.
- JS: ES Modules, `const`/`let`, async/await, sem dependências novas; regras de negócio puras em
  `pricing.js`/`domain.js`/`historico.js` (sem DOM/IndexedDB) e testáveis com `node --test`.
- UI: design system existente (`card`, `btn`, `input-field`, `number-stepper`, `sheet`, `toast`,
  `data-table` de `styles/components.css` + tokens de `tokens.css`); **não** usar glassmorphism nem
  `btn-glass*`; preferir classes/tokens a estilos inline novos.
- Sempre escapar conteúdo dinâmico com `escapeHtml` (`scripts/components.js`).
- CSS: mobile-first, custom properties (`var(--color-...)`, `var(--space-...)`,
  `var(--radius-...)`), `[hidden] { display: none !important; }` em `layout.css`,
  `prefers-reduced-motion` respeitado, foco visível.
- Títulos (h1–h3, `.card-title`, `.sheet-header h2`) em peso 700; tokens `--text-*` com shorthand
  `font` válido (peso antes do tamanho; line-height após `/`).

---

## 6. Testing Strategy

- **Unitários (`npm test`):** 30 testes verdes (`pricing`, `domain`, `historico`).
- **E2E (`npm run test:e2e`):** 11 verificações no `tests/e2e/fluxo.mjs`:
  - estrutura PWA e identidade (logo `logo.jpg`, sem SVG antigo, assets do manifest, SW v1.5.0,
    ausência de referências proibidas/glassmorphism no código);
  - logo carregada no header com `width`/`height` 48; DOM sem referências proibidas; título 700 em
    todos os h1/h2/h3/cards e sheet; sunset stripe no rodapé; sem overflow horizontal;
  - card Insumos mantém a citação; `#btn-add-material` é `<button>` com rótulo correto, sem a
    citação, altura ≥48px, full-width e adiciona linha;
  - valor de `#step-1-qtd` claro sobre fundo escuro com contraste AA em light e dark (5,50:1),
    input ≥44px; chips de filtro ≥44px;
  - fluxo compra → precificar → salvar → histórico/filtros → home → reload → offline sem erros.
- **Visual/UI:** screenshots 375×812 e 1280×720 em light/dark via `puppeteer-core` + Edge; revisão de
  contraste, alvos ≥44px, foco e overflow; screenshots do manifest atualizados (light).
- **Anti-Slop:** executada em modo `after` (T10–T11), achados inseridos no plano e validados em G1;
  após implementação (T12), reexecutar testes/screenshots.
- **Homologação/release:** checklist `shipping-and-launch`; validar assets, manifest, SW/offline e
  fluxo principal no ambiente publicado (GitHub Pages).
- **Legado:** não rodar/alterar testes da trilha Excel.

---

## 7. Boundaries

- **Sempre:**
  - ler `docs/Contexto geral.md` antes de mudança de domínio; manter pt-BR;
  - usar as ferramentas/skills locais; validar com `npm test` e `npm run test:e2e` antes de
    commitar;
  - manter offline/IndexedDB e o design system atual; atualizar a versão do cache em `sw.js`
    quando assets mudarem;
  - commitar por módulo, sem `receipts/receipts.jsonl`.
- **Perguntar antes:**
  - validar melhorias visuais (G1) e autorizar publicação (G2);
  - adicionar dependências, alterar/remover docs históricos ou mudar escopo de design além do
    aprovado;
  - publicar, fazer push/deploy ou checar URLs externas.
- **Nunca:**
  - alterar/executar a trilha Excel legada (`src/`, `tests/`, `Precificador*.xlsx`);
  - usar glassmorphism, modelar estoque/saída de produtos ou inventar stack;
  - publicar (push/deploy) sem G2; commitar `receipts/receipts.jsonl`.

---

## 8. Especificação por módulo

### 8.1 `ui-v0` — ajustes visuais v0 (concluído)

**Critérios de aceite — atendidos:**
- Logo substituída em header, `manifest.json`, ícones/favicons/shortcuts e `sw.js`; SVG antigo
  removido.
- Zero referências culturais e frases associadas em UI/código/docs/planos.
- Títulos de tela, seções, cards e sheets em peso 700.
- `#step-1-qtd` com texto claro sobre fundo escuro e contraste AA em light/dark (5,50:1).
- `#btn-add-material` como botão real, sem a citação "Tecidos, linhas, aviamentos, elásticos".
- Refinamentos do `Novo Design System.md` aplicados (tipografia, superfícies flat/creme, sunset
  stripe, alvos ≥44px, contraste, foco, safe-area, dark mode).
- Screenshots `mobile-1.png`/`desktop-1.png` atualizados; E2E com 11 verificações; `npm test` 30/30 e
  `npm run test:e2e` verde; sem erros de console.

**Fora de escopo:** redesenhar fluxos/regras de preço, adicionar funcionalidades, trocar stack.

### 8.2 `anti-slop-audit` — auditoria Anti-Slop e melhorias (em andamento)

**Objetivo:** executar a skill Anti-Slop nas telas e transformar os achados em melhorias
priorizadas e validadas.

**Critérios de aceite:**
- Skill instalada localmente (Anti-Slop v4.1.1).
- Lista numerada e priorizada de melhorias com tela/evidência/sugestão inserida em
  `plans/2026-12-18.md`.
- Validação humana das melhorias (G1) antes de qualquer publicação.
- Melhorias aprovadas implementadas com testes/E2E/screenshots revalidados (T12).

### 8.3 `release-v0` — homologação, publicação e validação (pendente)

**Objetivo:** homologar internamente, publicar no GitHub Pages e confirmar disponibilidade/uso para
a validação da cliente.

**Critérios de aceite:**
- Checklist `shipping-and-launch` concluído (assets, manifest, SW/offline, testes, docs, versão).
- Publicação via GitHub Pages + Actions (`gh`) no repositório
  `DSamSantos/precificador_confeccao`, branch `fix/pwa-recovery`, somente após G1 e G2.
- URL publicada acessível (200/HTTPS), PWA instalável e fluxo principal validado no ambiente.
- Feedback da validação da Danielle registrado com próximos ajustes priorizados.

**Bloqueio:** G1 e G2.

---

## 9. Success Criteria

1. `cd precificador-pwa && npm test` — 30/30 verdes.
2. `cd precificador-pwa && npm run test:e2e` — verde (11 verificações).
3. Telas validadas em 375×812 e 1280×720, light/dark e offline, sem erros de console e sem overflow.
4. Nenhuma referência culturais e frases associadas no PWA e nos `.md`.
5. Logo nova aplicada em app/ícones/manifest; títulos em negrito; quantidade com cor clara acessível;
   botão de materiais como botão e sem a citação.
6. Melhorias Anti-Slop coletadas, inseridas no plano e validadas por G1.
7. Ambiente publicado, disponível e validado com a cliente, com feedback registrado.

---

## 10. Decisões (Q1–Q4 resolvidas)

1. **Q1 — Anti-Slop:** instalada em `C:\Users\santo\.config\opencode\skills\` (v4.1.1); modo
   `after` (auditoria → G1 → implementação).
2. **Q2 — Cor clara na caixa Quantidade:** texto claro `#FAF6F0` sobre fundo `brand-700` no
   `.number-stepper` (light/dark, 5,50:1), aplicado também aos steppers de materiais.
3. **Q3 — Publicação:** GitHub Pages + GitHub Actions via `gh`, repositório
   `https://github.com/DSamSantos/precificador_confeccao`, branch `fix/pwa-recovery`, conta
   `DSamSantos`.
4. **Q4 — Remoção e títulos:** remover referências também em `.md`; negrito 700 em títulos de tela,
   seções, cards e sheets.
