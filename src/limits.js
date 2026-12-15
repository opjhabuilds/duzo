// Limits so a public demo cannot be flooded with fake orders.
// Change them with ORDER_LIMIT_PER_HOUR and ORDER_LIMIT_PER_DAY if needed.
import crypto from 'node:crypto';
import { countOrdersSince } from './store.js';

const HOUR = 60 * 60 * 1000;

export function hashIp(ip) {
  // We never store the raw address, only a short one-way fingerprint of it.
  const salt = process.env.IP_SALT || 'duzo-demo';
  return crypto.createHash('sha256').update(salt + '|' + (ip || 'unknown')).digest('hex').slice(0, 16);
}

export function clientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.socket?.remoteAddress || 'unknown';
}

export async function checkOrderLimits(ipHash) {
  const perHour = Number(process.env.ORDER_LIMIT_PER_HOUR || 20);
  const perDay = Number(process.env.ORDER_LIMIT_PER_DAY || 200);
  const now = Date.now();
  if ((await countOrdersSince(now - HOUR, ipHash)) >= perHour) {
    return `Too many orders from you in the last hour (limit ${perHour}). Please try again later.`;
  }
  if ((await countOrdersSince(now - 24 * HOUR)) >= perDay) {
    return `This demo has reached its limit of ${perDay} orders in 24 hours. Please try again tomorrow.`;
  }
  return null;
}
