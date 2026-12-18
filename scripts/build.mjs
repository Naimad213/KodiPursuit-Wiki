// README to website: npm run build writes dist/.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import cfg from '../site.config.mjs';
import { buildContent, esc } from './content.mjs';

const { pages, nav, search, problems } = buildContent(cfg);
if (problems.length) {
  console.error('Problems in content/pages:\n  ' + problems.join('\n  '));
  process.exit(1);
}

const shared = { configFile: false, base: './', logLevel: 'warn', plugins: [react()] };
await rm('dist', { recursive: true, force: true });
await build({ ...shared, build: { outDir: 'dist', manifest: 'manifest.json', rollupOptions: { input: 'src/client.jsx' } } });
await build({ ...shared, publicDir: false, build: { outDir: '.ssr', ssr: 'src/server.jsx' } });
const { render } = await import(pathToFileURL('.ssr/server.js').href);
const entry = JSON.parse(await readFile('dist/manifest.json', 'utf8'))['src/client.jsx'];

const { name, tagline, team } = cfg;
const siteUrl = (process.env.SITE_URL || cfg.url || '').replace(/\/+$/, '');
const site = { name, tagline, team };
const json = (data) => JSON.stringify(data)
  .replace(/</g, '\\u003c')
  .replace(/>/g, '\\u003e')
  .replace(/&/g, '\\u0026')
  .replace(/\u2028/g, '\\u2028')
  .replace(/\u2029/g, '\\u2029');
const themeScript = "(function(d){var t;try{t=localStorage.getItem('kodikas-theme')}catch(e){}d.dataset.theme=t==='light'||t==='dark'?t:matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'})(document.documentElement)";

const pageUrl = (slug) => (siteUrl ? `${siteUrl}/${slug === 'index' ? '' : `${slug}.html`}` : '');
const head = (title, description, slug = null) => {
  const canonical = slug && siteUrl ? pageUrl(slug) : '';
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n` : ''}<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(name)}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">\n` : ''}<link rel="icon" href="brand/favicon.svg" type="image/svg+xml">
<script>${themeScript}</script>
${(entry.css ?? []).map((f) => `<link rel="stylesheet" href="${f}">`).join('\n')}
`;
};

await mkdir('dist/data', { recursive: true });
for (const page of pages) {
  const data = { site, nav, first: page };
  const title = page.slug === 'index'
    ? `${name} — FTC Pure Pursuit Documentation`
    : `${page.title} · ${name} FTC Docs`;
  await writeFile(`dist/${page.slug}.html`, `${head(title, page.description, page.slug)}<script type="module" src="${entry.file}"></script>
</head>
<body>
<div id="root">${render(data)}</div>
<script type="application/json" id="page-data">${json(data)}</script>
</body>
</html>
`);
  await writeFile(`dist/data/${page.slug}.json`, JSON.stringify(page));
}
await writeFile('dist/data/search.json', JSON.stringify(search));
await writeFile('dist/.nojekyll', '');
if (siteUrl) {
  const sitemapUrls = pages.map((p) => `  <url><loc>${esc(pageUrl(p.slug))}</loc></url>`).join('\n');
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`);
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
  const llmsLines = [
    `# ${name}`,
    '',
    `> ${tagline} for FIRST Tech Challenge (FTC) robots by ${team}.`,
    '',
    '## Documentation',
    ...pages.map((p) => `- [${p.title}](${pageUrl(p.slug)}): ${p.description || p.subtitle}`),
    '',
  ];
  await writeFile('dist/llms.txt', llmsLines.join('\n'));
}
await writeFile('dist/404.html', `${head(`Page not found · ${name}`, 'This page does not exist.')}<style>body{font-family:system-ui,sans-serif;margin:0;padding:3rem 1.5rem;background:#111;color:#eee}.missing{max-width:34rem;margin:4rem auto}.start{color:#b8ff4f}</style></head>
<body><main class="missing"><h1>Page not found</h1><p>This page does not exist, or its name changed.</p><p><a class="start" href="index.html">Open the introduction</a></p></main></body>
</html>
`);
await rm('dist/manifest.json');
await rm('.ssr', { recursive: true });
console.log(`Built ${pages.length} pages into dist/`);
