// Builds the web app: website pages, demo, restaurant order screens, plain JSON and the MCP endpoint.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { buildMcpServer } from './mcp.js';
import { getMenu } from './tools.js';
import { allMenus, loadMenu, DEFAULT_RESTAURANT } from './menu.js';
import { registry } from './registry.js';
import { listOrders, setStatus, storageMode, addSignup, listSignups, countSignupsSince } from './store.js';
import * as pages from './pages.js';
import { clientIp, hashIp } from './limits.js';
import { redact } from './redact.js';
import { isStaff, passwordMatches, lockedForEveryone, loginCookie, logoutCookie, tooManyTries, noteWrongTry, safeNext } from './auth.js';

const here = path.dirname(fileURLToPath(import.meta.url));

function securityHeaders(req, res, next) {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy':
      "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  });
  if (isHttps(req)) res.set('Strict-Transport-Security', 'max-age=31536000');
  next();
}

const isHttps = (req) => String(req.headers['x-forwarded-proto'] || req.protocol || '').split(',')[0].trim() === 'https';
// The address the visitor used, so links work on duzo.now and on duzo.vercel.app alike.
const baseUrl = (req) => `${isHttps(req) ? 'https' : 'http'}://${req.get('host')}`;
const html = (res, body, status = 200) => res.status(status).type('html').send(body);

// Restaurant side only: send visitors without the password to the sign-in page.
function staffOnly(req, res, next) {
  if (isStaff(req)) return next();
  if (req.path.startsWith('/api/')) return res.status(401).json({ error: 'Sign in at /login first.' });
  return res.redirect(303, '/login?next=' + encodeURIComponent(req.originalUrl));
}

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const KINDS = ['Independent restaurant', 'Cloud kitchen', 'Cafe or bakery', 'Chain or brand', 'Other'];

