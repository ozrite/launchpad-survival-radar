# Launchpad survival, 1-day horizon

## Ranking

Across 113,571 tracked Solana pools (2.28 days of history), a pool created 1+ days ago still holds at least $5,000 in 2.4% of cases. That number is the wrong thing to look at, because it hides a fork:

| Launchpad | Survived | Of | Rate |
|---|---|---|---|
| `fluxbeam` | 87 | 89 | **97.8%** |
| `raydium-clmm` | 54 | 92 | **58.7%** |
| `orca` | 95 | 177 | **53.7%** |
| `bags-fm` | 22 | 115 | **19.1%** |
| `meteora` | 7 | 87 | **8.1%** |

At the bottom:

- `letsbonk-fun` — 0.0% (0/41)
- `moonit` — 0.0% (0/36)
- `meteora-damm-v2` — 0.9% (27/2962)

Picking the top launchpad instead of the bottom one is the difference between a coin that is probably still tradeable a week later and one that is almost certainly not. Nothing about the token itself is changing that — the factory is.

**How to read it.** Survival here means the pool still holds liquidity, not that the price held. A survivor can be down 95%. It still means someone can exit.

**Caveat.** Population is the pools Coingecko tracks, not every Solana launch; 13.8% of it is already at zero. Use the ranking, not the absolute rate. Launchpads under 15 pools are excluded.

_Generated 2026-12-12T03:19:03.327Z · horizon 1d · bar $5,000 · Coingecko onchain API_
