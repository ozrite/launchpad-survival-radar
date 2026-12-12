# Launchpad survival, 7-day horizon

## Ranking

Across 358,310 tracked Solana pools (31.13 days of history), a pool created 7+ days ago still holds at least $5,000 in 4.4% of cases. That number is the wrong thing to look at, because it hides a fork:

| Launchpad | Survived | Of | Rate |
|---|---|---|---|
| `raydium-clmm` | 252 | 356 | **70.8%** |
| `moonshot` | 25 | 43 | **58.1%** |
| `bags-fm` | 11 | 34 | **32.4%** |
| `raydium-launchlab` | 84 | 269 | **31.2%** |
| `orca` | 75 | 242 | **31.0%** |

At the bottom:

- `manifest` — 0.0% (0/55)
- `letsbonk-fun` — 0.0% (0/37)
- `pump-fun` — 1.6% (330/20058)

Picking the top launchpad instead of the bottom one is the difference between a coin that is probably still tradeable a week later and one that is almost certainly not. Nothing about the token itself is changing that — the factory is.

**How to read it.** Survival here means the pool still holds liquidity, not that the price held. A survivor can be down 95%. It still means someone can exit.

**Caveat.** Population is the pools Coingecko tracks, not every Solana launch; 13.5% of it is already at zero. Use the ranking, not the absolute rate. Launchpads under 15 pools are excluded.

_Generated 2026-12-12T06:28:25.603Z · horizon 7d · bar $5,000 · Coingecko onchain API_
