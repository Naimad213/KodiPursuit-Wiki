# KodiPursuit docs

The website for [KodiPursuit](https://github.com/Naimad213/KodiPursuit), a pure-pursuit path follower for FTC robots, and [KodiVisualizer](https://github.com/Naimad213/KodiVisualiser). It is built with [Docusaurus](https://docusaurus.io) and published at <https://naimad213.github.io/KodiPursuit-Wiki/>.

## Run it

You need Node 24.

```bash
npm ci
npm start                    # English, http://localhost:3000/KodiPursuit-Wiki/
npm start -- --locale ro     # Romanian (the dev server shows one language at a time)
npm run build && npm run serve   # the real site, both languages and search
```

`npm test` and `npm run typecheck` run before every deploy. A push to `main` publishes the site.

## Where things are

| Path | What it holds |
| --- | --- |
| `docs/` | The pages, in English |
| `i18n/ro/` | The same pages and the interface text, in Romanian |
| `sidebars.ts` | The order of the pages |
| `docusaurus.config.ts` | Site settings, navbar, footer, languages, SEO |
| `src/css/custom.css` | Kodikas colours and fonts |
| `src/components/` | The pursuit simulation and the preset builder |
| `static/` | Logos, fonts, `robots.txt` |
| `plugins/docs-index.ts` | Writes `docs-index.json` and `llms.txt` |
| `worker/` | The API on Cloudflare Workers, see [its README](worker/README.md) |
| `shared/` | Types used by both the site and the API |

## Change a page

1. Edit the file in `docs/`, and the file with the same name in `i18n/ro/docusaurus-plugin-content-docs/current/`.
2. Give every new heading an id: `npm run write-heading-ids -- --syntax mdx-comment`. Copy the id to the translated heading.
3. Run `npm test`. It fails when a translated page is missing or its code, address or heading ids differ from the English page.

## Add a language

1. Add its code to `i18n.locales` in `docusaurus.config.ts` and to `LANGUAGES` in `worker/wrangler.jsonc`.
2. Run `npm run write-translations -- --locale <code>` and translate the messages in `i18n/<code>/`.
3. Copy `docs/` to `i18n/<code>/docusaurus-plugin-content-docs/current/` and translate the text.
4. Add the code to `language` of the search theme in `docusaurus.config.ts`, its sitemap to `static/robots.txt`, and its "On this page" line to `src/css/custom.css`.

## Turn on preset sharing

Deploy the API, then set the repository variable `KODI_API_URL` (Settings, Secrets and variables, Actions, Variables) to its address. Until then the preset builder works without the "Create a share link" button.
