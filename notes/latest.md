# Launchpad survival, 10-day horizon

## Ranking

Across 358,310 tracked Solana pools (31.14 days of history), a pool created 10+ days ago still holds at least $5,000 in 5.9% of cases. That number is the wrong thing to look at, because it hides a fork:

| Launchpad | Survived | Of | Rate |
|---|---|---|---|
| `raydium-clmm` | 179 | 250 | **71.6%** |
| `moonshot` | 17 | 29 | **58.6%** |
| `raydium-launchlab` | 76 | 177 | **42.9%** |
| `bags-fm` | 5 | 18 | **27.8%** |
| `orca` | 34 | 142 | **23.9%** |

At the bottom:

- `manifest` — 0.0% (0/44)
- `letsbonk-fun` — 0.0% (0/27)
- `pump-fun` — 2.0% (210/10436)

Picking the top launchpad instead of the bottom one is the difference between a coin that is probably still tradeable a week later and one that is almost certainly not. Nothing about the token itself is changing that — the factory is.

**How to read it.** Survival here means the pool still holds liquidity, not that the price held. A survivor can be down 95%. It still means someone can exit.

**Caveat.** Population is the pools Coingecko tracks, not every Solana launch; 13.5% of it is already at zero. Use the ranking, not the absolute rate. Launchpads under 15 pools are excluded.

_Generated 2026-12-12T06:42:31.965Z · horizon 10d · bar $5,000 · Coingecko onchain API_
