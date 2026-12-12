# Launchpad survival, 1-day horizon

## Ranking

Across 251,339 tracked Solana pools (5.15 days of history), a pool created 1+ days ago still holds at least $5,000 in 2.4% of cases. That number is the wrong thing to look at, because it hides a fork:

| Launchpad | Survived | Of | Rate |
|---|---|---|---|
| `fluxbeam` | 338 | 349 | **96.8%** |
| `raydium-clmm` | 224 | 329 | **68.1%** |
| `moonshot` | 20 | 37 | **54.0%** |
| `orca` | 256 | 576 | **44.4%** |
| `bags-fm` | 107 | 471 | **22.7%** |

At the bottom:

- `moonit` — 0.0% (0/49)
- `manifest` — 0.0% (0/19)
- `letsbonk-fun` — 0.6% (1/171)

Picking the top launchpad instead of the bottom one is the difference between a coin that is probably still tradeable a week later and one that is almost certainly not. Nothing about the token itself is changing that — the factory is.

**How to read it.** Survival here means the pool still holds liquidity, not that the price held. A survivor can be down 95%. It still means someone can exit.

**Caveat.** Population is the pools Coingecko tracks, not every Solana launch; 13.8% of it is already at zero. Use the ranking, not the absolute rate. Launchpads under 15 pools are excluded.

_Generated 2026-12-12T04:52:26.245Z · horizon 1d · bar $5,000 · Coingecko onchain API_
