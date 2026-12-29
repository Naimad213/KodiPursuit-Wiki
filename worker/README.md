# KodiPursuit docs API

A Cloudflare Worker that does two jobs:

- lists and searches the pages of the docs site, so kodikas.site can show them
- stores tuning presets, so a team can share one with a link

The types and limits are in [`../shared/preset.ts`](../shared/preset.ts), which the docs site uses too.

| Request | Answer |
| --- | --- |
| `GET /v1/health` | `{ok, version}` |
| `GET /v1/pages?lang=en` | `{pages: [{title, description, url, section}]}` |
| `GET /v1/search?q=tuning&lang=en&limit=8` | `{hits: SearchHit[]}`. Every word of `q` must match. |
| `POST /v1/presets` with a `PresetInput` | 201 and the `Preset` with its `id` |
| `GET /v1/presets/:id` | the `Preset`, or 404 |

`lang` is `en` or `ro`. Every error looks like `{"error": {"code": "bad_request", "message": "..."}}`.

The Worker reads `docs-index.json` from the published docs site and keeps it for an hour, so a new page can take that long to appear. A preset is deleted after one year.

Limits per IP address: 120 reads and 10 new presets a minute. Cloudflare counts them separately in each of its locations, so they are approximate. The free plan of Workers KV allows 1,000 writes a day, which means 1,000 new presets a day for everyone together.

The code does not store or log IP addresses. `invocation_logs` is off in `wrangler.jsonc` because those logs can include the visitor's IP address.

## Run it locally

You need Node 22.19 or later.

```bash
cd worker
npm ci
npm run dev      # http://localhost:8788
npm run check    # types, tests and a deploy dry run
```

Presets are kept in `.wrangler/` on your computer. To read the index from another docs site, for example a local build:

```bash
npx wrangler dev --port 8788 --var DOCS_BASE_URL:http://localhost:3000/KodiPursuit-Wiki
```

## Deploy it

The docs site must be published first, because the Worker reads its index.

```bash
npx wrangler login
npm run deploy
```

The KV binding in `wrangler.jsonc` has no `id` on purpose. Wrangler creates the namespace on the first deploy and writes the `id` into that file. Commit that change. This is described under "Automatic provisioning" in the [Wrangler configuration docs](https://developers.cloudflare.com/workers/wrangler/configuration/#automatic-provisioning).

The deploy prints the address, `https://kodipursuit-docs-api.<your-subdomain>.workers.dev`. Check it by opening `/v1/health`.

Settings are under `vars` in `wrangler.jsonc`: the languages, the docs address and `ALLOWED_ORIGINS`, the sites whose pages may call the API from a browser.

## Use it from kodikas.site

### From the browser

This works from any host, because `https://kodikas.site` and `https://www.kodikas.site` are in `ALLOWED_ORIGINS`.

```js
const API = 'https://kodipursuit-docs-api.<your-subdomain>.workers.dev';

const res = await fetch(`${API}/v1/pages?lang=ro`);
const body = await res.json();
if (!res.ok) throw new Error(body.error.message);

for (const page of body.pages) {
  const link = document.createElement('a');
  link.href = page.url;
  link.textContent = page.title;
  document.querySelector('#docs').append(link);
}
```

### Through a service binding

This needs kodikas.site to be a Cloudflare Pages project in the same Cloudflare account as this Worker. The browser then calls kodikas.site only, and the Pages Function calls the Worker inside Cloudflare.

1. Deploy this Worker.
2. In the Pages project open **Settings > Bindings > Add > Service binding**. Use `DOCS_API` as the variable name and `kodipursuit-docs-api` as the service.
3. Add this file to the Pages project as `functions/api/docs/[[path]].ts`:

```ts
interface Env {
  DOCS_API: Fetcher;
}

// kodikas.site/api/docs/pages?lang=ro -> /v1/pages?lang=ro
export const onRequest: PagesFunction<Env> = ({request, env}) => {
  const url = new URL(request.url);
  url.pathname = url.pathname.replace('/api/docs', '/v1');
  return env.DOCS_API.fetch(new Request(url, request));
};
```

4. Deploy the Pages project again.

The page can then use `fetch('/api/docs/pages?lang=ro')`.

A `POST` keeps the `Origin` of the page, so a preview address such as `https://abc.kodikas.pages.dev` gets a 403 when it saves a preset. Add the address to `ALLOWED_ORIGINS` if you need that.
