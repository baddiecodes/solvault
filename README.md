# SolVault 🔐⚡

> The wallet-first Solana command center. Built for the Solflare Hackathon.

Most Solana dApps treat your wallet like a login button. SolVault treats it like the product.

---

## The Problem

Solflare called it out directly:

- **No analytics** — users have no idea how their portfolio is performing
- **No transaction UX** — signing is a black box with hex strings and no context
- **No multi-sig** — teams managing shared funds have nowhere to go on mobile

SolVault fixes all three.

---

## Features

### 📊 Analytics
- Real-time portfolio value with 30-day sparkline
- Per-token breakdown with allocation bars and 24h price change
- Key stats: PnL, transaction count, total fees paid

### ⇄ Transaction UX
- Human-readable transaction feed — type, description, value, timestamp
- Pre-sign review screen: shows exactly what you're approving (action, amounts, slippage, protocol, fee) before you commit
- One-tap Approve or Reject

### ⬡ Multi-Sig Vaults
- Create M-of-N multisig wallets for teams and DAOs
- Propose transactions with on-chain details
- Approve or reject pending signatures with a single tap
- Visual signer status per vault

---

## Tech Stack

| Layer | Choice |
|---|---|
| Wallet | Solflare (via Wallet Adapter) |
| Chain | Solana Mainnet |
| Frontend | React + Tailwind |
| On-chain | Squads Protocol v4 (multi-sig) |
| Data | Helius RPC + DAS API |
| Price feeds | Jupiter Price API |
| Mobile | Eitherway.ai |

---

## Getting Started

```bash
git clone https://github.com/yourhandle/solvault
cd solvault
npm install
npm run dev
```

Connect your Solflare wallet at `localhost:3000` and you're live.

---

## Hackathon Track

- **Track**: Solflare Wallet-First Apps — $2,000
- **Grand Prize**: $3,000
- **Target users**: 2M+ Solflare wallet holders

SolVault is purpose-built for this track. Every feature directly addresses the gaps Solflare listed in their brief.

---

## Roadmap

- [ ] Push notifications for pending multi-sig approvals
- [ ] Transaction simulation before signing (catch errors pre-flight)
- [ ] Historical PnL with tax export (CSV)
- [ ] WalletConnect support for dApp pairing
- [ ] iOS & Android via Eitherway.ai publish

---

## License

MIT
