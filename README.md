# HLO on Solana

> *"Predict anything with friends. Win the pot, or mine HLO."*

**Intro:** https://hlotrade.xyz · **Live App:** https://app.hlotrade.xyz · **Blinks:** https://app.hlotrade.xyz/actions.json

HLO is a social prediction app on Solana where anyone launches a **1-on-1 Matchup** or **Group Pool** YES/NO prediction in 15 seconds and shares a **Solana Blink** (`/predict/:id`) or **1200×675 Challenge PNG Card** anywhere. Predictions settle trustlessly via **115 live Phoenix Mark Prices** or a **locked friend Referee**, backed by HLO's **Model A Smooth** missed-call mining and hourly buyback-burn engine.

---

## 60-Second Devnet Quickstart

1. Switch **Solflare** (or Phantom / Backpack) to **Solana Devnet** (with a tiny bit of Devnet SOL from https://faucet.solana.com) and connect at https://app.hlotrade.xyz.
2. Tap **Free Play $** in the top bar to mint `$1,000` in Devnet test-USDC directly to your wallet.
3. Join an open seeded prediction like [`/predict/5`](https://app.hlotrade.xyz/predict/5) (`SOL` 1-on-1) or [`/predict/6`](https://app.hlotrade.xyz/predict/6) (`NVDA` Group Pool), or tap **+ New Prediction** to create a 2-minute Live Price prediction and share its PNG card.
4. Explore [`/rewards`](https://app.hlotrade.xyz/rewards) (`The Vault`, SHA-256 Merkle claims, no-lock Staking), [`/explore`](https://app.hlotrade.xyz/explore) (live epochs & buybacks), and **Swap HLO** (live Raydium Devnet CPMM pool).

---

## How It Works

- **1-on-1 Matchups & Group Pools:** Auto-settled across **115 live Phoenix Mark Prices** (Crypto, US Equities, Commodities, FX, Pre-IPO) or decided by an immutably locked **1** or **2-of-3 Referee** (blocked on-chain from participating, with 24h silence forfeit & refund safety hatches).
- **98% Winner Payout / 2% Fee:** Settled pots pay **98%** to the winning side and collect a flat **2%** fee (`F`).
- **Decoupled Hourly Buyback:** Fees sweep hourly (never mid-settlement): **10%** treasury and **90%** market buyback → **90% permanently SPL-burned** and **10%** dripped over **24 hours** to no-lock stakers.
- **Missed-Call-Only HLO Mining:** Winners earn `0 HLO`; only missed calls mine HLO (`5,000,000` cap, `E = min(62.5 HLO/hr, floor(0.50 × F / max(P, $0.05)))`, `+10%` to **the vault** popping `1 in 60` active epochs, `90/10` SHA-256 Merkle claim refining) — mathematically net-deflationary at every volume.
- **1% Unmatched Refunds:** Unmatched or timed-out predictions return `99%` (`1%` ops fee) and emit strictly **`0 HLO`** and **`0` vault points**.

Read the full interactive guide at **https://app.hlotrade.xyz/about**.

---

## Devnet Deployments & Verified Proofs

| Component | Solana Devnet Address | Solscan |
| --- | --- | --- |
| Prediction Escrow (`programs/bets`) | `BV3VGoncgGL7k48M9N4MnTSdx5wskMiR7Prsy8tsvTwK` | [Account](https://solscan.io/account/BV3VGoncgGL7k48M9N4MnTSdx5wskMiR7Prsy8tsvTwK?cluster=devnet) |
| HLO Tokenomics (`programs/hlo`) | `7bWfaD7FxKHdpoCa3UrQieWufbSnAYo52AZyaoFXU7V6` | [Account](https://solscan.io/account/7bWfaD7FxKHdpoCa3UrQieWufbSnAYo52AZyaoFXU7V6?cluster=devnet) |
| HLO SPL Mint (9 dec, 5M cap) | `H5NDUj5UwdcgMbyh2vdtmi5RnYgiN41N9i3YQu79tTbd` | [Token](https://solscan.io/token/H5NDUj5UwdcgMbyh2vdtmi5RnYgiN41N9i3YQu79tTbd?cluster=devnet) |

<details>
<summary>All Devnet PDAs, Raydium Pool & Live R2 Feeds</summary>

| Component | Solana Devnet Address / URL | Link |
| --- | --- | --- |
| Devnet Test-USDC Mint (6 dec) | `BnqRtDAgphc1FbyKAR2taC1gC12xZ7SJRUNjP5hnyXZf` | [Token](https://solscan.io/token/BnqRtDAgphc1FbyKAR2taC1gC12xZ7SJRUNjP5hnyXZf?cluster=devnet) |
| GlobalConfig PDA | `AGT2MkS2Dr9A47DdxZbZqy5tnGZi1Ry99Z5iwRc2XC3R` | [Account](https://solscan.io/account/AGT2MkS2Dr9A47DdxZbZqy5tnGZi1Ry99Z5iwRc2XC3R?cluster=devnet) |
| BetsConfig PDA | `2GS9QUzGqpmAq5QH34xaVacoGPxszKZPfEDxSFyhAoU7` | [Account](https://solscan.io/account/2GS9QUzGqpmAq5QH34xaVacoGPxszKZPfEDxSFyhAoU7?cluster=devnet) |
| Stake Vault PDA | `DJgrxqZ8EZqbFkbtSTcqzPUJYXJyJjNRq2FJgEKo5TVs` | [Account](https://solscan.io/account/DJgrxqZ8EZqbFkbtSTcqzPUJYXJyJjNRq2FJgEKo5TVs?cluster=devnet) |
| Reward Vault PDA | `C3bv4Wjru75doKFp34Vszj5u7kztrjSx5aw7U5dTpUH` | [Account](https://solscan.io/account/C3bv4Wjru75doKFp34Vszj5u7kztrjSx5aw7U5dTpUH?cluster=devnet) |
| Raydium Devnet CPMM Program | `CPMDWBwJDtYax9qW7AyRuVC19Cc4L4Vcy4n2BHAbHkCW` | [Account](https://solscan.io/account/CPMDWBwJDtYax9qW7AyRuVC19Cc4L4Vcy4n2BHAbHkCW?cluster=devnet) |
| Raydium `Devnet-USDC / HLO` Pool | `2rfLgRmQpikQXFe6K5Fy8RJ8cXYZhuGXyFyxnt2dNBN9` | [Account](https://solscan.io/account/2rfLgRmQpikQXFe6K5Fy8RJ8cXYZhuGXyFyxnt2dNBN9?cluster=devnet) |
| Live R2 Rewards Feed | `https://app.hlotrade.xyz/rewards/devnet/latest.json` | [JSON](https://app.hlotrade.xyz/rewards/devnet/latest.json) |
| Live R2 Predictions Feed | `https://app.hlotrade.xyz/rewards/devnet/bets/index.json` | [JSON](https://app.hlotrade.xyz/rewards/devnet/bets/index.json) |

</details>

<details>
<summary>Verified End-to-End Devnet Transaction Proofs (Solscan)</summary>

| Flow | Verification Summary | Solscan Devnet Tx |
| --- | --- | --- |
| **Mode A — Live Price Create (#2)** | `$25` 1-on-1 Matchup: `"SOL finishes above $64.2"` (YES) | [2Jx4DM4…US33DshW9](https://solscan.io/tx/2Jx4DM4vmYBa9s8bZ4cWmvYNn66T332tS9bk6eNzDSXcfFGEuwAaFkgW5eEj4yHNV8ktCiazEjrrek1US33DshW9?cluster=devnet) |
| **Mode A — Opponent Join (#2)** | Opponent backs NO (`$25`, `$50` locked pot) | [2aeueDu…XDCLgZk](https://solscan.io/tx/2aeueDuwD4xnCi6wHAyaqaui3AxG2obUCFn7kfj8mc6quJDegy5szFEn8zC5wNviRy18vxQxqbqqWu6qtXDCLgZk?cluster=devnet) |
| **Mode A — Worker Auto-Settle (#2)** | Settled automatically on live Phoenix SOL Mark `$71.33` (`YES` wins, `$1.00` fee) | [4dorHuW…1m1AxDCoX](https://solscan.io/tx/4dorHuW5gCm9CbgUumdZtBWSsaFD96FxbWtHbo693W1GZ3ccMQZrjaYAWk8zMqw8Cp4QMRnxPMQc2BZ1m1AxDCoX?cluster=devnet) |
| **Mode A — Worker Auto-Payout (#2)** | `98%` (`$49.00` USDC) pushed automatically to winner | [crfMUM3…Ck4kL63YDy](https://solscan.io/tx/crfMUM3J6Sngezhkp6XJnkdFS6TzFHbudD2ctSPjWSfmxfJ3FjAx99TzQ3mQQMYvRKqGsJgvNyEo6Ck4kL63YDy?cluster=devnet) |
| **Mode B — Friend Create & Join (#3)** | `$15` 1-on-1 Matchup with locked Referee (`$30` pot) | [5VWwUi2…5etXEf41kND](https://solscan.io/tx/5VWwUi2w8vEd7PaT4tpShjh7ehsE6DBEsxoYVv1AUjVVVJRGGPnaxCBHiJVZc7wWHRY6P8bF5K6CK5etXEf41kND?cluster=devnet) · [2rk9mXZ…zZKftMTfz](https://solscan.io/tx/2rk9mXZGV56KtrH1FBMMBwSKJwxmG5NHgsxNDc1Myru6eNuk3WFycpqYs54NcsnQUfuvEUjo8fnvQbNzZKftMTfz?cluster=devnet) |
| **Mode B — Propose & Dispute (#3)** | Creator proposes YES; opponent clicks **Disagree** → `Disputed` (zero refund) | [3nDwDoq…1GFsRsoo](https://solscan.io/tx/3nDwDoqad7zkYpVanVGiPMJVgsmFxAj7D7AmacbfBDtz5ViYMkYvJRTcaFgZ9Rw5JFirFiMADth7Sf9c1GFsRsoo?cluster=devnet) · [3JCAzH3…Uw5EC5eD](https://solscan.io/tx/3JCAzH3bq9LxbgqmVBY8fp8ER9CVGs5RpGu1UUCHQpYwzhHG9MkwS9RZxYEXg3JPzmod5CDJaaSYPrZvUw5EC5eD?cluster=devnet) |
| **Mode B — Referee Decision & Payout (#3)** | Locked referee votes `YES` (`$0.60` fee); winner receives `98%` (`$29.40` USDC) | [27nANcW…T8XWx1vv2](https://solscan.io/tx/27nANcWzP1geV4iNMW4s23Bt3ABKM4XYhXH6QkBjCdDRzVB3zZAr8trdCdNy3YHhbMYeDkzeVuwXegwT8XWx1vv2?cluster=devnet) · [2XrAACb…Ghdhyjym](https://solscan.io/tx/2XrAACbVC2wMwsddDiuVq39cHro3DxZzbf2X6SBv9bPA47Pq28ffmYs9Y1PtdpEquYe8hzGm9bubiJxWGhdhyjym?cluster=devnet) |
| **1% Unmatched Refund (#4)** | `$10` unmatched → `trigger_refund` (`$0.10` fee, `99%` = `$9.90` returned, **`0` HLO**) | [24tv81i…wJHEJwHS](https://solscan.io/tx/24tv81i8jirN2jinmBDKboAyCkUpYZdg8HegA1yJ5XmAjLhxokQCUgC6ea93cgx2Jx1iZiDnirmRNMMNwJHEJwHS?cluster=devnet) · [3miZ3zy…dFp6dXy](https://solscan.io/tx/3miZ3zy5xwzjvCxyTpaFLBXfC49QoZDC19dr6xFwTRkD6xKJGjYcRbdXvip5aTdia5wKDVMWDR1iJC4dzdFp6dXy?cluster=devnet) |
| **Epoch #130 Settlement** | `F = $1.60` (excludes `$0.10` refund) → **`16.00 HLO`** to missed calls + **`1.60 HLO`** to vault (`0 HLO` to winners) | [EXmZu1o…K81kJmpL](https://solscan.io/tx/EXmZu1ok9aZrnVPhGYK7YgjfK2qU6r1qc28Aw9W1kjoWV44WWXNA9ZYBo6aLajwm6pc1MtpoCmcfPpNK81kJmpL?cluster=devnet) |
| **90/10 Merkle `claim`** | Missed caller claims `16.00 HLO` gross → **`14.40 HLO`** to wallet + **`1.60 HLO`** refining | [3LFLbH3…CWqKqPGo](https://solscan.io/tx/3LFLbH3UB5PU6LTQbdtrsgrYL8sBKwLLCjZHgVYwdY1nGVuiSDAnJHapnianvrc9eMATTcHmV2kCnRkdCWqKqPGo?cluster=devnet) |
| **No-Lock `stake`** | Stakes `5.00 HLO` to earn 24-hour buyback drips | [5u6SXx9…HoyJTgNm](https://solscan.io/tx/5u6SXx9PHCdQDTyAN6QQzYmgBDyBBvfZBLeou1JFrm8U8G5Taue684nKbyZeE75sUyroz3c88fae76zhHoyJTgNm?cluster=devnet) |
| **Decoupled Buyback Cron** | 10/90 split (`$0.17` treasury / `$1.53` buyback) → Raydium CPMM (`30.43 HLO`) → **`27.39 HLO` burned** + **`3.04 HLO`** to 24h staker drip | [25KtZSR…9x9rXwD](https://solscan.io/tx/25KtZSR5sHAmyJXHpoF5oVM4EJq78c3oVzCx5Lfbw7iJLTYYddDETffvnuQUzpUXTn1aiJdsoFytrpYVV9x9rXwD?cluster=devnet) · [p6MANyg…VEsENifD](https://solscan.io/tx/p6MANyg87HXqQh96FEX9oD1VhRWFnH7ztA5vVVhGuY7qB4jSD4nou3WNFGPhmL2pU2Jk94WKuu8p7ZHVEsENifD?cluster=devnet) · [3uVzgmi…dP6gpHsB](https://solscan.io/tx/3uVzgmiTnmxipXJTcv2DC3Z873iB66ZmqDSux9AuP8nT8CPZGADfB6rqZafFF77RQ6szWRCD17HhxZg3dP6gpHsB?cluster=devnet) |
| **User Raydium CPMM Swap** | `$5.00 Devnet-USDC → +98.17 HLO` on live pool (`~$0.05/HLO`, strict `minOut`) | [2NHpeZa…mLK5f7Lss](https://solscan.io/tx/2NHpeZaimCFTtdKjzXmXpMXUbtx5CXdqtCtk67jdCKx43WPNztVoow2pHwhzehrF6zY516Zpc3zyxr3mLK5f7Lss?cluster=devnet) |
| **Live Browser Matchup (#10) & Epoch #414** | `SOL below $70.55` (`$20` pot) settled at `$69.11` (`YES` wins `$19.60` + `0 HLO`; `$0.40` fee; missed caller mined `3.8977 HLO` + `0.3898 HLO` to vault) | [3GAGDDh…n3BseDvn](https://solscan.io/tx/3GAGDDhTmxe7DQ3PxDYuszLQpNnSWUVViquFumKddtuxwWD7XG2ZxCCqXjjwTfeK7PSbQ1dczmob5PY8n3BseDvn?cluster=devnet) · [2CGYeVM…nszzfxAU](https://solscan.io/tx/2CGYeVMmubtXd16aDuxz9ok4pCwcNAsY5xZsTd4answKZi99gxRcMy4NhW5WGSnVRhC5tm1Zmjxx8AednszzfxAU?cluster=devnet) · [5xsFgzm…EmWfFek](https://solscan.io/tx/5xsFgzmKALiD2xXDTWVRFJ43X5NPgPeTpZUQem4fnsgjYkYXdbymiKmvq8yEPmTwFt7KG1G5hirB39BtfEmWfFek?cluster=devnet) |

</details>

---

## Architecture & Local Tests

The Solana Anchor programs, continuous worker, buyback cron, Solana Actions Blinks, and consumer app were built natively for the Dec 2–8, 2026 Solana Hackathon.

| Workspace | Purpose |
| --- | --- |
| `programs/bets/` | Anchor 0.32.1 non-custodial USDC prediction escrow (1-on-1 & Group Pools, Phoenix Mark Price & Referee modes) |
| `programs/hlo/` | Anchor 0.32.1 HLO tokenomics (5M-cap SPL mint, Model A Smooth epochs, SHA-256 Merkle 90/10 claims, buyback burn, no-lock staking) |
| `calc/` | Deterministic TypeScript engine (`@hlo/calc`): Model A Smooth bounds, missed-call weighting, vault pops, SHA-256 Merkle proofs |
| `ops/` | Continuous 10s prediction/epoch worker (`bet-worker.ts`), OG PNG card generator, and standalone hourly buyback cron (`cron-buyback.ts`) |
| `app/` | React + Vite + Cloudflare Worker app (Light/Dark + `hlotrade.xyz` intro), Solana Actions v2 Blinks, Canvas PNG cards, and `/api/faucet` |

```bash
npm install
cargo test --workspace                      # Rust unit tests for programs/hlo & programs/bets
npm run typecheck --workspaces --if-present # TypeScript checks across calc, ops, app
npm test                                    # calc + ops (incl. localnet validator E2E) + app
npm run build:devnet -w app                 # Devnet production bundle + chunkCheck
```

---

*HLO is an independent social prediction application and is not affiliated with Phoenix, Ellipsis Labs, Raydium, Jupiter, or Solflare. Token emissions, the vault, and buybacks are mechanical on-chain protocol rules with no promise of token price or yield.*
