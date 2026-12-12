#!/usr/bin/env node
/**
 * demo — the 3-minute walkthrough, as one command.
 *
 * Rebuilds the metric from whatever is on disk, refreshes the note, starts the server and prints
 * the talk track with live numbers. Needs no API key: ingest is skipped unless --ingest is passed.
 *
 *   node demo.mjs
 *   node demo.mjs --ingest --days 2
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { parseArgs } from 'node:util';

const { values: a } = parseArgs({
  options: { ingest: { type: 'boolean', default: false }, days: { type: 'string', default: '2' }, port: { type: 'string', default: '4173' } },
});
const here = new URL('./', import.meta.url).pathname;
const run = (file, args) =>
  new Promise((res, rej) => {
    const p = spawn(process.execPath, [here + file, ...args], { cwd: here, stdio: 'inherit' });
    p.on('exit', (c) => (c === 0 ? res() : rej(new Error(`${file} exited ${c}`))));
  });

if (a.ingest) {
  console.log('› collecting pools…');
  await run('ingest.mjs', ['--days', a.days, '--pages', '600']);
}
console.log('› computing survival…');
await run('survivors.mjs', ['--horizon', '1,7', '--min-usd', '1000,5000', '--min-sample', '15']);
console.log('› writing the note…');
await run('notes.mjs', ['--horizon', '1', '--min-usd', '5000']);

const data = JSON.parse(fs.readFileSync(here + 'data/survival.json', 'utf8'));
const w = data.windows.find((x) => x.horizon_days === 1 && x.min_usd === 5000) || data.windows[0];
const t = (w?.dexes || []).filter((d) => d.trusted);
const best = t[0];
const worst = t[t.length - 1];
const o = data.overall;

console.log(`
──────── talk track ────────
1. ${o.pools.toLocaleString()} Solana pools, ${o.oldest_days} days of history, ${o.distinct_dexes} launchpads.
2. At the $5k bar and a 1-day horizon, ${best?.dex} keeps ${best?.survival_pct}% alive.
   ${worst?.dex} keeps ${worst?.survival_pct}% of ${worst?.created}.
3. That gap is the finding: the launchpad, not the token, decides whether anyone can still exit.
4. Open http://127.0.0.1:${a.port} — pick a horizon, click a launchpad, read its cohort history.
5. Connect Phantom to star pools; the watchlist is keyed to the wallet.

Caveat to say out loud: population is tracked pools only, ~${((100 * (o.zero_liquidity || 0)) / (o.pools || 1)).toFixed(0)}% already at zero,
so compare launchpads to each other rather than trusting the absolute rate.
────────────────────────────
`);

console.log(`› serving on http://127.0.0.1:${a.port}`);
await run('serve.mjs', ['--port', a.port]);
