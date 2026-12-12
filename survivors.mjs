#!/usr/bin/env node
/**
 * survivors — the core metric: which Solana launchpads produce pools that are still alive?
 *
 * A pool is "alive" at horizon H if it was created at least H days ago and still holds at least
 * the liquidity threshold today. Survival = alive / created, per launchpad (dex) and per cohort day.
 * This answers "which factory is durable", not "what pumped".
 *
 *   node projects/long-tail/survivors.mjs --horizon 7 --min-usd 1000
 *   node projects/long-tail/survivors.mjs --horizon 7,30 --min-usd 1000,10000 --min-sample 25
 *
 * Output: projects/long-tail/data/survival.json  (consumed by the dashboard)
 */
import fs from 'node:fs';
import { parseArgs } from 'node:util';

const { values: a } = parseArgs({
  options: {
    horizon: { type: 'string', default: '7,30' },
    'min-usd': { type: 'string', default: '1000' },
    'min-sample': { type: 'string', default: '25' },
    file: { type: 'string', default: new URL('./data/pools-solana.jsonl', import.meta.url).pathname },
  },
});
const HORIZONS = a.horizon.split(',').map(Number).filter((n) => n > 0);
const THRESHOLDS = a['min-usd'].split(',').map(Number).filter((n) => n > 0);
const MIN_SAMPLE = Number(a['min-sample']);
const NOW = Date.now();
const DAY = 86400_000;

const raw = fs.readFileSync(a.file, 'utf8').split('\n');
const pools = [];
let torn = 0;
for (const line of raw) {
  const t = line.trim();
  if (!t) continue;
  try { pools.push(JSON.parse(t)); } catch { torn++; }
}

/** Median of a numeric list. */
const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** Build the per-dex survival table for one horizon/threshold pair. */
function table(horizonDays, minUsd) {
  const cutoff = NOW - horizonDays * DAY;
  const byDex = new Map();
  for (const p of pools) {
    if (!p.dex || !Number.isFinite(p.created_ms) || p.created_ms > cutoff) continue;
    const d = byDex.get(p.dex) || { dex: p.dex, created: 0, alive: 0, survivors: [], vol: 0, buyers: 0, top: [], days: new Map() };
    d.created++;
    const liq = p.reserve_usd ?? 0;
    const day = new Date(p.created_ms).toISOString().slice(0, 10);
    const dayRow = d.days.get(day) || { day, created: 0, alive: 0 };
    dayRow.created++;
    if (liq >= minUsd) { d.alive++; d.survivors.push(liq); d.top.push({ symbol: p.base_symbol, name: p.name, pool: p.pool, usd: liq }); dayRow.alive++; }
    d.days.set(day, dayRow);
    d.vol += p.vol_h24 ?? 0;
    d.buyers += p.buyers_h24 ?? 0;
    byDex.set(p.dex, d);
  }
  const rows = [...byDex.values()].map((d) => ({
    dex: d.dex,
    created: d.created,
    alive: d.alive,
    survival_pct: d.created ? +((100 * d.alive) / d.created).toFixed(2) : 0,
    median_alive_usd: median(d.survivors),
    median_vol_h24: d.created ? +(d.vol / d.created).toFixed(0) : 0,
    top_alive: d.top.sort((x, y) => y.usd - x.usd).slice(0, 8),
    cohort: [...d.days.values()]
      .sort((x, y) => x.day.localeCompare(y.day))
      .slice(-10)
      .map((c) => ({ day: c.day, created: c.created, survival_pct: c.created ? +((100 * c.alive) / c.created).toFixed(1) : 0 })),
    trusted: d.created >= MIN_SAMPLE,
  }));
  rows.sort((x, y) => (Number(y.trusted) - Number(x.trusted)) || y.survival_pct - x.survival_pct);
  return rows;
}

