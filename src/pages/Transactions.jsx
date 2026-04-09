import React, { useState, useEffect } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import {
  ArrowLeftRight, ArrowDownLeft, ArrowUpRight, Coins,
  Wallet, Image, TrendingUp, TrendingDown, Vote, HelpCircle,
  X, CheckCircle, AlertTriangle, ExternalLink, Clock, Info, ChevronDown
} from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import { generateMockTransactions, generatePendingTransaction, TX_TYPES, getTxMeta } from '../services/transactionService.js'

function getTxIcon(type) {
  const icons = {
    [TX_TYPES.SWAP]: ArrowLeftRight,
    [TX_TYPES.TRANSFER_IN]: ArrowDownLeft,
    [TX_TYPES.TRANSFER_OUT]: ArrowUpRight,
    [TX_TYPES.STAKE]: TrendingUp,
    [TX_TYPES.UNSTAKE]: TrendingDown,
    [TX_TYPES.NFT_BUY]: Image,
    [TX_TYPES.DEFI_DEPOSIT]: Coins,
    [TX_TYPES.DEFI_WITHDRAW]: Coins,
    [TX_TYPES.VOTE]: Vote,
    [TX_TYPES.UNKNOWN]: HelpCircle,
  }
  return icons[type] || HelpCircle
}

