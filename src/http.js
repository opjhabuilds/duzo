// Builds the web app: pages, plain JSON API and the MCP endpoint.
import express from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { buildMcpServer } from './mcp.js';
import { getMenu } from './tools.js';
import { listOrders, setStatus, storageMode } from './store.js';
import { homePage, ordersPage } from './pages.js';
import { clientIp, hashIp } from './limits.js';
import { redact } from './redact.js';

function securityHeaders(_req, res, next) {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'",
  });
  next();
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(express.json({ limit: '50kb' }));

  app.get('/', (_req, res) => res.type('html').send(homePage(getMenu())));
  app.get('/menu.json', (_req, res) => res.json(getMenu()));
  app.get('/orders', async (_req, res) => res.type('html').send(ordersPage(await listOrders())));
  app.get('/api/orders', async (_req, res) => res.json(await listOrders()));
  app.post('/api/orders/:number/status', async (req, res) => {
    const allowed = ['awaiting_payment', 'paid', 'ready', 'collected', 'cancelled'];
    if (!allowed.includes(req.body?.status)) return res.status(400).json({ error: 'bad status' });
    const o = await setStatus(req.params.number, req.body.status);
    if (!o) return res.status(404).json({ error: 'not found' });
    res.json(o);
  });
  app.get('/health', (_req, res) => res.json({ ok: true, storage: storageMode() }));

  // MCP over HTTP. Stateless: every request gets a fresh server.
  app.post('/mcp', async (req, res) => {
    const server = buildMcpServer({ ipHash: hashIp(clientIp(req)) });
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on('close', () => {
      transport.close();
      server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  });
  const notAllowed = (_req, res) =>
    res.status(405).json({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed. Use POST.' }, id: null });
  app.get('/mcp', notAllowed);
  app.delete('/mcp', notAllowed);

  app.use((_req, res) => res.status(404).json({ error: 'not found' }));

  // Last stop for errors: log a cleaned message, never show internals.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error('Error:', redact(err?.stack || err?.message || err));
    if (!res.headersSent) res.status(500).json({ error: 'Something went wrong. Please try again.' });
  });

  return app;
}