/** Daily cohort trend for one horizon/threshold pair. */
function cohorts(horizonDays, minUsd) {
  const cutoff = NOW - horizonDays * DAY;
  const byDay = new Map();
  for (const p of pools) {
    if (!Number.isFinite(p.created_ms) || p.created_ms > cutoff) continue;
    const day = new Date(p.created_ms).toISOString().slice(0, 10);
    const d = byDay.get(day) || { day, created: 0, alive: 0 };
    d.created++;
    if ((p.reserve_usd ?? 0) >= minUsd) d.alive++;
    byDay.set(day, d);
  }
  return [...byDay.values()]
    .map((d) => ({ ...d, survival_pct: d.created ? +((100 * d.alive) / d.created).toFixed(2) : 0 }))
    .sort((x, y) => x.day.localeCompare(y.day));
}

/** Overall system health: what share of all pools ever created is still alive today. */
function overall() {
  const total = pools.length;
  const withLiq = { 0: total, 100: 0, 1000: 0, 10000: 0, 100000: 0 };
  let zero = 0;
  for (const p of pools) {
    const liq = p.reserve_usd ?? 0;
    if (liq < 1) zero++;
    for (const t of [100, 1000, 10000, 100000]) if (liq >= t) withLiq[t]++;
  }
  // reduce rather than Math.max(...array): spread blows the stack past ~150k pools
  let oldest = -Infinity;
  let newest = Infinity;
  for (const p of pools) {
    const age = (NOW - p.created_ms) / DAY;
    if (!Number.isFinite(age)) continue;
    if (age > oldest) oldest = age;
    if (age < newest) newest = age;
  }
  const have = Number.isFinite(oldest);
  return {
    pools: total,
    distinct_dexes: new Set(pools.map((p) => p.dex).filter(Boolean)).size,
    oldest_days: have ? +oldest.toFixed(2) : null,
    newest_hours: have ? +(newest * 24).toFixed(2) : null,
    alive_now: withLiq,
    zero_liquidity: zero,
  };
}

// when the reserves were actually observed — they are a snapshot, not a live feed
let reservesAsOf = null;
try { reservesAsOf = fs.statSync(a.file).mtime.toISOString(); } catch { /* missing file */ }
const results = { generated_at: new Date().toISOString(), reserves_asof: reservesAsOf, thresholds_usd: THRESHOLDS, horizons_days: HORIZONS, min_sample: MIN_SAMPLE, overall: overall(), windows: [] };
for (const h of HORIZONS) {
  for (const t of THRESHOLDS) {
    results.windows.push({ horizon_days: h, min_usd: t, dexes: table(h, t), cohorts: cohorts(h, t) });
  }
}
results.torn_lines = torn;

const out = new URL('./data/survival.json', import.meta.url);
fs.mkdirSync(new URL('./data/', import.meta.url), { recursive: true });
fs.writeFileSync(out, JSON.stringify(results, null, 2));

const o = results.overall;
console.log(`${o.pools} pools · ${o.distinct_dexes} dexes · span ${o.oldest_days}d back to ${o.newest_hours}h ago`);
console.log(`alive now: >=$1k ${o.alive_now[1000]} (${((100 * o.alive_now[1000]) / (o.pools || 1)).toFixed(2)}%) · >=$10k ${o.alive_now[10000]}`);
for (const w of results.windows) {
  const trusted = w.dexes.filter((d) => d.trusted);
  console.log(`\n== ${w.horizon_days}d @ >=$${w.min_usd} (${trusted.length} dexes with n>=${MIN_SAMPLE})`);
  for (const d of trusted.slice(0, 6)) console.log(`  ${d.survival_pct.toFixed(2)}%  ${d.dex}  alive ${d.alive}/${d.created}`);
  if (trusted.length > 6) {
    console.log('  ... worst:');
    for (const d of trusted.slice(-3)) console.log(`  ${d.survival_pct.toFixed(2)}%  ${d.dex}  alive ${d.alive}/${d.created}`);
  }
}
