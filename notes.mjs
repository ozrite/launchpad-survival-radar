#!/usr/bin/env node
/**
 * notes — turn the survival data into the thing people actually read: a short written note.
 *
 * Everything here is templated from survival.json, so it is reproducible and cannot drift from the
 * dashboard. Emitted to notes/latest.md and notes/<date>.md.
 *
 *   node projects/long-tail/notes.mjs
 *   node projects/long-tail/notes.mjs --horizon 30 --min-usd 5000
 */
import fs from 'node:fs';
import { parseArgs } from 'node:util';

const { values: a } = parseArgs({
  options: { horizon: { type: 'string', default: '7' }, 'min-usd': { type: 'string', default: '5000' } },
});
let H = Number(a.horizon);
const BAR = Number(a['min-usd']);

const data = JSON.parse(fs.readFileSync(new URL('./data/survival.json', import.meta.url), 'utf8'));
// fall back to the deepest horizon that actually has pools, so the note is never empty
const has = (x) => x.dexes.reduce((n, d) => n + d.created, 0) >= 100;
let w = data.windows.find((x) => x.horizon_days === H && x.min_usd === BAR);
if (w && !has(w)) w = [...data.windows].reverse().find(has) || w;
if (w) H = w.horizon_days;
if (!w) {
  console.error(`no window for ${H}d @ $${BAR}. Have: ${data.windows.map((x) => `${x.horizon_days}d/$${x.min_usd}`).join(', ')}`);
  process.exit(1);
}
const trusted = w.dexes.filter((d) => d.trusted);
const best = trusted.slice(0, 5);
const worst = trusted.slice(-3).reverse();
const spread = best[0] && worst[0] && worst[0].survival_pct > 0 ? (best[0].survival_pct / worst[0].survival_pct).toFixed(1) : null;
const pct = (n) => `${n.toFixed(1)}%`;
const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');

const lines = [];
lines.push(`# Launchpad survival, ${H}-day horizon`);
lines.push('');
lines.push(
  `## ${spread ? spread + '× gap between the best and worst launchpad' : 'Ranking'}`,
);
lines.push('');
lines.push(
  `Across ${data.overall.pools.toLocaleString()} tracked Solana pools (${data.overall.oldest_days} days of history), ` +
    `a pool created ${H}+ days ago still holds at least ${usd(BAR)} in ${pct(
      (100 * (w.dexes.reduce((s, d) => s + d.alive, 0) || 0)) / (w.dexes.reduce((s, d) => s + d.created, 0) || 1),
    )} of cases. That number is the wrong thing to look at, because it hides a fork:`,
);
lines.push('');
lines.push('| Launchpad | Survived | Of | Rate |');
lines.push('|---|---|---|---|');
for (const d of best) lines.push(`| \`${d.dex}\` | ${d.alive} | ${d.created} | **${pct(d.survival_pct)}** |`);
lines.push('');
lines.push('At the bottom:');
lines.push('');
for (const d of worst) lines.push(`- \`${d.dex}\` — ${pct(d.survival_pct)} (${d.alive}/${d.created})`);
lines.push('');
lines.push(
  `Picking the top launchpad instead of the bottom one is the difference between a coin that is probably ` +
    `still tradeable a week later and one that is almost certainly not. Nothing about the token itself is ` +
    `changing that — the factory is.`,
);
lines.push('');
lines.push('**How to read it.** Survival here means the pool still holds liquidity, not that the price held. ' +
  'A survivor can be down 95%. It still means someone can exit.');
lines.push('');
lines.push(
  `**Caveat.** Population is the pools Coingecko tracks, not every Solana launch; ` +
    `${((100 * (data.overall.zero_liquidity || 0)) / (data.overall.pools || 1)).toFixed(1)}% of it is already at zero. ` +
    `Use the ranking, not the absolute rate. Launchpads under ${data.min_sample} pools are excluded.`,
);
lines.push('');
lines.push(`_Generated ${new Date(data.generated_at).toISOString()} · horizon ${H}d · bar ${usd(BAR)} · Coingecko onchain API_`);

const text = lines.join('\n') + '\n';
const dir = new URL('./notes/', import.meta.url);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(new URL('latest.md', dir), text);
fs.writeFileSync(new URL(new Date().toISOString().slice(0, 10) + "-" + H + "d.md", dir), text);
console.log(text);
