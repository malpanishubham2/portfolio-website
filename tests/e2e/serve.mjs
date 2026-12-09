// Serves the repo root like Vercel does for this site: static files plus the headers in vercel.json.
// Used by playwright.config.ts when BASE_URL is not set (CI and local runs).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const PORT = Number(process.env.PORT || 4173);
const headers = JSON.parse(await readFile(join(ROOT, 'vercel.json'), 'utf8')).headers[0].headers;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
  '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.json': 'application/json', '.js': 'application/javascript', '.css': 'text/css',
};

createServer(async (req, res) => {
  for (const h of headers) res.setHeader(h.key, h.value);
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  // Vercel injects its analytics scripts at /_vercel/*; stand in with empty scripts locally.
  if (path.startsWith('/_vercel/')) { res.setHeader('Content-Type', 'application/javascript'); return res.end(''); }
  const file = normalize(join(ROOT, path === '/' ? 'index.html' : path));
  if (!file.startsWith(ROOT + '/') || file.includes('/.')) { res.statusCode = 404; return res.end(); }
  try {
    const body = await readFile(file);
    res.setHeader('Content-Type', TYPES[extname(file)] || 'application/octet-stream');
    res.end(body);
  } catch {
    res.statusCode = 404; res.end();
  }
}).listen(PORT, '127.0.0.1', () => console.log(`serving ${ROOT} on http://127.0.0.1:${PORT}`));
