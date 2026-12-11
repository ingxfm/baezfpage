# baezfpage

Static website for baezf agency. HTML, CSS, a little JS. No build step.

Serve from the repo root. `index.html` is the homepage.

- Pages: index, services, case-studies, case-studies/001-\*, team, blog/index, blog/template, book.
- Translations: `translations/{en,es,ja}.json`, loaded by `assets/js/i18n.js` via `[data-i18n]` keys. Language switch writes `?lang=es` and persists in localStorage.
- Only server call: the `book.html` form, POST to `/api/contact`.
- AI config and writing skills: `ai/`.
- Smoke test: `node tests/smoke.mjs`.
