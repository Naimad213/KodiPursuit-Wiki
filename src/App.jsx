import { useEffect, useRef, useState } from 'react';
import PursuitSim from './PursuitSim.jsx';
import Search from './Search.jsx';
import useRouter, { load } from './useRouter.js';
import { CloseIcon, MenuIcon, MoonIcon, NextIcon, PrevIcon, SearchIcon, SunIcon } from './icons.jsx';

const href = (p) => `${p.slug}.html`;

function Brand({ name }) {
  return (
    <a className="brand" href="index.html" aria-label={`${name} docs home`}>
      <img src="brand/kodikas-mark-lime.svg" alt="" width="19" height="28" />
      <span>{name}</span>
    </a>
  );
}

function switchTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  try { localStorage.setItem('kodikas-theme', next); } catch { /* blocked: lasts for this visit */ }
}

function Sidebar({ site, nav, page, open, onClose }) {
  const box = useRef(null);
  useEffect(() => { if (open) box.current.querySelector('.drawer-close').focus(); }, [open]);
  useEffect(() => {
    const el = box.current, here = el.querySelector('[aria-current]');
    if (here && here.offsetTop > el.clientHeight - 60) el.scrollTop = here.offsetTop - el.clientHeight / 2;
  }, [page.slug]);
  const item = (p) => (
    <li key={p.slug}><a href={href(p)} aria-current={p.slug === page.slug ? 'page' : undefined}>{p.nav}</a></li>
  );
  return (
    <aside className="sidebar" id="sidebar" ref={box}>
      <button type="button" className="round drawer-close" onClick={onClose} aria-label="Close menu"><CloseIcon /></button>
      <p className="product"><strong>{site.name}</strong>{site.tagline}</p>
      <nav aria-label="Documentation">
        <ul>{nav.top.map(item)}</ul>
        {nav.groups.map((g) => <div key={g.label}><p className="nav-label">{g.label}</p><ul>{g.pages.map(item)}</ul></div>)}
        <ul className="after">{nav.after.map(item)}</ul>
      </nav>
    </aside>
  );
}

function Article({ page }) {
  const onClick = async (e) => {
    const button = e.target.closest('.copy');
    if (!button) return;
    const say = (text) => { button.textContent = text; setTimeout(() => { button.textContent = 'Copy'; }, 1800); };
    try { await navigator.clipboard.writeText(button.parentElement.querySelector('code').innerText); say('Copied'); }
    catch { say('Select and press Ctrl C'); }
  };
  return (
    <article className="prose" onClick={onClick}>
      {page.parts.map((part, i) => (part.type === 'sim'
        ? <PursuitSim key={i} controls />
        : <div className="html" key={i} dangerouslySetInnerHTML={{ __html: part.html }} />))}
    </article>
  );
}