function PendingSignerModal({ tx, onSign, onReject, signing }) {
  const [showDetails, setShowDetails] = useState(false)

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end justify-center">
      <div className="w-full max-w-md bg-vault-card border-t border-vault-border rounded-t-3xl slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-vault-border">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-vault-yellow pulse-dot" />
            <span className="text-vault-yellow text-xs font-semibold tracking-widest uppercase">Transaction Review</span>
          </div>
          <button
            onClick={onReject}
            className="w-7 h-7 flex items-center justify-center rounded-full bg-vault-muted text-vault-text hover:text-white transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          {/* Protocol badge */}
          <div className="flex items-center justify-between">
            <div className="px-2 py-1 rounded-md bg-vault-muted border border-vault-border text-[11px] text-vault-text font-medium">
              {tx.protocol}
            </div>
            <div className="text-vault-text text-[11px]">
              {tx.programId.slice(0, 8)}...{tx.programId.slice(-6)}
            </div>
          </div>

          {/* Action summary */}
          <div className="bg-vault-black border border-vault-border rounded-xl p-4">
            <div className="text-vault-text text-[11px] uppercase tracking-widest mb-3">You are approving</div>
            <div className="flex items-center gap-4">
              {/* From */}
              <div className="flex-1 text-center">
                <img
                  src={tx.from.icon}
                  alt={tx.from.symbol}
                  className="w-10 h-10 rounded-full mx-auto mb-1 bg-vault-muted"
                  onError={e => { e.target.style.display = 'none' }}
                />
                <div className="text-red-400 font-bold text-base">-{tx.from.amount}</div>
                <div className="text-vault-text text-xs">{tx.from.symbol}</div>
                <div className="text-vault-dim text-[10px]">${tx.from.usdValue.toLocaleString()}</div>
              </div>

              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-vault-muted flex items-center justify-center">
                <ArrowLeftRight size={14} className="text-vault-yellow" />
              </div>

              {/* To */}
              <div className="flex-1 text-center">
                <img
                  src={tx.to.icon}
                  alt={tx.to.symbol}
                  className="w-10 h-10 rounded-full mx-auto mb-1 bg-vault-muted"
                  onError={e => { e.target.style.display = 'none' }}
                />
                <div className="text-green-400 font-bold text-base">+{tx.to.amount}</div>
                <div className="text-vault-text text-xs">{tx.to.symbol}</div>
                <div className="text-vault-dim text-[10px]">${tx.to.usdValue.toLocaleString()}</div>
              </div>
            </div>
          </div>

          {/* Key details */}
          <div className="space-y-2">
            {[
              { label: 'Network Fee', value: `${tx.fee.toFixed(6)} SOL`, sub: '~$0.0009', icon: null },
              tx.slippage != null && { label: 'Max Slippage', value: `${tx.slippage}%`, warn: tx.slippage > 1, icon: null },
              tx.priceImpact != null && { label: 'Price Impact', value: `${tx.priceImpact}%`, good: tx.priceImpact < 0.5, icon: null },
              tx.minReceived != null && { label: 'Min. Received', value: `${tx.minReceived} ${tx.to.symbol}`, icon: null },
            ].filter(Boolean).map((item, i) => (
              <div key={i} className="flex items-center justify-between text-[12px]">
                <span className="text-vault-text">{item.label}</span>
                <span className={item.warn ? 'text-yellow-400' : item.good ? 'text-green-400' : 'text-white font-medium'}>
                  {item.value}
                  {item.sub && <span className="text-vault-dim ml-1">{item.sub}</span>}
                </span>
              </div>
            ))}
          </div>

          {/* Route info */}
          {tx.route && (
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-vault-border text-vault-text text-[11px] hover:border-vault-sub transition-colors"
            >
              <span className="flex items-center gap-1.5"><Info size={11} />Route Details</span>
              <ChevronDown size={12} className={`transition-transform ${showDetails ? 'rotate-180' : ''}`} />
            </button>
          )}
          {showDetails && tx.route && (
            <div className="px-3 py-2 bg-vault-black rounded-lg border border-vault-border space-y-1">
              {tx.route.map((step, i) => (
                <div key={i} className="text-vault-text text-[11px]">{step}</div>
              ))}
            </div>
          )}

          {/* Warning */}
          <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-vault-muted border border-vault-border">
            <AlertTriangle size={12} className="text-vault-yellow mt-0.5 flex-shrink-0" />
            <p className="text-[11px] text-vault-text leading-relaxed">
              This transaction is irreversible. Verify all details before signing.
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="px-5 pb-8 grid grid-cols-2 gap-3">
          <button
            onClick={onReject}
            disabled={signing}
            className="py-3.5 rounded-xl border border-vault-border text-vault-text text-sm font-semibold hover:border-vault-red hover:text-vault-red transition-all"
          >
            Reject
          </button>
          <button
            onClick={onSign}
            disabled={signing}
            className="py-3.5 rounded-xl bg-vault-yellow text-black text-sm font-bold hover:bg-yellow-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden"
          >
            {signing ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-3 h-3 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                Signing...
              </span>
            ) : (
              'Sign & Send'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

function TransactionRow({ tx }) {
  const meta = getTxMeta(tx.type)
  const Icon = getTxIcon(tx.type)
  const isIn = [TX_TYPES.TRANSFER_IN, TX_TYPES.DEFI_WITHDRAW].includes(tx.type)
  const isSwap = tx.type === TX_TYPES.SWAP

  const primaryToken = tx.from || tx.to
  const secondaryToken = isSwap ? tx.to : null

  return (
    <div className="flex items-center gap-3 py-3 border-b border-vault-border last:border-0">
      {/* Icon */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: meta.bgColor, color: meta.color }}
      >
        <Icon size={16} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-white text-sm font-medium">{meta.label}</span>
          <span className={`text-sm font-semibold ${isIn ? 'text-vault-green' : tx.type === TX_TYPES.TRANSFER_OUT ? 'text-vault-red' : 'text-white'}`}>
            {isSwap ? (
              `${tx.from?.amount?.toLocaleString()} → ${tx.to?.amount?.toLocaleString()}`
            ) : isIn ? (
              `+${(tx.from || tx.to)?.amount?.toLocaleString()}`
            ) : tx.type === TX_TYPES.TRANSFER_OUT ? (
              `-${tx.from?.amount?.toLocaleString()}`
            ) : (
              primaryToken?.amount?.toLocaleString() || '—'
            )}
          </span>
        </div>
        <div className="flex items-center justify-between mt-0.5">
          <div className="flex items-center gap-1.5 min-w-0">
            {isSwap ? (
              <div className="flex items-center gap-1">
                {tx.from?.icon && <img src={tx.from.icon} alt="" className="w-3.5 h-3.5 rounded-full" onError={e => { e.target.style.display = 'none' }} />}
                <span className="text-vault-text text-[11px]">{tx.from?.symbol}</span>
                <ArrowLeftRight size={8} className="text-vault-dim" />
                {tx.to?.icon && <img src={tx.to.icon} alt="" className="w-3.5 h-3.5 rounded-full" onError={e => { e.target.style.display = 'none' }} />}
                <span className="text-vault-text text-[11px]">{tx.to?.symbol}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                {primaryToken?.icon && <img src={primaryToken.icon} alt="" className="w-3.5 h-3.5 rounded-full" onError={e => { e.target.style.display = 'none' }} />}
                <span className="text-vault-text text-[11px]">{primaryToken?.symbol}</span>
                {tx.description && (
                  <span className="text-vault-dim text-[10px] truncate ml-1">{tx.description}</span>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-vault-dim text-[10px] flex-shrink-0 ml-2">
            <div className="w-1.5 h-1.5 rounded-full bg-vault-green" />
            {formatDistanceToNow(tx.timestamp, { addSuffix: true })}
          </div>
        </div>
      </div>

      <a
        href={`https://solscan.io/tx/${tx.id}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={e => e.stopPropagation()}
        className="text-vault-dim hover:text-vault-yellow transition-colors flex-shrink-0"
      >
        <ExternalLink size={12} />
      </a>
    </div>
  )
}

export default function Transactions() {
  const { publicKey, connected } = useWallet()
  const [transactions, setTransactions] = useState([])
  const [showPending, setShowPending] = useState(false)
  const [pendingTx, setPendingTx] = useState(null)
  const [signing, setSigning] = useState(false)
  const [signResult, setSignResult] = useState(null)
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    const wallet = publicKey?.toBase58() || 'DemoWallet1111111111111111111111111111111111'
    setTransactions(generateMockTransactions(wallet))
  }, [publicKey])

  function handleShowPending() {
    const wallet = publicKey?.toBase58() || 'DemoWallet1111111111111111111111111111111111'
    setPendingTx(generatePendingTransaction(wallet))
    setShowPending(true)
    setSignResult(null)
  }

  async function handleSign() {
    if (!connected) {
      setSignResult({ error: 'Connect wallet to sign transactions.' })
      setShowPending(false)
      return
    }
    setSigning(true)
    // Simulate signing delay
    await new Promise(r => setTimeout(r, 1800))
    setSigning(false)
    setShowPending(false)
    setSignResult({ success: true, sig: pendingTx.id })
  }

  function handleReject() {
    setShowPending(false)
    setSignResult({ rejected: true })
  }

  const FILTERS = ['ALL', 'SWAP', 'TRANSFER', 'DEFI', 'OTHER']

  const filtered = transactions.filter(tx => {
    if (filter === 'ALL') return true
    if (filter === 'SWAP') return tx.type === TX_TYPES.SWAP
    if (filter === 'TRANSFER') return [TX_TYPES.TRANSFER_IN, TX_TYPES.TRANSFER_OUT].includes(tx.type)
    if (filter === 'DEFI') return [TX_TYPES.DEFI_DEPOSIT, TX_TYPES.DEFI_WITHDRAW, TX_TYPES.STAKE, TX_TYPES.UNSTAKE].includes(tx.type)
    if (filter === 'OTHER') return [TX_TYPES.NFT_BUY, TX_TYPES.VOTE, TX_TYPES.UNKNOWN].includes(tx.type)
    return true
  })

  return (
    <div className="flex flex-col h-full bg-vault-black">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 border-b border-vault-border bg-vault-black">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-vault-yellow pulse-dot" />
              <span className="text-vault-yellow text-xs font-semibold tracking-widest uppercase">SolVault</span>
            </div>
            <h1 className="text-white text-lg font-bold mt-0.5">Transactions</h1>
          </div>
          <div className="flex items-center gap-2">
            <WalletMultiButton />
          </div>
        </div>

        {/* Sign pending tx CTA */}
        <button
          onClick={handleShowPending}
          className="w-full flex items-center justify-between px-4 py-3 bg-vault-yellow-glow border border-vault-yellow-dim rounded-xl mb-2 hover:border-vault-yellow transition-all group"
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-vault-yellow pulse-dot" />
            <span className="text-vault-yellow text-[12px] font-semibold">1 Pending Transaction</span>
          </div>
          <div className="flex items-center gap-1 text-vault-yellow text-[11px] group-hover:gap-2 transition-all">
            Review & Sign <ArrowUpRight size={12} />
          </div>
        </button>

        {/* Sign result notification */}
        {signResult && (
          <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[12px] mb-2 ${
            signResult.success ? 'bg-green-500/10 border border-green-500/30 text-green-400'
            : signResult.rejected ? 'bg-vault-muted border border-vault-border text-vault-text'
            : 'bg-red-500/10 border border-red-500/30 text-red-400'
          }`}>
            {signResult.success ? <CheckCircle size={12} /> : <X size={12} />}
            {signResult.success ? 'Transaction signed and submitted to Solana.' : signResult.rejected ? 'Transaction rejected.' : signResult.error}
          </div>
        )}

        {/* Filters */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all ${
                filter === f
                  ? 'bg-vault-yellow text-black'
                  : 'bg-vault-card border border-vault-border text-vault-text hover:border-vault-sub'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 scroll-area px-4 py-3">
        {/* Date group */}
        <div className="mb-2">
          <div className="text-vault-dim text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2">
            <Clock size={10} />
            Recent Activity
          </div>

          <div className="bg-vault-card border border-vault-border rounded-2xl px-4">
            {filtered.length === 0 ? (
              <div className="py-8 text-center text-vault-text text-sm">No transactions match this filter.</div>
            ) : (
              filtered.map(tx => <TransactionRow key={tx.id} tx={tx} />)
            )}
          </div>
        </div>

        {/* Stats summary */}
        <div className="mt-3 bg-vault-card border border-vault-border rounded-xl px-4 py-3">
          <div className="text-vault-dim text-[10px] uppercase tracking-widest mb-2">30-Day Summary</div>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Total Txns', value: transactions.length },
              { label: 'Volume', value: '$8,421' },
              { label: 'Fees Paid', value: '0.00023 SOL' },
            ].map(s => (
              <div key={s.label}>
                <div className="text-white text-sm font-semibold">{s.value}</div>
                <div className="text-vault-text text-[10px] mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="h-4" />
      </div>

      {/* Pending signer modal */}
      {showPending && pendingTx && (
        <PendingSignerModal
          tx={pendingTx}
          onSign={handleSign}
          onReject={handleReject}
          signing={signing}
        />
      )}
    </div>
  )
}
