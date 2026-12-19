/* global process, Buffer */
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import {
  checkRateLimit,
  generateRoast,
  isOriginAllowed,
  validatePayload,
} from './api/_lib/roast-core.js';

function roastApiDevPlugin(env) {
  return {
    name: 'kaku-roast-api-dev',
    configureServer(server) {
      server.middlewares.use('/api/roast', (req, res, next) => {
        if (req.url && req.url !== '/' && req.url !== '') {
          return next();
        }

        const sendJson = (status, data, extraHeaders = {}) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          for (const [k, v] of Object.entries(extraHeaders)) {
            res.setHeader(k, v);
          }
          res.end(JSON.stringify(data));
        };

        if (!isOriginAllowed(req.headers.origin, req.headers.host)) {
          return sendJson(403, { error: 'forbidden' });
        }

        if (req.method !== 'POST') {
          return sendJson(405, { error: 'method_not_allowed' }, { Allow: 'POST' });
        }

        const contentType = req.headers['content-type'] || '';
        if (!contentType.toLowerCase().includes('application/json')) {
          return sendJson(415, { error: 'unsupported_media_type' });
        }

        if (!checkRateLimit(req.socket?.remoteAddress)) {
          return sendJson(429, { error: 'rate_limited' }, { 'Retry-After': '20' });
        }

        const chunks = [];
        let totalBytes = 0;
        const MAX_BODY_BYTES = 16 * 1024;

        req.on('data', (chunk) => {
          totalBytes += chunk.length;
          if (totalBytes <= MAX_BODY_BYTES) {
            chunks.push(chunk);
          }
        });

        req.on('end', async () => {
          if (totalBytes > MAX_BODY_BYTES) {
            return sendJson(400, { error: 'bad_request' });
          }

          let parsed;
          try {
            parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          } catch {
            return sendJson(400, { error: 'bad_request' });
          }

          const validation = validatePayload(parsed);
          if (!validation.ok) {
            return sendJson(400, { error: 'bad_request' });
          }

          const result = await generateRoast({
            text: validation.text,
            recent: validation.recent,
            apiKey: env.GEMINI_API_KEY,
            model: env.GEMINI_MODEL || undefined,
          });

          const headers = result.status === 429 ? { 'Retry-After': '20' } : {};
          return sendJson(result.status, result.body, headers);
        });

        return undefined;
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react(), roastApiDevPlugin(env)],
  };
});