export default function App({ site, nav, first }) {
  const flat = [...nav.top, ...nav.groups.flatMap((g) => g.pages), ...nav.after];
  const [slugs] = useState(() => flat.map((p) => p.slug));
  const { page, go } = useRouter(first, slugs, site.name);
  const [menu, setMenu] = useState(false);
  const [searching, setSearching] = useState(false);
  const menuButton = useRef(null);

  const at = slugs.indexOf(page.slug);
  const prev = flat[at - 1], next = flat[at + 1];
  const tabs = [
    { label: 'Start', to: nav.top[0], on: nav.top.some((p) => p.slug === page.slug) },
    { label: nav.groups[0].label, to: nav.groups[0].pages[0], on: nav.groups[0].pages.some((p) => p.slug === page.slug) },
    { label: nav.after[0].nav, to: nav.after[0], on: nav.after.some((p) => p.slug === page.slug) },
  ];
  const closeMenu = () => { setMenu(false); menuButton.current.focus(); };

  // Drawer and search close before the page changes, whichever link was used.
  const visit = (to) => {
    const handled = go(to);
    if (handled) { setMenu(false); setSearching(false); }
    return handled;
  };
  const onClick = (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    if (visit(a.href)) e.preventDefault(); else { setMenu(false); setSearching(false); }
  };
  const onPointerOver = (e) => {
    const slug = e.target.closest?.('a[href]')?.getAttribute('href').replace(/\.html.*/, '');
    if (slugs.includes(slug)) load(slug).catch(() => {});
  };

  const latest = useRef(null);
  latest.current = { prev, next, menu, searching, visit, closeMenu };
  useEffect(() => {
    const onKey = (e) => {
      const s = latest.current;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (s.menu) setMenu(false); setSearching(true); return; }
      if (e.key === 'Escape' && s.menu) { s.closeMenu(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.defaultPrevented || s.menu || s.searching) return;
      if (![document.body, document.getElementById('content')].includes(document.activeElement)) return;
      const to = e.key === 'ArrowLeft' ? s.prev : e.key === 'ArrowRight' ? s.next : null;
      if (to) { e.preventDefault(); s.visit(href(to)); }
    };
    const wide = matchMedia('(min-width: 60.0625rem)');
    const onWide = () => { if (wide.matches) setMenu(false); };
    addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => { removeEventListener('keydown', onKey); wide.removeEventListener('change', onWide); };
  }, []);

  const intro = at === 0;
  return (
    <div className={`app${menu ? ' menu-open' : ''}`} onClick={onClick} onPointerOver={onPointerOver}>
      <a className="skip" href="#content">Skip to content</a>
      <header className="header" inert={menu}>
        <Brand name={site.name} />
        <nav className="tabs" aria-label="Sections">
          {tabs.map((t) => <a key={t.label} href={href(t.to)} aria-current={t.on ? 'true' : undefined}>{t.label}</a>)}
        </nav>
        <button type="button" className="search-button" onClick={() => setSearching(true)}><SearchIcon /><span>Search</span><kbd>Ctrl K</kbd></button>
        <button type="button" className="round theme" onClick={switchTheme} aria-label="Switch between light and dark">
          <span className="for-dark"><SunIcon /></span><span className="for-light"><MoonIcon /></span>
        </button>
        <button type="button" className="round menu-button" ref={menuButton} onClick={() => setMenu(true)} aria-expanded={menu} aria-controls="sidebar" aria-label="Open menu"><MenuIcon /></button>
      </header>
      {menu && <div className="scrim" onClick={closeMenu} />}
      <Sidebar site={site} nav={nav} page={page} open={menu} onClose={closeMenu} />
      <main id="content" tabIndex={-1} inert={menu}>
        <div className={`masthead${intro ? ' is-intro' : ''}`}>
          <div className="masthead-in">
            <div>
              <h1>{page.title}</h1>
              {page.subtitle && <p>{page.subtitle}</p>}
            </div>
            {intro && <img className="mark" src="brand/kodikas-mark-lime.svg" alt="" width="143" height="214" />}
          </div>
          <svg className="steps" viewBox="0 0 20 4" aria-hidden="true" shapeRendering="crispEdges"><path d="M0 0H20V4H18V3H15V2H11V1H6V0Z" /></svg>
        </div>
        {intro && (
          <div className="hero">
            <PursuitSim />
            {next && <a className="start" href={href(next)}>Start with the prerequisites<NextIcon /></a>}
          </div>
        )}
        <Article key={page.slug} page={page} />
        <nav className="pager" aria-label="Previous and next page">
          {prev ? <a href={href(prev)} rel="prev"><PrevIcon /><span><small>Previous</small>{prev.nav}</span></a> : <span />}
          {next && <a className="next" href={href(next)} rel="next"><span><small>Next</small>{next.nav}</span><NextIcon /></a>}
        </nav>
        <footer>Made by {site.team}.</footer>
      </main>
      {page.toc.length > 1 && (
        <nav className="toc" aria-label="On this page">
          <h2>On this page</h2>
          <ul>{page.toc.map((t) => <li key={t.id}><a href={`#${t.id}`}>{t.text}</a></li>)}</ul>
        </nav>
      )}
      {searching && <Search onClose={() => setSearching(false)} onGo={(url) => { if (!visit(url)) { setSearching(false); try { const u = new URL(url, location.href); if (u.origin === location.origin) location.assign(u.href); } catch {} } }} />}
    </div>
  );
}
