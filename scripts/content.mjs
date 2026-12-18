// Turns the Markdown files in content/pages/ into page data. Used by the build and by the tests.
import { readFileSync } from 'node:fs';
import { Marked } from 'marked';
import { createHighlighter } from 'shiki';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const plain = (md) => md.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*]/g, '');
// Same anchors GitHub makes.
export const slugify = (md) => plain(md).toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');

const codeTheme = (name, type, c) => ({
  name, type, fg: c.text, bg: c.bg,
  settings: [
    { settings: { foreground: c.text, background: c.bg } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.comment } },
    { scope: ['keyword', 'storage', 'constant.language', 'variable.language'], settings: { foreground: c.keyword } },
    { scope: ['storage.type.java', 'storage.type.generic', 'entity.name.type', 'support.class', 'storage.type.annotation'], settings: { foreground: c.type } },
    { scope: ['string', 'punctuation.definition.string', 'constant.numeric'], settings: { foreground: c.value } },
    { scope: ['keyword.operator', 'punctuation'], settings: { foreground: c.punctuation } },
  ],
});
const highlighter = await createHighlighter({
  langs: ['java', 'groovy', 'bash'],
  themes: [
    codeTheme('kodi-dark', 'dark', { bg: '#12121f', text: '#f1f1f6', comment: '#9b9bb0', keyword: '#ff8ccd', type: '#ffc4e1', value: '#ffe3b8', punctuation: '#c3c3d4' }),
    codeTheme('kodi-light', 'light', { bg: '#ffffff', text: '#15151f', comment: '#686879', keyword: '#a3216c', type: '#6a1c4a', value: '#8a4b00', punctuation: '#4c4c5c' }),
  ],
});

const entry = ([file, slug, nav, title, subtitle]) => ({ file, slug, nav, title, subtitle });

