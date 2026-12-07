import { createHash, timingSafeEqual } from 'crypto';

export const COOKIE = 'gym_host';
export const token = (s) => createHash('sha256').update(`gym-host:${s}`).digest('hex');
export const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