function readSignup(body = {}) {
  const f = {
    restaurant_name: clean(body.restaurant_name, 80),
    contact_name: clean(body.contact_name, 60),
    contact: clean(body.contact, 80),
    area: clean(body.area, 60),
    kind: KINDS.includes(body.kind) ? body.kind : 'Other',
    message: clean(body.message, 500),
  };
  let error = '';
  if (f.restaurant_name.length < 2) error = 'Please enter your restaurant or brand name.';
  else if (f.contact_name.length < 2) error = 'Please enter your name.';
  else if (!/^[+0-9 ()-]{8,20}$/.test(f.contact) && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.contact)) error = 'Please enter a phone number or an email address we can reach you on.';
  else if (body.consent !== 'yes' && body.consent !== true) error = 'Please tick the box so we are allowed to contact you.';
  return { f, error, bot: Boolean(clean(body.website, 200)) };
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(express.static(path.join(here, '..', 'public'), { maxAge: '7d', index: false }));
  app.use(express.json({ limit: '50kb' }));
  app.use(express.urlencoded({ extended: false, limit: '20kb' }));

  // ---------- Website ----------
  app.get('/', (req, res) => html(res, pages.homePage({ base: baseUrl(req) })));
  app.post('/join', async (req, res) => {
    const base = baseUrl(req);
    const { f, error, bot } = readSignup(req.body);
    if (bot) return html(res, pages.homePage({ base, joined: true }));
    if (error) return html(res, pages.homePage({ base, joinError: error, form: f }), 400);
    const ipHash = hashIp(clientIp(req));
    if ((await countSignupsSince(Date.now() - 3600e3, ipHash)) >= 5 || (await countSignupsSince(Date.now() - 86400e3)) >= 200) {
      return html(res, pages.homePage({ base, joinError: 'Too many sign-ups right now. Please email us instead.', form: f }), 429);
    }
    await addSignup({ ...f, ip_hash: ipHash });
    return html(res, pages.homePage({ base, joined: true }));
  });
  app.get('/demo', (req, res) => html(res, pages.demoPage({ base: baseUrl(req), menus: allMenus() })));
  app.get('/terms', (req, res) => html(res, pages.termsPage({ base: baseUrl(req) })));
  app.get('/privacy', (req, res) => html(res, pages.privacyPage({ base: baseUrl(req) })));

  // ---------- Menus, registry and discovery (open to everyone, including agents) ----------
  app.get('/menu.json', (_req, res) => res.json(getMenu(DEFAULT_RESTAURANT)));
  app.get('/registry.json', (req, res) => res.json(registry(baseUrl(req))));
  app.get('/.well-known/duzo.json', (req, res) => res.json(pages.wellKnown(baseUrl(req))));
  app.get('/llms.txt', (req, res) => res.type('text/plain').send(pages.llmsTxt(baseUrl(req))));
  app.get('/r/:id/menu.json', (req, res) => {
    const m = loadMenu(req.params.id);
    if (!m) return res.status(404).json({ error: 'not found' });
    res.json(getMenu(req.params.id));
  });
  app.get('/r/:id', (req, res) => {
    const m = loadMenu(req.params.id);
    if (!m) return html(res, pages.notFoundPage(), 404);
    html(res, pages.restaurantPage({ base: baseUrl(req), menu: m }));
  });

  // ---------- Restaurant side (password) ----------
  app.get('/login', (req, res) => {
    if (isStaff(req)) return res.redirect(303, safeNext(req.query.next));
    html(res, pages.loginPage({ next: safeNext(req.query.next), locked: lockedForEveryone() }));
  });
  app.post('/login', (req, res) => {
    const next = safeNext(req.body?.next);
    if (lockedForEveryone()) return html(res, pages.loginPage({ next, locked: true }), 503);
    const ipHash = hashIp(clientIp(req));
    if (tooManyTries(ipHash)) return html(res, pages.loginPage({ next, error: 'Too many wrong tries. Please wait 15 minutes.' }), 429);
    if (!passwordMatches(req.body?.password)) {
      noteWrongTry(ipHash);
      return html(res, pages.loginPage({ next, error: 'That password is not right.' }), 401);
    }
    res.set('Set-Cookie', loginCookie(isHttps(req)));
    res.redirect(303, next);
  });
  app.post('/logout', (req, res) => {
    res.set('Set-Cookie', logoutCookie(isHttps(req)));
    res.redirect(303, '/');
  });
  app.get('/orders', staffOnly, async (_req, res) => html(res, pages.ordersPage({ orders: await listOrders(), menus: allMenus() })));
  app.get('/r/:id/orders', staffOnly, async (req, res) => {
    if (!loadMenu(req.params.id)) return html(res, pages.notFoundPage(), 404);
    html(res, pages.ordersPage({ orders: await listOrders({ restaurantId: req.params.id }), menus: allMenus(), restaurantId: req.params.id }));
  });
  app.get('/signups', staffOnly, async (_req, res) => html(res, pages.signupsPage({ signups: await listSignups() })));
  app.get('/api/orders', staffOnly, async (req, res) => res.json(await listOrders({ restaurantId: req.query.restaurant ? String(req.query.restaurant) : null })));
  app.post('/api/orders/:number/status', staffOnly, async (req, res) => {
    const allowed = ['awaiting_payment', 'paid', 'ready', 'collected', 'cancelled'];
    if (!allowed.includes(req.body?.status)) return res.status(400).json({ error: 'bad status' });
    const o = await setStatus(req.params.number, req.body.status);
    if (!o) return res.status(404).json({ error: 'not found' });
    res.json(o);
  });

  app.get('/health', (_req, res) => res.json({ ok: true, storage: storageMode(), restaurants: allMenus().length, password_set: !lockedForEveryone() }));

  // ---------- MCP over HTTP. Stateless: every request gets a fresh server. ----------
  app.post('/mcp', async (req, res) => {
    const server = buildMcpServer({ ipHash: hashIp(clientIp(req)), base: baseUrl(req) });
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

  app.use((req, res) => (req.accepts(['html', 'json']) === 'html' ? html(res, pages.notFoundPage(), 404) : res.status(404).json({ error: 'not found' })));

  // Last stop for errors: log a cleaned message, never show internals.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error('Error:', redact(err?.stack || err?.message || err));
    if (!res.headersSent) res.status(500).json({ error: 'Something went wrong. Please try again.' });
  });

  return app;
}
