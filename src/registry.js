// The open registry: one list of every restaurant this server knows, so agents can find them.
import { allMenus, loadMenu } from './menu.js';

const IST_OFFSET_MIN = 330;

// "11:00-23:00 daily" -> open or not at this moment, in India time.
// A closing time earlier than the opening time means the restaurant closes after midnight.
export function openNow(hours, now = new Date()) {
  const m = /^(\d\d):(\d\d)-(\d\d):(\d\d)/.exec(hours || '');
  if (!m) return null;
  const open = Number(m[1]) * 60 + Number(m[2]);
  const close = Number(m[3]) * 60 + Number(m[4]);
  const t = (now.getUTCHours() * 60 + now.getUTCMinutes() + IST_OFFSET_MIN) % 1440;
  return close > open ? t >= open && t < close : t >= open || t < close;
}

export function summary(menu, base = '', now = new Date()) {
  const r = menu.restaurant;
  return {
    id: r.id,
    name: r.name,
    sample: Boolean(r.sample),
    area: r.area || null,
    city: r.city,
    pincode: r.pincode,
    cuisine: r.cuisine || [],
    hours: r.hours || null,
    open_now: openNow(r.hours, now),
    fulfilment: menu.fulfilment,
    veg_only: menu.items.every((i) => i.diet === 'veg'),
    dishes: menu.items.length,
    dishes_available: menu.items.filter((i) => i.available).length,
    commission: menu.terms.commission,
    menu_url: `${base}/r/${r.id}/menu.json`,
    page_url: `${base}/r/${r.id}`,
  };
}

const has = (hay, needle) => String(hay || '').toLowerCase().includes(String(needle).toLowerCase().trim());

export function findRestaurants({ query, area, cuisine, veg_only, open_now } = {}, base = '', now = new Date()) {
  return allMenus()
    .filter((m) => {
      const r = m.restaurant;
      if (area && !has(r.area, area) && !has(r.pincode, area)) return false;
      if (cuisine && !(r.cuisine || []).some((c) => has(c, cuisine))) return false;
      if (veg_only && !m.items.every((i) => i.diet === 'veg')) return false;
      if (open_now && openNow(r.hours, now) === false) return false;
      if (query) {
        const words = String(query).toLowerCase().split(/\s+/).filter((w) => w.length > 1);
        const text = [r.name, r.area, r.pincode, ...(r.cuisine || []), ...m.items.map((i) => i.name)].join(' ').toLowerCase();
        if (words.length && !words.some((w) => text.includes(w))) return false;
      }
      return true;
    })
    .map((m) => summary(m, base, now));
}

export function registry(base = '') {
  return {
    spec: 'duzo-registry/0.1',
    note: 'Every restaurant listed here is a made-up sample for the demo. No real restaurant is on Duzo yet.',
    mcp_endpoint: `${base}/mcp`,
    restaurants: allMenus().map((m) => summary(m, base)),
  };
}

export function restaurantExists(id) {
  return Boolean(loadMenu(id));
}
