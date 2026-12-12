# Launchpad survival, 7-day horizon

## Ranking

Across 337,127 tracked Solana pools (8.04 days of history), a pool created 7+ days ago still holds at least $5,000 in 2.2% of cases. That number is the wrong thing to look at, because it hides a fork:

| Launchpad | Survived | Of | Rate |
|---|---|---|---|
| `raydium-clmm` | 29 | 36 | **80.6%** |
| `orca` | 25 | 40 | **62.5%** |
| `meteora-dbc` | 8 | 67 | **11.9%** |
| `raydium` | 5 | 59 | **8.5%** |
| `stonkfun` | 5 | 86 | **5.8%** |

At the bottom:

- `meteora-dlmm-pro` — 0.0% (0/42)
- `meteora-damm-v2` — 0.4% (6/1415)
- `pump-fun` — 1.3% (80/6102)

Picking the top launchpad instead of the bottom one is the difference between a coin that is probably still tradeable a week later and one that is almost certainly not. Nothing about the token itself is changing that — the factory is.

**How to read it.** Survival here means the pool still holds liquidity, not that the price held. A survivor can be down 95%. It still means someone can exit.

**Caveat.** Population is the pools Coingecko tracks, not every Solana launch; 14.1% of it is already at zero. Use the ranking, not the absolute rate. Launchpads under 15 pools are excluded.

_Generated 2026-12-12T06:03:02.416Z · horizon 7d · bar $5,000 · Coingecko onchain API_
