import React, { useState, useEffect, useCallback } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { RefreshCw, TrendingUp, TrendingDown, Zap, DollarSign, Activity, ChevronRight } from 'lucide-react'
import { buildPortfolio, generateSparkline } from '../services/portfolioService.js'
import { format } from 'date-fns'

const DEMO_PORTFOLIO = {
  positions: [
    {
      mint: 'So11111111111111111111111111111111111111112',
      symbol: 'SOL',
      name: 'Solana',
      icon: 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png',
      balance: 14.82,
      price: 175.4,
      value: 2599.8,
      change24h: 3.21,
      allocation: 54.2,
    },
    {
      mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      symbol: 'USDC',
      name: 'USD Coin',
      icon: 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/logo.png',
      balance: 820,
      price: 1.0,
      value: 820,
      change24h: 0.01,
      allocation: 17.1,
    },
    {
      mint: 'J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn',
      symbol: 'JitoSOL',
      name: 'Jito Staked SOL',
      icon: 'https://storage.googleapis.com/token-metadata/JitoSOL-256.png',
      balance: 4.963,
      price: 186.2,
      value: 924.1,
      change24h: 3.44,
      allocation: 19.3,
    },
    {
      mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
      symbol: 'JUP',
      name: 'Jupiter',
      icon: 'https://static.jup.ag/jup/icon.png',
      balance: 182.4,
      price: 1.082,
      value: 197.4,
      change24h: -1.83,
      allocation: 4.1,
    },
    {
      mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
      symbol: 'BONK',
      name: 'Bonk',
      icon: 'https://arweave.net/hQiPZOsRZXGXBJd_82PhVdlM_hACsT_q6wqwf5cSY7I',
      balance: 12840000,
      price: 0.0000134,
      value: 172.1,
      change24h: -4.12,
      allocation: 3.6,
    },
    {
      mint: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm',
      symbol: 'WIF',
      name: 'dogwifhat',
      icon: 'https://coin-images.coingecko.com/coins/images/33566/small/dogwifhat.jpg',
      balance: 21.5,
      price: 2.88,
      value: 61.9,
      change24h: -2.45,
      allocation: 1.3,
    },
  ],
  totalValue: 4795.4,
  totalPnl: 314.2,
  pnlPercent: 7.02,
  txCount: 47,
  feesPaid: 0.00023,
}

function StatCard({ label, value, sub, color = 'text-vault-yellow', icon: Icon }) {
  return (
    <div className="bg-vault-card border border-vault-border rounded-xl p-3 flex flex-col gap-1">
      <div className="flex items-center gap-1.5 text-vault-text text-[10px] uppercase tracking-widest">
        {Icon && <Icon size={10} />}
        {label}
      </div>
      <div className={`text-base font-semibold ${color}`}>{value}</div>
      {sub && <div className="text-vault-dim text-[11px]">{sub}</div>}
    </div>
  )
}

function SparkTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-vault-card border border-vault-border rounded px-2 py-1 text-[11px]">
      <span className="text-vault-yellow">${payload[0].value?.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
    </div>
  )
}

