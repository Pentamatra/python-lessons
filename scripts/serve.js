/**
 * PyEvren — Basit statik dosya sunucusu (Node.js)
 */
import { createServer } from 'http';
import { readFileSync, existsSync, statSync } from 'fs';
import { join, extname, resolve, normalize } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

function safePath(urlPath) {
  const rel = decodeURIComponent(urlPath)
    .replace(/^\/+/, '')
    .replace(/\.\./g, '');
  return resolve(root, rel);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2'
};

function findPort(start, end) {
  return new Promise((resolve, reject) => {
    let port = start;
    const tryNext = () => {
      if (port > end) {
        reject(new Error(`Port bulunamadi (${start}-${end})`));
        return;
      }
      const server = createServer();
      server.once('error', () => {
        port++;
        tryNext();
      });
      server.listen(port, '127.0.0.1', () => {
        server.close(() => resolve(port));
      });
    };
    tryNext();
  });
}

async function main() {
  const port = await findPort(5500, 5599);

  const server = createServer((req, res) => {
    let urlPath = new URL(req.url, `http://127.0.0.1:${port}`).pathname;
    if (urlPath === '/') urlPath = '/index.html';

    const filePath = safePath(urlPath);
    const rootNorm = normalize(root + '\\');

    if (!filePath.startsWith(rootNorm) || !existsSync(filePath) || !statSync(filePath).isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`404 - Bulunamadi: ${urlPath}`);
      return;
    }

    const ext = extname(filePath).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';
    const data = readFileSync(filePath);

    res.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': 'no-cache'
    });
    res.end(data);
  });

  server.listen(port, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${port}`;
    console.log('');
    console.log('  PyEvren v2 calisiyor!');
    console.log('  Three.js + GSAP + Pyodide aktif');
    console.log(`  ${url}`);
    console.log('  Durdurmak icin Ctrl+C');
    console.log('');

    import('child_process').then(({ exec }) => {
      exec(`start ${url}`);
    });
  });
}

main().catch((err) => {
  console.error('Sunucu hatasi:', err.message);
  process.exit(1);
});
