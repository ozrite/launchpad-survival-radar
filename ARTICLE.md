# Most Solana Launchpads Sell You a Pool, Not a Market

*Launchpad Survival Radar — Coingecko × Superteam, Long Tail, Analytics/Data/Media.*

There is a number nobody publishes about Solana launchpads: how many of the pools they
create are still tradeable a week later. Not how many pumped. How many still exist as a
market.

We measured it. The answer separates the factories by two orders of magnitude, and it
reverses the reputation of the two most popular ones.

## Method, in full

Every pool Coingecko's onchain API knows about on Solana was walked newest-first —
251,497 of them — covering 5.15 days of launch history at time of writing. Each record
captured the launchpad (the `dex` relationship), the base token, the creation time and,
**in the same pass**, the pool's current reserve in USD, because the reserve at the
moment you walk past is the only snapshot you need.

A pool is **alive** at horizon *H* and bar *B* if it was created at least *H* days ago and
still holds at least *B* dollars. Survival is alive ÷ created, per launchpad and per
creation-day cohort. Two bars are reported — $1,000 and $5,000 — so no ranking rests on a
single threshold, and launchpads under 15 pools are flagged rather than hidden.

One caveat stated up front, because it matters: the population is pools Coingecko tracks,
not every Solana launch, and around 13 % of it is already at zero liquidity. Absolute
survival is therefore inflated. Comparisons *between* launchpads are like-for-like and are
the point.

## What it shows

At the **$5,000** bar and a **3-day** horizon — the pair that best answers "could someone
actually get out" — 15 launchpads had enough pools to judge:

| Launchpad | Alive at 3d, ≥$5k | of | Rate |
|---|---|---|---|
| `fluxbeam` | 208 | 214 | **97.2 %** |
| `moonshot` | 15 | 18 | 83.3 % |
| `raydium-clmm` | 131 | 180 | 72.8 % |
| `orca` | 122 | 301 | 40.5 % |
| `bags-fm` | 39 | 233 | 16.7 % |
| `meteora` | 15 | 154 | 9.7 % |
| `raydium` | 16 | 313 | 5.1 % |
| `pumpswap` | 228 | 6,650 | 3.4 % |
| `meteora-damm-v2` | 139 | 5,374 | 2.6 % |
| `meteora-dlmm-pro` | 2 | 187 | 1.1 % |
| `stonkfun` | 6 | 596 | 1.0 % |
| `letsbonk-fun` | 1 | 100 | 1.0 % |

Fluxbeam keeps 97 % of what it launches. letsbonk-fun keeps 1 % of 100. That is a
97× spread on the same chain, in the same week, on the same bar — and the coin is not the
variable. The launchpad is.

## The two regimes

At the **$1,000** bar the table looks completely different, and this is the part worth
sitting with:

| Launchpad | ≥$1k, 1d | ≥$5k, 1d |
|---|---|---|
| `fluxbeam` | 97.4 % | 96.9 % |
| `stonkfun` | 95.7 % | **1.0 %** |
| `letsbonk-fun` | 98.3 % | **0.6 %** |
| `raydium` | 13.2 % | 5.0 % |
| `meteora-damm-v2` | 2.9 % | 2.0 % |

stonkfun and letsbonk-fun are the *best* launchpads in the ecosystem if your bar for
"alive" is a thousand dollars. They are the *worst* if your bar is five. Their pools
almost never die completely — they just never become big enough to exit a real position
through. A four-figure dust reserve will happily quote you a 40 % price impact.

That is a specific, tradeable insight: on a memecoin launchpad, a live pool is not
evidence of a live market, and the metric everyone implicitly uses — does the pool exist —
is the one that flatters the riskiest factories.

## Why the popular ones look bad

pumpswap and meteora-damm-v2 create enormous volumes of pools — 13,314 and 9,929 in five
days respectively, more than everything else combined — and under 5 % of them hold $5,000
a day later. That is not a defect, it is the design: permissionless, instant, zero-cost
pool creation optimises for *launch count*. The cost is that the median pool on those
venues is a ghost within 24 hours.

Fluxbeam's 97 % is a different product: fewer launches, curated, and the pools that do
appear are seeded to stay. raydium-clmm and orca sit in the middle, which is what a
concentrated-liquidity venue with real (if thin) market makers should look like.

## What this is for

If you are about to buy a token, the launchpad tells you the base rate before you read a
single chart. A launch on a 1 %-survival factory is a coin-flip on whether an exit will
exist at all; the same thesis on a 97 % factory is a bet on the token alone.

It is also a check on launchpad marketing. "Number of launches" and "total volume" are
both trivially gameable upward by creating more pools. Survival at a fixed bar is not.

## Reproduce it

```bash
export CG_API_KEY=<key>
node ingest.mjs --days 7 --pages 120000 --workers 24
node survivors.mjs --horizon 1,3,7 --min-usd 1000,5000 --min-sample 15
node notes.mjs --horizon 3 --min-usd 5000
node serve.mjs          # http://127.0.0.1:4173
```

Ingest is resumable and rate-aware; the written note is templated from the same JSON the
dashboard reads, so the prose cannot drift from the chart. Live instance:
<https://aadbf8d639cffbbb-38-249-28-109.serveousercontent.com>.

Data: Coingecko onchain API, `onchain/pools/megafilter`. Built during the hackathon, one
author, no affiliation with any launchpad named here.
