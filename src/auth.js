// A simple password for the restaurant side (order lists, status buttons, sign-ups).
// The password lives only in the ORDERS_PASSWORD setting on the host, never in this code.
// With no password set: open on a laptop, locked for everyone on Vercel.
import crypto from 'node:crypto';

const COOKIE = 'duzo_staff';
const pw = () => process.env.ORDERS_PASSWORD || '';
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();

export function passwordSet() {
  return Boolean(pw());
}

export function lockedForEveryone() {
  return !pw() && Boolean(process.env.VERCEL);
}

function token() {
  return crypto.createHmac('sha256', pw()).update('duzo-staff-v1').digest('hex');
}

function readCookie(req, name) {
  const all = String(req.headers.cookie || '').split(';');
  for (const part of all) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return '';
}

export function isStaff(req) {
  if (!pw()) return !process.env.VERCEL;
  const got = Buffer.from(readCookie(req, COOKIE));
  const want = Buffer.from(token());
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}

export function passwordMatches(given) {
  if (!pw()) return false;
  return crypto.timingSafeEqual(sha(given || ''), sha(pw()));
}

export function loginCookie(secure) {
  return `${COOKIE}=${token()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=43200${secure ? '; Secure' : ''}`;
}

export function logoutCookie(secure) {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? '; Secure' : ''}`;
}

// At most 10 wrong passwords per visitor in 15 minutes (per server instance).
const tries = new Map();
export function tooManyTries(ipHash) {
  const now = Date.now();
  const list = (tries.get(ipHash) || []).filter((t) => now - t < 15 * 60 * 1000);
  tries.set(ipHash, list);
  return list.length >= 10;
}
export function noteWrongTry(ipHash) {
  const list = tries.get(ipHash) || [];
  list.push(Date.now());
  tries.set(ipHash, list);
}

// Only allow going back to a page on this site after logging in.
export function safeNext(next) {
  const n = String(next || '');
  return n.startsWith('/') && !n.startsWith('//') && !n.includes('\\') ? n : '/orders';
}
