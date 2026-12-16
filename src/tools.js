// The Duzo tools. The MCP server and the web pages both call these.
import { allMenus, loadMenu, toPaise, rupeesText, upiLink, DEFAULT_RESTAURANT } from './menu.js';
import { findRestaurants } from './registry.js';
import { addOrder } from './store.js';
import { checkOrderLimits } from './limits.js';

const unknown = (id) => ({
  ok: false,
  error: `Unknown restaurant: ${id}. Use find_restaurants to see the ids.`,
  restaurant_ids: allMenus().map((m) => m.restaurant.id),
});

export function find(args = {}, base = '') {
  const results = findRestaurants(args, base);
  return {
    count: results.length,
    note: 'All restaurants on this demo server are made-up samples. Orders are real records but no food is made and the UPI IDs are fake.',
    restaurants: results,
  };
}

export function getMenu(restaurantId = DEFAULT_RESTAURANT) {
  const m = loadMenu(restaurantId);
  if (!m) return unknown(restaurantId);
  return {
    spec: m.spec,
    restaurant: m.restaurant,
    currency: m.currency,
    fulfilment: m.fulfilment,
    terms: m.terms,
    items: m.items,
  };
}

export function checkAvailability(itemIds, restaurantId = DEFAULT_RESTAURANT) {
  const m = loadMenu(restaurantId);
  if (!m) return unknown(restaurantId);
  return itemIds.map((id) => {
    const it = m.items.find((x) => x.id === id);
    if (!it) return { item_id: id, found: false, available: false };
    return { item_id: id, found: true, name: it.name, available: it.available, price: it.price, currency: 'INR' };
  });
}

export async function placeOrder({ restaurant_id, items, customer_name, fulfilment }, ctx = {}) {
  const m = loadMenu(restaurant_id || DEFAULT_RESTAURANT);
  if (!m) return unknown(restaurant_id);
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
    restaurant: { id: m.restaurant.id, name: m.restaurant.name, sample: Boolean(m.restaurant.sample) },
    status: order.status,
    fulfilment: mode,
    lines,
    total: rupeesText(total),
    currency: 'INR',
    upi_payment_link: upiLink(m, order.order_number, total),
    pay_to: m.payment.upi_id,
    terms: m.terms.statement,
    note: m.restaurant.sample
      ? 'This is a made-up sample restaurant. Do not pay: the UPI ID is fake. In a real restaurant, payment goes straight to the restaurant and the restaurant confirms it by hand in this version.'
      : 'Payment goes straight to the restaurant. The restaurant confirms it by hand in this version.',
  };
}
