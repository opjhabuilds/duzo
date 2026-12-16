// Menu files. Each restaurant on this server has one JSON menu file in menus/.
// The list below is written out by hand so the hosting service bundles every file.
// To add a restaurant: add its file to menus/ and one line here.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const MENUS = [
  require('../menus/sample-menu.json'),
  require('../menus/sample-udupi-cafe.json'),
  require('../menus/sample-biryani-co.json'),
  require('../menus/sample-bakehouse.json'),
];

// The first restaurant answers calls that name no restaurant (how v0.1 worked).
export const DEFAULT_RESTAURANT = MENUS[0].restaurant.id;

export function allMenus() {
  return MENUS;
}

export function loadMenu(id = DEFAULT_RESTAURANT) {
  return MENUS.find((m) => m.restaurant.id === id) || null;
}

// Money is handled in paise (whole numbers) to avoid decimal bugs.
export function toPaise(rupees) {
  return Math.round(rupees * 100);
}

export function rupeesText(paise) {
  return (paise / 100).toFixed(2);
}

export function upiLink(menu, orderNumber, totalPaise) {
  const p = new URLSearchParams({
    pa: menu.payment.upi_id,
    pn: menu.payment.payee_name,
    am: rupeesText(totalPaise),
    cu: 'INR',
    tn: 'Order ' + orderNumber,
    tr: orderNumber,
  });
  // URLSearchParams writes spaces as "+". UPI apps want %20.
  return 'upi://pay?' + p.toString().replace(/\+/g, '%20').replace(/%40/g, '@');
}
