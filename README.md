# Launchpad Survival Radar

**Which Solana launchpads produce tokens that are still tradeable a week later?**

Most Solana tooling ranks tokens by what pumped. This ranks the *factory*. Every pool a
launchpad creates is followed forward in time, and we measure what share are still holding real
liquidity at 7 and 30 days. The result is a ranked table where the best and worst launchpad differ
by more than an order of magnitude — a bigger effect on a token's fate than most of the analysis
people do on the token itself.

**Live:** https://b3af3107929a0b88-38-249-28-109.serveousercontent.com · **Demo video (1:45):** https://x.com/_ozrite_/status/2131642788131520692

Track: **Analytics, Data & Media** (Long Tail, Coingecko × Superteam, Dec 2026).

---

## Run it

Needs Node 20+ and a Coingecko API key. **No install step, no dependencies, no build.**

```bash
export CG_API_KEY=<your key>       # Analyst plan or higher

node ingest.mjs --days 3           # collect pools (start small)
node survivors.mjs --horizon 1,7 --min-usd 1000,5000
node notes.mjs --horizon 1 --min-usd 5000
node serve.mjs --port 4173         # open http://127.0.0.1:4173
```

`ingest.mjs` is resumable and rate-aware; `--pages 120000 --workers 24` pulls roughly 31 days of
history in about five hours. Interrupt it whenever — rerun the same command and it continues from
the stored cursor.

The UI ships with a `data/survival.json` snapshot, so `node serve.mjs` alone renders a working
dashboard without any API calls.

---

## What it actually does

1. **Ingest** (`ingest.mjs`) — walks the onchain megafilter newest-pool-first until the cutoff age,
   storing one compact record per pool: launchpad (dex), base token, creation time, current reserve,
   ⁠24h volume and buyer counts. It snapshots reserve *in the same pass*, which is what makes a
   single walk enough to measure survival.
2. **Survive** (`survivors.mjs`) — a pool is **alive at horizon H** if it was created at least H days
   ago and still holds at least a USD bar today. Survival = alive ÷ created, computed per launchpad
   and per creation-day cohort. Launchpads under `--min-sample` pools are flagged, not hidden.
3. **Read** (`notes.mjs`) — a short written note templated from the same JSON, so prose and dashboard
   can never disagree.
4. **Show** (`serve.mjs` + `public/`) — ranked table, per-launchpad drill-down with cohort history
   and the largest surviving pools, threshold and horizon selectors, and a Phantom-connected
   watchlist saved against the wallet.

## Metric definition

`survival(H, bar) = |{pool : age ≥ H ∧ reserve ≥ bar}| / |{pool : age ≥ H}|`

Bars are reported at $1k and $5k so no ranking hinges on one threshold. Survival means the pool
still holds liquidity — not that the price held. A survivor can be down 95% and still let someone
out.

## The caveat, stated where you can see it

The population is the pools Coingecko tracks, not every Solana launch, and about 13% of it is
already at zero liquidity — so absolute survival is inflated. The ranking *between* launchpads is
like-for-like and is the actual deliverable. The dashboard prints this under the header.

## Data used

Coingecko onchain API: `onchain/pools/megafilter` (discovery, ordering, current state). The record
shape leaves room for `token_security` and holder history to become a rug-risk overlay; the survival
number is deliberately independent of them.

## Repo layout

```
ingest.mjs        collector, resumable
survivors.mjs     the metric -> data/survival.json
notes.mjs         written note -> notes/
serve.mjs         static server
public/           dashboard
data/             collected pools + computed output
```

## Attribution

Built during the hackathon. Coingecko data, attributed in the footer. API key read from
`CG_API_KEY` and never committed.
