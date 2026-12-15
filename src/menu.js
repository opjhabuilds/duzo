import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const MENU_FILE = process.env.MENU_FILE || path.join(here, '..', 'menus', 'sample-menu.json');

export function loadMenu() {
  // Read fresh each time so editing the file changes availability without a restart.
  return JSON.parse(fs.readFileSync(MENU_FILE, 'utf8'));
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
