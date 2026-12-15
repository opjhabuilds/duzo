// Order store.
// If DATABASE_URL (or POSTGRES_URL) is set, orders are saved in Postgres (Neon on Vercel).
// If not, orders live in memory (and a small file when the disk allows). Good enough for a local demo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dbUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || '';

// ---------- Postgres backend ----------
let pool = null;
let ready = null;

async function db() {
  if (!pool) {
    const { default: pg } = await import('pg');
    const url = dbUrl();
    const local = /localhost|127\.0\.0\.1|host=\//.test(url);
    pool = new pg.Pool({ connectionString: url, max: 3, ssl: local ? false : { rejectUnauthorized: false } });
  }
  if (!ready) {
    ready = pool.query(`
      CREATE TABLE IF NOT EXISTS duzo_orders (
        id BIGSERIAL PRIMARY KEY,
        order_number TEXT UNIQUE NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        status TEXT NOT NULL DEFAULT 'awaiting_payment',
        restaurant_id TEXT,
        customer_name TEXT,
        fulfilment TEXT,
        lines JSONB NOT NULL,
        total NUMERIC(10,2) NOT NULL,
        currency TEXT NOT NULL DEFAULT 'INR',
        ip_hash TEXT
      );
      CREATE INDEX IF NOT EXISTS duzo_orders_created_idx ON duzo_orders (created_at);
    `).catch((e) => { ready = null; throw e; });
  }
  await ready;
  return pool;
}

const fromRow = (r) => ({
  order_number: r.order_number,
  created_at: new Date(r.created_at).toISOString(),
  status: r.status,
  restaurant_id: r.restaurant_id,
  customer_name: r.customer_name,
  fulfilment: r.fulfilment,
  lines: r.lines,
  total: Number(r.total),
  currency: r.currency,
});

// ---------- Memory backend ----------
const here = path.dirname(fileURLToPath(import.meta.url));
const FILE = () => process.env.ORDERS_FILE || path.join(here, '..', 'data', 'orders.json');
let mem = null;

function memLoad() {
  if (mem) return mem;
  try { mem = JSON.parse(fs.readFileSync(FILE(), 'utf8')); } catch { mem = []; }
  return mem;
}
function memSave() {
  try {
    fs.mkdirSync(path.dirname(FILE()), { recursive: true });
    fs.writeFileSync(FILE(), JSON.stringify(mem, null, 2));
  } catch { /* read-only disk: keep in memory only */ }
}

// ---------- Public functions ----------
export function storageMode() {
  return dbUrl() ? 'database' : 'memory';
}

export async function addOrder(order) {
  if (dbUrl()) {
    const p = await db();
    const { rows } = await p.query(
      `WITH n AS (SELECT nextval(pg_get_serial_sequence('duzo_orders','id')) AS id)
       INSERT INTO duzo_orders (id, order_number, restaurant_id, customer_name, fulfilment, lines, total, currency, ip_hash)
       SELECT n.id, 'DZ-' || lpad(n.id::text, 4, '0'), $1, $2, $3, $4, $5, $6, $7 FROM n
       RETURNING *`,
      [order.restaurant_id, order.customer_name, order.fulfilment, JSON.stringify(order.lines), order.total, order.currency, order.ip_hash || null]
    );
    return fromRow(rows[0]);
  }
  const list = memLoad();
  const { ip_hash, ...rest } = order;
  const full = {
    order_number: 'DZ-' + String(list.length + 1).padStart(4, '0'),
    created_at: new Date().toISOString(),
    status: 'awaiting_payment',
    ...rest,
    _ip: ip_hash || null,
  };
  list.push(full);
  memSave();
  const { _ip, ...shown } = full;
  return shown;
}

export async function listOrders(limit = 100) {
  if (dbUrl()) {
    const p = await db();
    const { rows } = await p.query('SELECT * FROM duzo_orders ORDER BY id DESC LIMIT $1', [limit]);
    return rows.map(fromRow);
  }
  return [...memLoad()].reverse().slice(0, limit).map(({ _ip, ...o }) => o);
}

export async function setStatus(orderNumber, status) {
  if (dbUrl()) {
    const p = await db();
    const { rows } = await p.query('UPDATE duzo_orders SET status = $1 WHERE order_number = $2 RETURNING *', [status, orderNumber]);
    return rows[0] ? fromRow(rows[0]) : null;
  }
  const o = memLoad().find((x) => x.order_number === orderNumber);
  if (!o) return null;
  o.status = status;
  memSave();
  const { _ip, ...shown } = o;
  return shown;
}

// How many orders since a time, all visitors or one visitor.
export async function countOrdersSince(sinceMs, ipHash = null) {
  const since = new Date(sinceMs);
  if (dbUrl()) {
    const p = await db();
    const { rows } = ipHash
      ? await p.query('SELECT count(*)::int AS n FROM duzo_orders WHERE created_at >= $1 AND ip_hash = $2', [since, ipHash])
      : await p.query('SELECT count(*)::int AS n FROM duzo_orders WHERE created_at >= $1', [since]);
    return rows[0].n;
  }
  return memLoad().filter((o) => new Date(o.created_at) >= since && (!ipHash || o._ip === ipHash)).length;
}

export async function closeStore() {
  if (pool) await pool.end();
  pool = null;
  ready = null;
}
