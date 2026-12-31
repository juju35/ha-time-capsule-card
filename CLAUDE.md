# ha-time-capsule-card

- Build: `npm run check` (`build.mjs` + `minify.mjs` with `esbuild` + `i18n-split.mjs`).
- Tests: `npm test` (unit, CSS charter, 22-language i18n, Chromium Playwright, screenshot script check).
- Lint & duplication: `npx @biomejs/biome@2.6.12 check .` and `npx jscpd@5.4.2 .`.