/** Reads the pages named in the config. `read(file)` returns a page's Markdown; the default reads content/pages/. */
export function buildContent(cfg, read = (file) => readFileSync(`content/pages/${file}.md`, 'utf8')) {
  const problems = [];
  const top = cfg.top.map(entry), guide = cfg.guide.pages.map(entry), after = cfg.after.map(entry);
  const pages = [...top, ...guide, ...after];
  const seen = new Set();
  for (const p of pages) {
    if (seen.has(p.slug)) problems.push(`two pages are named ${p.slug}.html`);
    seen.add(p.slug);
  }
  const slugs = new Set(pages.map((p) => p.slug));

  const search = [];
  for (const p of pages) {
    let source;
    try { source = read(p.file).replace(/\r\n/g, '\n'); } catch { problems.push(`missing page file content/pages/${p.file}.md`); source = ''; }
    const toc = [], index = [{ a: '', h: p.title, t: '' }], parts = [], ids = new Set(), here = [];
    let lead = '';
    let seenHeading = false;
    const note = (text, isProse = false) => {
      const cleaned = plain(text).replace(/\s+/g, ' ').trim();
      index.at(-1).t += ' ' + cleaned;
      if (isProse && !seenHeading && cleaned) lead = lead ? `${lead} ${cleaned}` : cleaned;
    };
    const part = (data) => `\u0000${parts.push(data) - 1}\u0000`;
    const md = new Marked({ gfm: true });
    md.use({ renderer: {
      html: ({ text }) => esc(text),
      heading({ tokens, text, depth }) {
        seenHeading = true;
        const id = slugify(text), html = this.parser.parseInline(tokens);
        if (ids.has(id)) problems.push(`${p.slug}: two headings give the link #${id}`);
        ids.add(id);
        if (depth === 2) toc.push({ id, text: plain(text) });
        index.push({ a: id, h: plain(text), t: '' });
        return `<h${depth} id="${id}">${html} <a class="anchor" href="#${id}" aria-label="Link to this section">#</a></h${depth}>\n`;
      },
      link({ href, tokens }) {
        const inner = this.parser.parseInline(tokens);
        if (href.startsWith('#')) { here.push(href.slice(1)); return `<a href="${esc(href)}">${inner}</a>`; }
        if (/^(https?:|mailto:)/i.test(href)) return `<a href="${esc(href)}">${inner}</a>`;
        if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) { problems.push(`${p.slug}: link type not allowed: ${href}`); return inner; }
        const [file] = href.split('#');
        if (!/\.html$/.test(file) || !slugs.has(file.replace(/\.html$/, ''))) problems.push(`${p.slug}: link to a page that does not exist: ${href}`);
        return `<a href="${esc(href)}">${inner}</a>`;
      },
      image: ({ text }) => esc(text),
      code({ text, lang }) {
        if (lang === 'sim') return part({ type: 'sim' });
        note(text);
        const known = highlighter.getLoadedLanguages().includes(lang) ? lang : 'text';
        const html = highlighter.codeToHtml(text, { lang: known, themes: { dark: 'kodi-dark', light: 'kodi-light' }, defaultColor: false })
          .replace(/^<pre[^>]*>/, '<pre class="shiki" tabindex="0" role="region" aria-label="Code example">');
        return `<div class="code">${html}<button type="button" class="copy">Copy</button></div>\n`;
      },
      table(token) {
        [token.header, ...token.rows].forEach((r) => note(r.map((c) => c.text).join(' ')));
        // Roles are spelled out because phones show each row as a stacked block, which drops table semantics.
        const row = (cells, tag) => `<tr role="row">${cells.map((c, i) => {
          const attrs = tag === 'th' ? ' role="columnheader" scope="col"' : ` role="cell" data-label="${esc(plain(token.header[i].text))}"`;
          return `<${tag}${attrs}>${this.parser.parseInline(c.tokens)}</${tag}>`;
        }).join('')}</tr>`;
        return `<div class="table" role="region" aria-label="Table" tabindex="0"><table role="table" class="cols-${token.header.length}"><thead role="rowgroup">${row(token.header, 'th')}</thead><tbody role="rowgroup">${token.rows.map((r) => row(r, 'td')).join('')}</tbody></table></div>\n`;
      },
      blockquote({ tokens }) { return `<div class="note">${this.parser.parse(tokens)}</div>\n`; },
      paragraph({ tokens, text }) { note(text, true); return `<p>${this.parser.parseInline(tokens)}</p>\n`; },
      listitem(item) { note(item.text.replace(/\n\s*[-\d]+\.? /g, ' ')); return `<li>${this.parser.parse(item.tokens)}</li>\n`; },
    } });
    const html = md.parse(source);
    p.parts = html.split(/\u0000(\d+)\u0000/).map((s, i) => (i % 2 ? parts[s] : { type: 'html', html: s.trim() })).filter((x) => x.type !== 'html' || x.html);
    p.toc = toc;
    const rawDesc = (lead || p.subtitle || '').trim();
    p.description = rawDesc.length > 155 ? rawDesc.slice(0, 155).replace(/\s\S*$/, '') : rawDesc;
    for (const s of index) search.push({ p: p.nav, u: `${p.slug}.html${s.a ? '#' + s.a : ''}`, h: s.h, t: s.t.trim() });
    p.ids = [...ids];
    for (const id of here) if (!ids.has(id)) problems.push(`${p.slug}: no heading #${id} on this page`);
  }

  // Links to a heading on another page must point at a heading that exists.
  const idsOf = new Map(pages.map((p) => [p.slug, new Set(p.ids)]));
  for (const p of pages) {
    for (const part of p.parts) {
      for (const m of (part.html ?? '').matchAll(/href="([^"#]+)\.html#([^"]+)"/g)) {
        if (/^https?:/i.test(m[1])) continue;
        if (!idsOf.get(m[1])?.has(m[2])) problems.push(`${p.slug}: no heading #${m[2]} on ${m[1]}.html`);
      }
    }
  }

  const slim = ({ slug, nav, step }) => ({ slug, nav, step: step ?? null });
  const nav = { top: top.map(slim), groups: [{ label: cfg.guide.label, pages: guide.map(slim) }], after: after.map(slim) };
  const data = pages.map(({ slug, nav, title, subtitle, parts, toc, description }) => ({ slug, nav, title, subtitle, parts, toc, description }));
  return { pages: data, nav, search, problems };
}
