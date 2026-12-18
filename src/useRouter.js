// In-app navigation over the prerendered pages. Anything unexpected falls back to a normal page load.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const cache = new Map();
const safeDecode = (s) => { try { return decodeURIComponent(s); } catch { return ''; } };
const slugOf = (url) => safeDecode(url.pathname.split('/').pop()).replace(/\.html$/, '') || 'index';
const folder = (url) => url.pathname.replace(/[^/]*$/, '');

export function load(slug) {
  if (!cache.has(slug)) {
    cache.set(slug, fetch(`data/${slug}.json`).then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).catch((e) => { cache.delete(slug); throw e; }));
  }
  return cache.get(slug);
}

export default function useRouter(first, slugs, siteName) {
  const [view, setView] = useState({ page: first, scroll: null });
  const turn = useRef(0);
  const here = useRef('first');        // identifies the current history entry
  const positions = useRef(new Map()); // scroll position per history entry

  const show = useCallback(async (url, { push, y }) => {
    const slug = slugOf(url);
    if (!slugs.includes(slug)) { if (push) location.assign(url.href); else location.reload(); return; }
    const mine = ++turn.current;
    let page;
    try { page = await load(slug); } catch { if (push) location.assign(url.href); else location.reload(); return; }
    if (mine !== turn.current) return; // a newer click won
    if (push) {
      history.scrollRestoration = 'manual';
      positions.current.set(here.current, scrollY);
      here.current = `${Date.now()}-${mine}`;
      history.pushState({ key: here.current }, '', url.href);
    }
    setView({ page, scroll: { hash: url.hash, y } });
  }, [slugs]);

  /** Returns true when the link was handled inside the app. */
  const go = useCallback((href) => {
    const url = new URL(href, location.href);
    if (url.origin !== location.origin || folder(url) !== folder(location) || !slugs.includes(slugOf(url))) return false;
    if (slugOf(url) === slugOf(location) && url.hash) return false; // anchors on this page: the browser does it
    show(url, { push: true });
    return true;
  }, [show, slugs]);

  useEffect(() => {
    cache.set(first.slug, Promise.resolve(first));
    const onPop = (e) => {
      positions.current.set(here.current, scrollY);
      const key = e.state?.key ?? 'first';
      here.current = key;
      show(new URL(location.href), { push: false, y: positions.current.get(key) });
    };
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, [first, show]);

  useLayoutEffect(() => {
    if (!view.scroll) return;
    document.title = view.page.slug === 'index'
      ? `${siteName} — FTC Pure Pursuit Documentation`
      : `${view.page.title} · ${siteName} FTC Docs`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', view.page.description);
    const { hash, y } = view.scroll;
    const hashId = hash ? safeDecode(hash.slice(1)) : '';
    const target = hashId ? document.getElementById(hashId) : null;
    (target || document.getElementById('content')).focus({ preventScroll: true });
    if (y !== undefined) scrollTo({ top: y, behavior: 'instant' });
    else if (target) target.scrollIntoView({ behavior: 'instant' });
    else scrollTo({ top: 0, behavior: 'instant' });
  }, [view, siteName]);

  return { page: view.page, go };
}
