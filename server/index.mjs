/**
 * Alto Hama Café — Standalone Production Node.js HTTP Server
 * Serves the compiled Vite 3D frontend (dist/) + live /api/* JSON endpoints
 * with zero external runtime dependencies.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeHouseStatus, recommendPairing, generateComandaTicket } from './baristaEngine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 3000);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64_000) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(parsedUrl.pathname);

  if (pathname === '/api/status') {
    return sendJson(res, 200, computeHouseStatus(new Date()));
  }

  if (pathname === '/api/pairing') {
    const body = req.method === 'POST' ? await readJsonBody(req) : Object.fromEntries(parsedUrl.searchParams);
    return sendJson(res, 200, recommendPairing({ mood: body.mood, profile: body.profile }));
  }

  if (pathname === '/api/comanda') {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'Method Not Allowed' });
    const body = await readJsonBody(req);
    return sendJson(res, 200, generateComandaTicket(body));
  }

  // Serve static production bundle from dist/
  let filePath = path.join(DIST_DIR, pathname === '/' ? 'index.html' : pathname);
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const fourOhFour = path.join(DIST_DIR, '404.html');
    if (pathname.endsWith('.html') && fs.existsSync(fourOhFour)) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(fourOhFour).pipe(res);
    }
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const isImmutable = pathname.startsWith('/assets/') || pathname.startsWith('/models/');
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': isImmutable ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate',
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`Alto Hama Café Node.js server running at http://localhost:${PORT}`);
});
