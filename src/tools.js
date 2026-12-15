// The three Duzo tools. The MCP server and the plain web API both call these.
import { loadMenu, toPaise, rupeesText, upiLink } from './menu.js';
import { addOrder } from './store.js';
import { checkOrderLimits } from './limits.js';

export function getMenu() {
  const m = loadMenu();
  return {
    spec: m.spec,
    restaurant: m.restaurant,
    currency: m.currency,
    fulfilment: m.fulfilment,
    terms: m.terms,
    items: m.items,
  };
}

export function checkAvailability(itemIds) {
  const m = loadMenu();
  return itemIds.map((id) => {
    const it = m.items.find((x) => x.id === id);
    if (!it) return { item_id: id, found: false, available: false };
    return { item_id: id, found: true, name: it.name, available: it.available, price: it.price, currency: 'INR' };
  });
}

export async function placeOrder({ items, customer_name, fulfilment }, ctx = {}) {
  const m = loadMenu();
  const mode = fulfilment || 'pickup';
  if (!m.fulfilment.includes(mode)) {
    return { ok: false, error: `This restaurant only offers: ${m.fulfilment.join(', ')}.` };
  }
  const lines = [];
  let total = 0;
  for (const row of items) {
    const it = m.items.find((x) => x.id === row.item_id);
    if (!it) return { ok: false, error: `Unknown item: ${row.item_id}` };
    if (!it.available) return { ok: false, error: `${it.name} is not available right now.` };
    const cost = toPaise(it.price) * row.quantity;
    total += cost;
    lines.push({ item_id: it.id, name: it.name, quantity: row.quantity, unit_price: it.price, line_total: cost / 100 });
  }
  const limitMessage = await checkOrderLimits(ctx.ipHash || null);
  if (limitMessage) return { ok: false, error: limitMessage };

  const order = await addOrder({
    restaurant_id: m.restaurant.id,
    customer_name: (customer_name || 'Guest').slice(0, 60),
    fulfilment: mode,
    lines,
    total: total / 100,
    currency: 'INR',
    ip_hash: ctx.ipHash || null,
  });
  return {
    ok: true,
    order_number: order.order_number,
    status: order.status,
    fulfilment: mode,
    lines,
    total: rupeesText(total),
    currency: 'INR',
    upi_payment_link: upiLink(m, order.order_number, total),
    pay_to: m.payment.upi_id,
    terms: m.terms.statement,
    note: 'Payment goes straight to the restaurant. The restaurant confirms it by hand in this version.',
  };
}
