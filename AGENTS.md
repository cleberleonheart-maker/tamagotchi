# AGENTS.md — TamaVida

Guia rápido para agentes/contribuidores. PWA (HTML/CSS/JS puro, scripts clássicos
sem bundler) de um bichinho virtual com evolução, economia, minigames e modo offline.

## Comandos

```bash
npm ci                 # instala dependências (usa o lockfile)
npm run check          # node --check em todos os JS (sintaxe)
npm test               # testes de unidade (engine, pwa, i18n, sync) — rodam em Node puro
npm run lint           # ESLint (0 erros / 0 avisos esperado)
npm run format         # Prettier em eslint.config.js e tests/*.js
npm run test:e2e       # Playwright (precisa de Chromium; NÃO roda em Android/Termux)
npm run test:all       # check + lint + test + e2e
npm start              # serve em http://localhost:8080 (python3 -m http.server)
```

Os testes de unidade (`npm test`) usam `node --test`-free helpers próprios
(`tests/*.test.js`) e não precisam de navegador. O E2E precisa de Chromium:
em plataformas sem suporte (ex.: Termux/Android) ele falha ao instalar o browser;
nesse caso valide com `check` + `test` + `lint` e deixe o E2E para o CI.

## Arquitetura

Scripts clássicos carregados em ordem por `index.html` (cada um é um IIFE que
grava um global; ninguém usa `import`/`export`):

| Ordem | Arquivo        | Global       | Responsabilidade                                  |
|------:|----------------|--------------|---------------------------------------------------|
| 1     | `js/data.js`   | `TamaData`   | Catálogo: espécies, itens, fases, missões, eventos |
| 2     | `js/audio.js`  | `TamaAudio`  | Efeitos e música (WebAudio)                       |
| 3     | `js/engine.js` | `TamaEngine` | Regras, tempo, economia, save/slots/backup         |
| 4     | `js/i18n.js`   | `TamaI18n`   | Dicionário PT/EN e tradução da interface          |
| 5     | `js/sync.js`   | `TamaSync`   | Código compacto (LZW), presente e link de sync     |
| 6     | `js/games.js`  | `TamaGames`  | Minigames                                         |
| 7     | `js/ui.js`     | `TamaUI`     | Renderização, modais, gráfico, efeitos            |
| 8     | `js/app.js`    | `TamaApp`    | Eventos, loop, notificações, PWA, boot             |

- `service-worker.js`: cache do app shell (`APP_SHELL`), notificações de cuidado
  condicionais (só com opt-in e necessidade real) e estratégias de fetch.
- Estado do jogo fica em `localStorage` (`tamavida.save.v1`), com auto-backup e slots.
- Tests de unidade simulam o browser com `global.window = global` + `localStorage` fake.

## Checklist de release (a versão vive em 4 lugares)

Ao lançar uma versão nova (`vN`), sincronize TUDO — um teste de consistência
(`tests/pwa.test.js`) falha se ficar divergente:

1. `js/data.js` → `VERSION: 'vN'`.
2. `index.html` → todos os `?v=N` (manifest, styles.css e os 8 scripts).
3. `service-worker.js` → `CACHE_NAME = 'tamavida-vN'` e todos os `?v=N` do `APP_SHELL`.
4. Rode `npm run check && npm test && npm run lint` antes de commitar.

O deploy para GitHub Pages (`.github/workflows/deploy.yml`) publica a branch `gh-pages`
a cada push em `main`, após rodar check + testes + E2E.

## Convenções

- JS em `ES2022`, scripts clássicos, `'use strict'` nos IIFEs, 2 espaços, aspas simples.
- Sem `TODO`/`FIXME` soltos: prefira abrir issue ou corrigir.
- Mantenha `npm run lint` em 0 erros e 0 avisos (`no-unused-vars` é `warn`;
  params não usados devem receber prefixo `_`).
- Textos de UI passam por `t()` (i18n) e interpolação em HTML usa `UI.esc()`.