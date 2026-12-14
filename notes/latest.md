# Launchpad survival, 1-day horizon

## Ranking

Across 156,736 tracked Solana pools (2.99 days of history), a pool created 1+ days ago still holds at least $5,000 in 2.3% of cases. That number is the wrong thing to look at, because it hides a fork:

| Launchpad | Survived | Of | Rate |
|---|---|---|---|
| `raydium-clmm` | 65 | 104 | **62.5%** |
| `moonshot` | 20 | 40 | **50.0%** |
| `orca` | 100 | 222 | **45.0%** |
| `meteora` | 22 | 127 | **17.3%** |
| `bags-fm` | 51 | 319 | **16.0%** |

At the bottom:

- `letsbonk-fun` — 0.0% (0/37)
- `meteora-dlmm-pro` — 0.5% (1/193)
- `moonit` — 0.9% (1/109)

Picking the top launchpad instead of the bottom one is the difference between a coin that is probably still tradeable a week later and one that is almost certainly not. Nothing about the token itself is changing that — the factory is.

**How to read it.** Survival here means the pool still holds liquidity, not that the price held. A survivor can be down 95%. It still means someone can exit.

**Caveat.** Population is the pools Coingecko tracks, not every Solana launch; 13.2% of it is already at zero. Use the ranking, not the absolute rate. Launchpads under 15 pools are excluded.

_Generated 2026-12-14T12:12:31.136Z · horizon 1d · bar $5,000 · Coingecko onchain API_