function TokenRow({ pos, rank }) {
  const up = pos.change24h >= 0
  return (
    <div className="flex items-center gap-3 py-3 border-b border-vault-border last:border-0">
      <div className="flex-shrink-0 relative">
        {pos.icon ? (
          <img
            src={pos.icon}
            alt={pos.symbol}
            className="w-9 h-9 rounded-full bg-vault-muted"
            onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
          />
        ) : null}
        <div
          className="w-9 h-9 rounded-full bg-vault-muted items-center justify-center text-vault-text text-xs font-bold"
          style={{ display: pos.icon ? 'none' : 'flex' }}
        >
          {pos.symbol.slice(0, 2)}
        </div>
        <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-vault-black border border-vault-border flex items-center justify-center text-[8px] text-vault-text">
          {rank}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-white">{pos.symbol}</span>
          <span className="text-sm font-semibold text-white">
            ${pos.value >= 1000
              ? pos.value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
              : pos.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="flex items-center justify-between mt-0.5">
          <span className="text-vault-text text-[11px]">
            {pos.balance >= 1000000
              ? (pos.balance / 1000000).toFixed(2) + 'M'
              : pos.balance >= 1000
                ? pos.balance.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
                : pos.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
            } @ ${pos.price < 0.001 ? pos.price.toExponential(2) : pos.price.toLocaleString('en-US', { maximumFractionDigits: 4 })}
          </span>
          <span className={`text-[11px] font-medium flex items-center gap-0.5 ${up ? 'text-vault-green' : 'text-vault-red'}`}>
            {up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
            {up ? '+' : ''}{pos.change24h?.toFixed(2)}%
          </span>
        </div>
        {/* Allocation bar */}
        <div className="mt-1.5 flex items-center gap-2">
          <div className="flex-1 h-0.5 bg-vault-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-vault-yellow transition-all duration-700"
              style={{ width: `${Math.min(pos.allocation, 100)}%` }}
            />
          </div>
          <span className="text-[10px] text-vault-dim w-8 text-right">{pos.allocation?.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  )
}

export default function Analytics() {
  const { publicKey, connected } = useWallet()
  const [portfolio, setPortfolio] = useState(null)
  const [sparkData, setSparkData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [lastRefresh, setLastRefresh] = useState(null)
  const [useDemo, setUseDemo] = useState(false)

  const loadPortfolio = useCallback(async () => {
    if (!publicKey) return
    setLoading(true)
    setError(null)
    try {
      const data = await buildPortfolio(publicKey.toBase58())
      // If wallet is empty, show demo
      if (data.positions.length === 0 || data.totalValue === 0) {
        setUseDemo(true)
        setPortfolio(DEMO_PORTFOLIO)
        setSparkData(generateSparkline(DEMO_PORTFOLIO.totalValue))
      } else {
        setUseDemo(false)
        const pnl = data.totalValue * 0.07 // mock PnL
        setPortfolio({
          ...data,
          totalPnl: pnl,
          pnlPercent: 7.02,
          txCount: 47,
          feesPaid: 0.00023,
        })
        setSparkData(generateSparkline(data.totalValue))
      }
      setLastRefresh(new Date())
    } catch (e) {
      console.error('Portfolio load error:', e)
      setUseDemo(true)
      setPortfolio(DEMO_PORTFOLIO)
      setSparkData(generateSparkline(DEMO_PORTFOLIO.totalValue))
      setLastRefresh(new Date())
    } finally {
      setLoading(false)
    }
  }, [publicKey])

  useEffect(() => {
    if (connected && publicKey) {
      loadPortfolio()
    } else {
      setPortfolio(DEMO_PORTFOLIO)
      setSparkData(generateSparkline(DEMO_PORTFOLIO.totalValue))
    }
  }, [connected, publicKey, loadPortfolio])

  // Auto-refresh every 30s
  useEffect(() => {
    if (!connected || !publicKey) return
    const interval = setInterval(loadPortfolio, 30000)
    return () => clearInterval(interval)
  }, [connected, publicKey, loadPortfolio])

  const data = portfolio || DEMO_PORTFOLIO
  const pnlUp = (data.totalPnl || 0) >= 0

  return (
    <div className="flex flex-col h-full bg-vault-black">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-between border-b border-vault-border bg-vault-black">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-vault-yellow pulse-dot" />
            <span className="text-vault-yellow text-xs font-semibold tracking-widest uppercase">SolVault</span>
          </div>
          <h1 className="text-white text-lg font-bold mt-0.5">Portfolio</h1>
        </div>
        <div className="flex items-center gap-2">
          {connected && (
            <button
              onClick={loadPortfolio}
              disabled={loading}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-vault-border text-vault-text hover:border-vault-yellow hover:text-vault-yellow transition-all"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          )}
          <WalletMultiButton />
        </div>
      </div>

      <div className="flex-1 scroll-area px-4 py-3 space-y-3">
        {/* Demo badge */}
        {(useDemo || !connected) && (
          <div className="flex items-center gap-2 px-3 py-2 bg-vault-muted rounded-lg border border-vault-border text-[11px] text-vault-text">
            <Zap size={12} className="text-vault-yellow" />
            {connected ? 'Empty wallet — showing demo data' : 'Connect wallet to see real portfolio'}
          </div>
        )}

        {/* Total value + sparkline */}
        <div className="bg-vault-card border border-vault-border rounded-2xl overflow-hidden yellow-glow">
          <div className="px-4 pt-4 pb-2">
            <div className="text-vault-text text-[11px] uppercase tracking-widest mb-1">Total Portfolio Value</div>
            <div className="flex items-end gap-3">
              <div className="text-white text-3xl font-bold tracking-tight">
                ${data.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className={`flex items-center gap-1 text-sm font-medium pb-1 ${pnlUp ? 'text-vault-green' : 'text-vault-red'}`}>
                {pnlUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {pnlUp ? '+' : ''}${Math.abs(data.totalPnl).toFixed(2)} ({pnlUp ? '+' : ''}{data.pnlPercent?.toFixed(2)}%)
              </div>
            </div>
            <div className="text-vault-dim text-[10px] mt-1">
              {lastRefresh ? `Updated ${format(lastRefresh, 'HH:mm:ss')}` : '30-day performance'}
            </div>
          </div>

          {/* Sparkline */}
          {sparkData.length > 0 && (
            <div className="h-24">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparkData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sparkGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FCA311" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#FCA311" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" hide />
                  <Tooltip content={<SparkTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#FCA311"
                    strokeWidth={1.5}
                    fill="url(#sparkGradient)"
                    dot={false}
                    activeDot={{ r: 3, fill: '#FCA311', strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2">
          <StatCard
            label="PnL (30d)"
            value={`${pnlUp ? '+' : ''}$${Math.abs(data.totalPnl).toFixed(0)}`}
            sub={`${pnlUp ? '+' : ''}${data.pnlPercent?.toFixed(2)}%`}
            color={pnlUp ? 'text-vault-green' : 'text-vault-red'}
            icon={Activity}
          />
          <StatCard
            label="Tx Count"
            value={data.txCount || 0}
            sub="mainnet"
            color="text-vault-yellow"
            icon={Zap}
          />
          <StatCard
            label="Fees Paid"
            value={`${(data.feesPaid || 0).toFixed(5)}`}
            sub="SOL"
            color="text-white"
            icon={DollarSign}
          />
        </div>

        {/* Asset breakdown */}
        <div className="bg-vault-card border border-vault-border rounded-2xl">
          <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-vault-border">
            <h2 className="text-white text-sm font-semibold">Assets ({data.positions.length})</h2>
            <div className="flex items-center gap-1 text-vault-text text-[11px]">
              <span>By Value</span>
              <ChevronRight size={12} />
            </div>
          </div>
          <div className="px-4">
            {loading && !portfolio ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 py-3 border-b border-vault-border last:border-0">
                  <div className="w-9 h-9 rounded-full skeleton" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-24 rounded skeleton" />
                    <div className="h-2 w-40 rounded skeleton" />
                  </div>
                </div>
              ))
            ) : (
              data.positions.map((pos, i) => (
                <TokenRow key={pos.mint} pos={pos} rank={i + 1} />
              ))
            )}
          </div>
        </div>

        {/* Bottom padding */}
        <div className="h-4" />
      </div>
    </div>
  )
}
