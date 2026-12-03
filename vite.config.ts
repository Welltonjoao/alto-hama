import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
// @ts-expect-error Shared ESM Node engine
import { computeHouseStatus, recommendPairing, generateComandaTicket } from './server/baristaEngine.mjs';

function altoHamaNodeApiPlugin(): Plugin {
  return {
    name: 'alto-hama-node-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url || '/';
        if (!rawUrl.startsWith('/api/')) return next();

        const parsed = new URL(rawUrl, 'http://localhost');
        res.setHeader('Content-Type', 'application/json; charset=utf-8');

        if (parsed.pathname === '/api/status') {
          res.statusCode = 200;
          res.end(JSON.stringify(computeHouseStatus(new Date())));
          return;
        }

        const readBody = () =>
          new Promise<Record<string, unknown>>((resolveBody) => {
            let data = '';
            req.on('data', (c) => { data += c; });
            req.on('end', () => {
              try { resolveBody(data ? JSON.parse(data) : {}); } catch { resolveBody({}); }
            });
          });

        if (parsed.pathname === '/api/pairing') {
          const src = req.method === 'POST' ? await readBody() : Object.fromEntries(parsed.searchParams);
          res.statusCode = 200;
          res.end(JSON.stringify(recommendPairing({ mood: src.mood as string, profile: src.profile as string })));
          return;
        }

        if (parsed.pathname === '/api/comanda' && req.method === 'POST') {
          const body = await readBody();
          res.statusCode = 200;
          res.end(JSON.stringify(generateComandaTicket(body)));
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), altoHamaNodeApiPlugin()],
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        notFound: resolve(__dirname, '404.html'),
        designSystem: resolve(__dirname, 'design-system.html'),
      },
      output: {
        manualChunks: {
          three: ['three'],
          r3f: ['@react-three/fiber', '@react-three/drei'],
        },
      },
    },
  },
});
