import type {DocsIndex, DocsPage, SearchHit} from '../../shared/preset';
import {Failure} from './failure';

const EXCERPT_BEFORE = 60;
const EXCERPT_LENGTH = 200;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const hasStrings = (value: unknown, keys: string[]): value is Record<string, unknown> =>
  isObject(value) && keys.every((key) => typeof value[key] === 'string');

function isDocsIndex(value: unknown): value is DocsIndex {
  return (
    hasStrings(value, ['locale', 'site']) &&
    value.version === 1 &&
    Array.isArray(value.pages) &&
    value.pages.every(
      (page) =>
        hasStrings(page, ['title', 'description', 'url', 'section', 'text']) &&
        Array.isArray(page.headings) &&
        page.headings.every((heading) => hasStrings(heading, ['id', 'text'])),
    )
  );
}

/** Reads the index the docs build wrote for `lang`. */
export async function loadPages(env: Env, lang: string | undefined): Promise<DocsPage[]> {
  const languages = env.LANGUAGES.split(',');
  const wanted = lang ?? languages[0]!;
  if (!languages.includes(wanted)) {
    throw new Failure(400, 'bad_request', `lang must be one of: ${languages.join(', ')}.`);
  }
  const prefix = wanted === languages[0] ? '' : `/${wanted}`;
  try {
    const res = await fetch(`${env.DOCS_BASE_URL}${prefix}/docs-index.json`, {
      signal: AbortSignal.timeout(5000),
      cf: {cacheEverything: true, cacheTtlByStatus: {'200-299': 3600, '300-599': -1}},
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const index: unknown = await res.json();
    if (!isDocsIndex(index)) throw new Error('unexpected shape');
    return index.pages;
  } catch (error) {
    console.error('docs index', wanted, error);
    throw new Failure(502, 'docs_unavailable', 'The docs index could not be read. Try again later.');
  }
}

/** Lower case without diacritics, so "Poziția" and "pozitia" are the same. */
const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

/** The part of the text around the first word found in it, or the description when only the title or a heading matched. */
function excerpt(page: DocsPage, words: string[]): string {
  const text = fold(page.text);
  const found = words.map((word) => text.indexOf(word)).filter((at) => at >= 0);
  if (found.length === 0) return page.description;

  // Folding changes the length of the text, so count folded characters to find the place in the original.
  const at = Math.min(...found);
  const chars = Array.from(page.text.normalize('NFC'));
  let folded = 0;
  const hit = chars.findIndex((char) => (folded += fold(char).length) > at);
  const start = Math.max(0, hit - EXCERPT_BEFORE);
  const end = start + EXCERPT_LENGTH;
  return (start > 0 ? '…' : '') + chars.slice(start, end).join('').trim() + (end < chars.length ? '…' : '');
}

export function searchPages(pages: DocsPage[], query: string | undefined, limit = '8'): SearchHit[] {
  const q = (query ?? '').trim();
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (words.length === 0 || Array.from(q).length > 100) {
    throw new Failure(400, 'bad_request', 'q must be 1 to 100 characters.');
  }
  if (!/^\d{1,2}$/.test(limit) || Number(limit) < 1 || Number(limit) > 20) {
    throw new Failure(400, 'bad_request', 'limit must be a whole number from 1 to 20.');
  }

  return pages
    .map((page) => {
      const title = fold(page.title);
      const headings = fold(page.headings.map((heading) => heading.text).join('\n'));
      const text = fold(`${page.description}\n${page.text}`);
      const scores = words.map((word) =>
        title.includes(word) ? 100 : headings.includes(word) ? 10 : text.includes(word) ? 1 : 0,
      );
      return {page, score: scores.some((score) => score === 0) ? 0 : scores.reduce<number>((a, b) => a + b, 0)};
    })
    .filter(({score}) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Number(limit))
    .map(({page}) => ({title: page.title, url: page.url, section: page.section, excerpt: excerpt(page, words)}));
}
