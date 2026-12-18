import { useEffect, useRef, useState } from 'react';
import { SearchIcon } from './icons.jsx';

let index;
const loadIndex = () => (index ??= fetch('data/search.json')
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .catch((e) => { index = undefined; throw e; }));

export function find(sections, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return sections.map((s) => {
    const h = s.h.toLowerCase(), t = s.t.toLowerCase();
    if (!words.every((w) => h.includes(w) || t.includes(w))) return null;
    const first = Math.min(...words.map((w) => t.indexOf(w)).filter((n) => n >= 0), Infinity);
    const from = first === Infinity || first < 40 ? 0 : first - 30;
    const score = words.reduce((n, w) => n + (h.includes(w) ? 10 : 0) + Math.min(t.split(w).length - 1, 5), 0);
    return { url: s.u, title: s.h, text: (from ? '…' : '') + s.t.slice(from, from + 140), score };
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
}

function Marked({ text, query }) {
  const words = query.split(/\s+/).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!words.length) return text;
  return text.split(new RegExp(`(${words.join('|')})`, 'gi')).map((s, i) => (i % 2 ? <mark key={i}>{s}</mark> : s));
}

export default function Search({ onClose, onGo }) {
  const dialog = useRef(null), list = useRef(null);
  const [query, setQuery] = useState('');
  const [sections, setSections] = useState(null);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState(0);

  useEffect(() => { if (!dialog.current.open) dialog.current.showModal(); }, []);
  useEffect(() => {
    if (sections) return undefined;
    let live = true;
    loadIndex().then((s) => { if (live) { setSections(s); setFailed(false); } }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [query, sections]); // typing again retries a failed load

  const term = query.trim();
  const hits = sections ? find(sections, term) : [];
  useEffect(() => { list.current.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [picked, query]);

  const onKeyDown = (e) => {
    const n = hits.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (n) setPicked((picked + (e.key === 'ArrowDown' ? 1 : n - 1)) % n); }
    else if (e.key === 'Enter') { e.preventDefault(); if (hits[picked]) onGo(hits[picked].url); }
  };
  const note = failed ? 'Search could not load. Check your connection and type again.'
    : !term ? 'Try a setting such as targetR, or an error from the Driver Station.'
      : sections && !hits.length ? `Nothing matches "${term}". Try one word, such as a setting or a method name.` : '';

  return (
    <dialog className="search" ref={dialog} aria-label="Search the docs" onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <div className="search-top">
        <SearchIcon />
        <input type="text" role="combobox" aria-expanded={hits.length > 0} aria-controls="results" aria-autocomplete="list"
          aria-activedescendant={hits[picked] ? `hit-${picked}` : undefined} aria-label="Search the docs" placeholder="Search the docs"
          autoComplete="off" spellCheck="false" autoFocus value={query}
          onChange={(e) => { setQuery(e.target.value); setPicked(0); }} onKeyDown={onKeyDown} />
        <button type="button" onClick={() => dialog.current.close()} aria-label="Close search">Esc</button>
      </div>
      <ul id="results" role="listbox" aria-label="Results" ref={list}>
        {hits.map((h, i) => (
          <li key={h.url} id={`hit-${i}`} role="option" aria-selected={i === picked}>
            <a href={h.url} tabIndex={-1}><strong><Marked text={h.title} query={term} /></strong><span><Marked text={h.text} query={term} /></span></a>
          </li>
        ))}
      </ul>
      <p className="search-note" role="status">{note}</p>
    </dialog>
  );
}
