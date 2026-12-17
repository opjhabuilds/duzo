// Starts the server and talks to it like an AI agent would, then checks the restaurant side. Run: npm test
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.ORDERS_FILE = path.join(os.tmpdir(), 'duzo-test-orders.json');
process.env.ORDERS_PASSWORD = 'test-password-123';
// Never write test orders into a real hosted database: only a local one, or memory.
const dbu = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
if (dbu && !/localhost|127\.0\.0\.1|host=\//.test(dbu)) { delete process.env.DATABASE_URL; delete process.env.POSTGRES_URL; }
try { fs.unlinkSync(process.env.ORDERS_FILE); } catch {}

const { createApp } = await import('../src/http.js');
const { closeStore, storageMode } = await import('../src/store.js');
console.log('Storage mode:', storageMode());
const server = createApp().listen(0);
const base = `http://localhost:${server.address().port}`;
const client = new Client({ name: 'smoke-test', version: '0.0.1' });
await client.connect(new StreamableHTTPClientTransport(new URL(base + '/mcp')));
const call = async (name, args = {}) => JSON.parse((await client.callTool({ name, arguments: args })).content[0].text);

// Four tools.
const tools = (await client.listTools()).tools.map((t) => t.name).sort();
assert.deepEqual(tools, ['check_availability', 'find_restaurants', 'get_menu', 'place_order']);

// Find restaurants.
const all = await call('find_restaurants');
assert.equal(all.count, 4);
assert.ok(all.restaurants.every((r) => r.sample === true));
const kandivali = await call('find_restaurants', { area: 'Kandivali', veg_only: true });
assert.deepEqual(kandivali.restaurants.map((r) => r.id), ['sample-udupi-cafe']);
const biryani = await call('find_restaurants', { query: 'biryani' });
assert.deepEqual(biryani.restaurants.map((r) => r.id), ['sample-biryani-co']);
assert.ok(biryani.restaurants[0].menu_url.endsWith('/r/sample-biryani-co/menu.json'));

// v0.1 calls with no restaurant id still go to Sample Kitchen (keeps the S03 video true).
const menu = await call('get_menu');
assert.equal(menu.restaurant.id, 'sample-kitchen');
assert.equal(menu.currency, 'INR');
const avail = await call('check_availability', { item_ids: ['veg-thali', 'gulab-jamun', 'nope'] });
assert.equal(avail[0].available, true);
assert.equal(avail[1].available, false);
assert.equal(avail[2].found, false);
assert.equal((await call('place_order', { items: [{ item_id: 'gulab-jamun', quantity: 1 }] })).ok, false);
const order = await call('place_order', { items: [{ item_id: 'veg-thali', quantity: 2 }, { item_id: 'butter-naan', quantity: 1 }], customer_name: 'Test' });
assert.equal(order.ok, true);
const first = order.order_number;
assert.match(first, /^DZ-\d{4,}$/);
const numAfter = (n) => 'DZ-' + String(Number(n.slice(3)) + 1).padStart(4, '0');
assert.equal(order.total, '400.00');
assert.ok(order.upi_payment_link.startsWith('upi://pay?pa=samplekitchen@examplebank'));
assert.ok(order.upi_payment_link.includes('am=400.00'));
assert.match(order.note, /Do not pay/);

// A second restaurant.
const udupiMenu = await call('get_menu', { restaurant_id: 'sample-udupi-cafe' });
assert.equal(udupiMenu.restaurant.name, 'Sample Udupi Cafe');
const o2 = await call('place_order', { restaurant_id: 'sample-udupi-cafe', items: [{ item_id: 'masala-dosa', quantity: 2 }, { item_id: 'filter-coffee', quantity: 2 }], customer_name: 'Test' });
assert.equal(o2.ok, true);
const second = o2.order_number;
assert.equal(second, numAfter(first));
assert.equal(o2.total, '310.00');
assert.ok(o2.upi_payment_link.includes('pa=sampleudupi@examplebank'));
assert.equal((await call('get_menu', { restaurant_id: 'no-such-place' })).ok, false);

// Open data.
const reg = await (await fetch(base + '/registry.json')).json();
assert.equal(reg.restaurants.length, 4);
assert.equal(reg.mcp_endpoint, base + '/mcp');
assert.equal((await (await fetch(base + '/r/sample-bakehouse/menu.json')).json()).restaurant.id, 'sample-bakehouse');
assert.equal((await (await fetch(base + '/menu.json')).json()).restaurant.id, 'sample-kitchen');
assert.equal((await (await fetch(base + '/.well-known/duzo.json')).json()).mcp_endpoint, base + '/mcp');
assert.match(await (await fetch(base + '/llms.txt')).text(), /find_restaurants/);

// Restaurant side is locked without the password.
let r = await fetch(base + '/orders', { redirect: 'manual' });
assert.equal(r.status, 303);
assert.match(r.headers.get('location'), /^\/login\?next=/);
assert.equal((await fetch(base + '/api/orders')).status, 401);
assert.equal((await fetch(base + '/api/orders/DZ-0001/status', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status: 'paid' }) })).status, 401);
assert.equal((await fetch(base + '/signups', { redirect: 'manual' })).status, 303);
r = await fetch(base + '/login', { method: 'POST', redirect: 'manual', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=wrong&next=/orders' });
assert.equal(r.status, 401);
r = await fetch(base + '/login', { method: 'POST', redirect: 'manual', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=test-password-123&next=//evil.example' });
assert.equal(r.status, 303);
assert.equal(r.headers.get('location'), '/orders');
const cookie = r.headers.get('set-cookie').split(';')[0];
assert.match(r.headers.get('set-cookie'), /HttpOnly/);
const auth = { headers: { cookie } };

const list = await (await fetch(base + '/api/orders', auth)).json();
assert.ok(list.some((o) => o.order_number === first) && list.some((o) => o.order_number === second));
const udupiOnly = await (await fetch(base + '/api/orders?restaurant=sample-udupi-cafe', auth)).json();
assert.ok(udupiOnly.length >= 1 && udupiOnly.every((o) => o.restaurant_id === 'sample-udupi-cafe'));
assert.ok(udupiOnly.some((o) => o.order_number === second));
let page = await (await fetch(base + '/orders', auth)).text();
assert.ok(page.includes(first) && page.includes(second));
assert.ok(page.includes('<span class="pill st-awaiting_payment">awaiting payment</span>'));
const st = await fetch(base + '/api/orders/' + first + '/status', { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ status: 'paid' }) });
assert.equal((await st.json()).status, 'paid');
page = await (await fetch(base + '/r/sample-kitchen/orders', auth)).text();
assert.ok(page.includes('<span class="pill st-paid">paid</span>'));
assert.ok(!page.includes(second));

// Co-design sign-up form.
const form = (o) => ({ method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(o).toString() });
r = await fetch(base + '/join', form({ restaurant_name: 'Test Dhaba', contact_name: 'Test', contact: 'nope', consent: 'yes' }));
assert.equal(r.status, 400);
assert.match(await r.text(), /phone number or an email/);
r = await fetch(base + '/join', form({ restaurant_name: 'Test Dhaba', contact_name: 'Test Owner', contact: 'test@example.com', area: 'Malad', kind: 'Cloud kitchen', message: 'Hello', consent: 'yes' }));
assert.equal(r.status, 200);
assert.match(await r.text(), /Your details reached me/);
r = await fetch(base + '/join', form({ restaurant_name: 'Spam', contact_name: 'Spam', contact: 'a@b.co', consent: 'yes', website: 'http://spam' }));
assert.equal(r.status, 200);
const signups = await (await fetch(base + '/signups', auth)).text();
assert.ok(signups.includes('Test Dhaba') && !signups.includes('>Spam<'));

// Health and headers.
const health = await (await fetch(base + '/health')).json();
assert.equal(health.ok, true);
assert.equal(health.restaurants, 4);
const hdr = (await fetch(base + '/')).headers;
assert.equal(hdr.get('x-content-type-options'), 'nosniff');
assert.equal(hdr.get('x-powered-by'), null);

console.log('ALL CHECKS PASSED');
console.log('Sample UPI link:', order.upi_payment_link);
await client.close();
server.close();
await closeStore();
