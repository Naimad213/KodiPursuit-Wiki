// Shows dist/ the way GitHub Pages does: npm run preview. Set BASE=/repo-name/ to try a project address.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const base = process.env.BASE || '/', port = Number(process.env.PORT) || 4174, root = normalize('dist') + sep;

createServer(async (req, res) => {
  const send = async (file, status) => {
    const body = await readFile(file); // read first, so a missing file never leaves a half-sent reply
    res.writeHead(status, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
  };
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join('dist', path.startsWith(base) ? path.slice(base.length) || 'index.html' : 'missing'));
    if (!file.startsWith(root)) throw new Error('outside dist');
    await send(file, 200).catch(() => send(`${file}.html`, 200));
  } catch {
    await send(join('dist', '404.html'), 404).catch(() => res.writeHead(404).end());
  }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}${base}`));
