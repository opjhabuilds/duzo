// Checks that the order limit stops a flood. Run: npm test
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.ORDERS_FILE = path.join(os.tmpdir(), 'duzo-limit-orders.json');
process.env.ORDER_LIMIT_PER_HOUR = '2';
// The limit test always runs in memory, so it never touches a real database.
delete process.env.DATABASE_URL;
delete process.env.POSTGRES_URL;
try { fs.unlinkSync(process.env.ORDERS_FILE); } catch {}

const { createApp } = await import('../src/http.js');
const { closeStore } = await import('../src/store.js');
const server = createApp().listen(0);
const client = new Client({ name: 'limit-test', version: '0.0.1' });
await client.connect(new StreamableHTTPClientTransport(new URL(`http://localhost:${server.address().port}/mcp`)));

const order = async () => JSON.parse((await client.callTool({ name: 'place_order', arguments: { items: [{ item_id: 'dal-tadka', quantity: 1 }] } })).content[0].text);
assert.equal((await order()).ok, true);
assert.equal((await order()).ok, true);
const third = await order();
assert.equal(third.ok, false);
assert.match(third.error, /Too many orders/);

console.log('LIMIT CHECK PASSED');
await client.close();
server.close();
await closeStore();
