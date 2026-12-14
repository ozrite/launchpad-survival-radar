# L1 submission — Analytics, Data & Media

Track: Long Tail · Coingecko × Superteam. Deadline **2026-12-15 23:59Z**. Top-3 in track pays
$3,000 / $2,000 / $1,250 USDC. Everything below is a paste-ready answer for the Earn form.

Status: **answers ready · blocked only on the GitHub account (repo host) and the X upload (video link)**.

---

## 1. Public GitHub repository

`https://github.com/<user>/launchpad-survival-radar`

Local repo is committed and ready to push (19 files, 2.2 MB, one commit). Needs the account.

**Live app (no install, for the judge):** https://aadbf8d639cffbbb-38-249-28-109.serveousercontent.com
Ephemeral tunnel — it dies if this machine sleeps. Re-issue before submitting:
`cd /tmp/cf && ./node_modules/cloudflared/bin/cloudflared tunnel --url http://127.0.0.1:4173 --no-autoupdate`

## 2. Demo video, ≤3 min

`https://x.com/_ozrite_/status/<id>`

`video/demo30.mp4` — 1:44, 1280×720, narration: the problem, the ranked table, a launchpad
drill-down, the mechanism, the Solana watchlist. Uploaded from the authenticated X account so the same
post serves as the B4 tagged post.

## 3. Project name and one-line pitch

**Launchpad Survival Radar** — rank every Solana launchpad by what share of the pools it creates are
still holding real liquidity a week later, so you can tell a durable factory from a token mill before
you buy.

## 4. What role does the Coingecko API play?

It is the entire dataset, and there is no second source.

- `onchain/pools/megafilter` is the discovery index: walked newest-pool-first, page by page, until the
  cutoff age. Each page yields the pool address, its launchpad (dex), base token, creation timestamp,
  current reserve, 24h volume and buyer/seller counts.
- The **reserve snapshot taken during that same walk** is what makes the whole metric possible: a pool
  is scored alive if it is ≥N days old *and* still holds ≥ a USD bar *now*. One pass, no per-pool
  polling, ~113k pools covered so far.
- Launchpad identity comes from the dex relationship, so the ranking is per factory rather than per
  token — that is the insight the data alone can give you.

Without the megafilter ordering and current-state fields there is no survival number at all; the
product is a query over that endpoint.

## 5. How does your project use Solana?

- Solana onchain data end to end: Solana pools, Solana dexes, Solana token mints and reserves.
- **Phantom wallet connect**: starring a pool keys the watchlist to the connected public key, so a
  trader's own shortlist follows them back. The wallet is the identity, not a login.
- Pool links resolve to GeckoTerminal so a survivor is one click from being traded.

## 6. Team members' X handles

`@_ozrite_`

## 7. Feedback on building with Coingecko API (optional)

- The megafilter is relevance-ordered by default; `sort=pool_created_at_desc` is undocumented but is
  the only way to walk history. Worth documenting.
- Page size is fixed at 20 with no override, so a 30-day backlog is ~95k requests. A `per_page` up to
  100 or a cursor instead of page numbers would cut a build like this by 5×.
- `/onchain/networks/{net}/pools/megafilter` 404s while `/onchain/pools/megafilter?networks=` works —
  the two shapes should behave the same.

---

## Answer quality notes

- 50 % of the score is quality, so #4 and #5 are the load-bearing answers: they show the data is the
  product and Solana is not decoration.
- Depth is 8 days and rising, so the **7-day** window is now real — quote it, not the 1-day one.
  At the $5k bar over 7 days: raydium-clmm 80.6% (29/36), orca 62.5% (25/40), then meteora-dbc 11.9%,
  pumpswap 2.4% of 902, pump-fun 1.3% of 6,102, meteora-damm-v2 0.4% of 1,415.
- Do not claim 30-day numbers until the backfill covers them (~22 days away).
- Never paste the API key. It is not in the repo.
