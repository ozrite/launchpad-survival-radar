import fs from 'node:fs';

/** Load .env from the repo root without printing secrets. */
export function loadEnv(root = new URL('../../../.env', import.meta.url)) {
  const p = root instanceof URL ? root : new URL(root);
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const BASE = () => process.env.CG_BASE || 'https://pro-api.coingecko.com/api/v3';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let calls = 0;
let minGap = 110; // ms sleep before each call, per worker; workers dominate throughput

/** GET with retry, 429 backoff and a request counter. */
export async function cg(path, params = {}, { tries = 5 } = {}) {
  const KEY = process.env.CG_API_KEY;
  if (!KEY) throw new Error('CG_API_KEY missing — load .env first');
  const url = new URL(BASE() + path);
  for (const [k, v] of Object.entries(params)) if (v !== undefined) url.searchParams.set(k, String(v));
  let last;
  for (let i = 0; i < tries; i++) {
    await sleep(minGap);
    calls++;
    const t0 = Date.now();
    try {
      const r = await fetch(url, { headers: { 'x-cg-pro-api-key': KEY, accept: 'application/json' }, signal: AbortSignal.timeout(30_000) });
      const ms = Date.now() - t0; void ms;
      // keep well clear of the rate limit
      if (r.status === 429) { await sleep(2000 * (i + 1)); last = '429'; continue; }
      if (r.status === 404) return { ok: false, status: 404, body: null };
      if (!r.ok) { last = r.status; await sleep(600 * (i + 1)); continue; }
      return { ok: true, status: r.status, body: await r.json() };
    } catch (e) {
      last = e.message;
      await sleep(800 * (i + 1));
    }
  }
  return { ok: false, status: last, body: null };
}

export const stats = () => ({ calls, minGap });
