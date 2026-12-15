// Starts the server and talks to it like an AI agent would. Run: npm test
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.ORDERS_FILE = path.join(os.tmpdir(), 'duzo-test-orders.json');
try { fs.unlinkSync(process.env.ORDERS_FILE); } catch {}

const { createApp } = await import('../src/http.js');
const { closeStore, storageMode } = await import('../src/store.js');
console.log('Storage mode:', storageMode());
const server = createApp().listen(0);
const base = `http://localhost:${server.address().port}`;
const client = new Client({ name: 'smoke-test', version: '0.0.1' });
await client.connect(new StreamableHTTPClientTransport(new URL(base + '/mcp')));

const tools = (await client.listTools()).tools.map((t) => t.name).sort();
assert.deepEqual(tools, ['check_availability', 'get_menu', 'place_order']);

const menu = JSON.parse((await client.callTool({ name: 'get_menu', arguments: {} })).content[0].text);
assert.equal(menu.currency, 'INR');
assert.ok(menu.items.length >= 5);

const avail = JSON.parse((await client.callTool({ name: 'check_availability', arguments: { item_ids: ['veg-thali', 'gulab-jamun', 'nope'] } })).content[0].text);
assert.equal(avail[0].available, true);
assert.equal(avail[1].available, false);
assert.equal(avail[2].found, false);

const bad = JSON.parse((await client.callTool({ name: 'place_order', arguments: { items: [{ item_id: 'gulab-jamun', quantity: 1 }] } })).content[0].text);
assert.equal(bad.ok, false);

const order = JSON.parse((await client.callTool({ name: 'place_order', arguments: { items: [{ item_id: 'veg-thali', quantity: 2 }, { item_id: 'butter-naan', quantity: 1 }], customer_name: 'Test' } })).content[0].text);
assert.equal(order.ok, true);
assert.equal(order.order_number, 'DZ-0001');
assert.equal(order.total, '400.00');
assert.ok(order.upi_payment_link.startsWith('upi://pay?pa=samplekitchen@examplebank'));
assert.ok(order.upi_payment_link.includes('am=400.00'));

const list = await (await fetch(base + '/api/orders')).json();
assert.ok(list.length >= 1);
assert.equal(list[0].order_number, 'DZ-0001');
const page = await (await fetch(base + '/orders')).text();
assert.ok(page.includes('DZ-0001'));
assert.ok(page.includes('<span class="pill st-awaiting_payment">awaiting payment</span>'));
const st = await fetch(base + '/api/orders/DZ-0001/status', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status: 'paid' }) });
assert.equal((await st.json()).status, 'paid');
const paidPage = await (await fetch(base + '/orders')).text();
assert.ok(paidPage.includes('<span class="pill st-paid">paid</span>'));

console.log('ALL CHECKS PASSED');
console.log('Sample UPI link:', order.upi_payment_link);
const health = await (await fetch(base + '/health')).json();
assert.equal(health.ok, true);
const hdr = (await fetch(base + '/')).headers;
assert.equal(hdr.get('x-content-type-options'), 'nosniff');
assert.equal(hdr.get('x-powered-by'), null);
await client.close();
server.close();
await closeStore();
