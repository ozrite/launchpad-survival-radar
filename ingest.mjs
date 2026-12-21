#!/usr/bin/env node
/**
 * ingest — pull Solana pool creation history from Coingecko's onchain megafilter.
 *
 * The megafilter is sorted newest-pool-first and is the relevant population (it excludes the
 * unstaked dust). We walk it until the cutoff age and keep one compact record per pool. The
 * current `reserve_usd` is snapshotted in the same pass, which is what the survival metric needs:
 * a pool is "alive" if it was created >= N days ago and still holds liquidity today.
 *
 * Resumable: the cursor is the next page. Reruns continue from it; seen pools are skipped.
 *
 *   node projects/long-tail/ingest.mjs --days 3
 *   node projects/long-tail/ingest.mjs --days 32 --pages 120000
 *
 * Output: projects/long-tail/data/pools-solana.jsonl (append-only)
 */
import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { loadEnv, cg, stats } from './lib/cg.mjs';

loadEnv();
const { values: a } = parseArgs({
  options: {
    days: { type: 'string', default: '32' },
    pages: { type: 'string', default: '2000' },
    network: { type: 'string', default: 'solana' },
    workers: { type: 'string', default: '2' },
    fresh: { type: 'boolean', default: false },
  },
});
const DAYS = Number(a.days);
const PAGES = Number(a.pages);
const NET = a.network;
const WORKERS = Math.max(1, Math.min(4, Number(a.workers)));
const DIR = new URL('./data/', import.meta.url);
fs.mkdirSync(DIR, { recursive: true });
const OUT = new URL(`pools-${NET}.jsonl`, DIR);
const cursorFile = new URL(`cursor-${NET}.json`, DIR);
if (a.fresh) for (const f of [OUT, cursorFile]) fs.rmSync(f, { force: true });

const cutoff = Date.now() - DAYS * 86400_000;
const seen = new Set();
if (fs.existsSync(OUT)) {
  for (const line of fs.readFileSync(OUT, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t) continue;
    try { seen.add(JSON.parse(t).pool); } catch { /* torn line */ }
  }
}
let startPage = 1;
if (fs.existsSync(cursorFile)) {
  try { startPage = Math.max(1, JSON.parse(fs.readFileSync(cursorFile, 'utf8')).nextPage || 1); } catch { /* ignore */ }
}

const num = (v) => (v == null ? null : Number(v));
let kept = 0;
let pagesDone = 0;
let exhausted = false;

/** One page -> records, or null when past the cutoff. */
async function pull(page) {
  const r = await cg('/onchain/pools/megafilter', { networks: NET, sort: 'pool_created_at_desc', page });
  if (!r.ok) return r.status === 404 ? [] : null;
  const data = r.body?.data || [];
  if (!data.length) return [];
  const rows = [];
  let pastCutoff = false;
  for (const d of data) {
    const createdMs = Date.parse(d.attributes?.pool_created_at);
    if (Number.isFinite(createdMs) && createdMs < cutoff) { pastCutoff = true; continue; }
    const pool = d.attributes?.address;
    if (!pool || seen.has(pool)) continue;
    seen.add(pool);
    const tx = d.attributes?.transactions?.h24 || {};
    rows.push({
      pool,
      name: d.attributes?.name,
      dex: d.relationships?.dex?.data?.id || null,
      base_token: d.relationships?.base_token?.data?.id || null,
      base_symbol: d.attributes?.name?.split('/')?.[0]?.trim() || null,
      created_at: d.attributes?.pool_created_at,
      created_ms: createdMs,
      reserve_usd: num(d.attributes?.reserve_in_usd),
      vol_h24: num(d.attributes?.volume_usd?.h24),
      buys_h24: num(tx.buys), sells_h24: num(tx.sells), buyers_h24: num(tx.buyers),
      fdv_usd: num(d.attributes?.fdv_usd),
      mcap_usd: num(d.attributes?.market_cap_usd),
      chg_h24: num(d.attributes?.price_change_percentage?.h24),
      price_usd: num(d.attributes?.base_token_price_usd),
      at: new Date().toISOString(),
    });
  }
  return pastCutoff ? { rows, stop: true } : { rows };
}

/** Fetch pages in parallel batches; abort the batch frontier once the cutoff is crossed. */
async function runBatches() {
  let page = startPage;
  const last = startPage + PAGES;
  while (page < last && !exhausted) {
    const batch = [];
    for (let i = 0; i < WORKERS && page + i < last; i++) batch.push(page + i);
    const got = await Promise.all(batch.map((p) => pull(p).catch(() => null)));
    const rows = [];
    let firstFail = -1;
    for (let i = 0; i < got.length; i++) {
      const g = got[i];
      if (g === null) { if (firstFail < 0) firstFail = batch[i]; continue; }
      if (Array.isArray(g)) continue;
      rows.push(...(g.rows || []));
      if (g.stop) exhausted = true;
    }
    if (rows.length) {
      fs.appendFileSync(OUT, rows.map((b) => JSON.stringify(b)).join('\n') + '\n');
      kept += rows.length;
    }
    pagesDone += batch.length;
    if (firstFail >= 0) {
      // a page stayed unreadable after retries — hold the cursor there so nothing is skipped
      page = firstFail;
      fs.writeFileSync(cursorFile, JSON.stringify({ nextPage: page, cutoffDays: DAYS, updated: new Date().toISOString() }));
      process.stderr.write(`page ${firstFail} unreadable after retries — cursor held at ${page}\n`);
      break;
    }
    page += batch.length;
    fs.writeFileSync(cursorFile, JSON.stringify({ nextPage: page, cutoffDays: DAYS, updated: new Date().toISOString() }));
    if (pagesDone % 50 === 0 || exhausted) process.stderr.write(`${pagesDone}p +${kept} total ${seen.size}${exhausted ? ' (cutoff)' : ''}\n`);
  }
}

await runBatches();
process.stderr.write(`done: kept ${kept}, pools ${seen.size}, pages ${pagesDone}, api ${JSON.stringify(stats())}\n`);
