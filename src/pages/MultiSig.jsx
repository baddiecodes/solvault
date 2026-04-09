import React, { useState, useEffect } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import {
  Shield, Plus, Users, CheckCircle, Clock, X, AlertTriangle,
  Copy, Check, ChevronDown, ChevronUp, Trash2, UserPlus,
  Lock, Unlock, ExternalLink, Zap, ArrowUpRight
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

// Local storage key
const STORAGE_KEY = 'solvault_multisig_vaults'

function loadVaults() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveVaults(vaults) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(vaults))
}

function shortPubkey(pk) {
  if (!pk) return ''
  return pk.length > 12 ? `${pk.slice(0, 6)}...${pk.slice(-4)}` : pk
}

const MOCK_PENDING_PROPOSALS = [
  {
    id: 'prop-1',
    title: 'Send 2 SOL to treasury',
    type: 'Transfer',
    amount: '2 SOL',
    to: '7Pah2...k9Mf',
    approvals: 1,
    threshold: 2,
    signers: ['7WmZ...aB3x', '9kLm...dF2p', 'You'],
    signed: [false, false, true],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    status: 'pending',
  },
  {
    id: 'prop-2',
    title: 'Swap 500 USDC → SOL',
    type: 'Swap',
    amount: '500 USDC',
    to: 'Jupiter v6',
    approvals: 2,
    threshold: 2,
    signers: ['7WmZ...aB3x', '9kLm...dF2p', 'You'],
    signed: [true, true, false],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
    status: 'ready',
  },
  {
    id: 'prop-3',
    title: 'Stake 10 SOL via Jito',
    type: 'Stake',
    amount: '10 SOL',
    to: 'Jito Staking',
    approvals: 2,
    threshold: 3,
    signers: ['7WmZ...aB3x', '9kLm...dF2p', 'You'],
    signed: [true, false, true],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
    status: 'pending',
  },
]

const MOCK_VAULTS = [
  {
    id: 'vault-1',
    name: 'Main Treasury',
    address: 'DfXygSm4jCyNCybVYYK6DwvWqjKee8pbDmJGcLWNDXjh',
    balance: '24.8 SOL',
    balanceUsd: '$4,348',
    threshold: 2,
    signers: [
      { address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', label: 'Me' },
      { address: '7WmZk9pQraB3xNFnhiS2C1E8jdMKL4vWsqXpTcUV5Yeo', label: 'Partner' },
      { address: '9kLmwdF2pMNRrQxYvBzJsHT6eCuAX3aPbGiWqoKfStn', label: 'Backup' },
    ],
    proposals: MOCK_PENDING_PROPOSALS,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
  },
  {
    id: 'vault-2',
    name: 'Team Ops',
    address: 'BqRt4mJgPsW9YVa3HdLe6KNxCfUb8oTz2MwX5iQnAEZp',
    balance: '5.2 SOL',
    balanceUsd: '$910',
    threshold: 3,
    signers: [
      { address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', label: 'Me' },
      { address: '7WmZk9pQraB3xNFnhiS2C1E8jdMKL4vWsqXpTcUV5Yeo', label: 'Alice' },
      { address: '9kLmwdF2pMNRrQxYvBzJsHT6eCuAX3aPbGiWqoKfStn', label: 'Bob' },
      { address: 'DfXygSm4jCyNCybVYYK6DwvWqjKee8pbDmJGcLWNDXjh', label: 'Carol' },
    ],
    proposals: [MOCK_PENDING_PROPOSALS[0]],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
  },
]

function ProposalCard({ proposal, onSign }) {
  const statusColor = proposal.status === 'ready' ? 'text-vault-green' : 'text-vault-yellow'
  const progressPct = (proposal.approvals / proposal.threshold) * 100
  const [copied, setCopied] = useState(false)

  function handleSign() {
    onSign(proposal.id)
  }

  return (
    <div className={`rounded-xl border p-3.5 transition-all ${
      proposal.status === 'ready'
        ? 'border-green-500/30 bg-green-500/5'
        : 'border-vault-border bg-vault-black'
    }`}>
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div>
          <div className="text-white text-[13px] font-semibold">{proposal.title}</div>
          <div className="text-vault-text text-[11px] mt-0.5">
            {proposal.type} · {proposal.amount} · {proposal.to}
          </div>
        </div>
        <div className={`flex items-center gap-1 text-[11px] font-medium ${statusColor} flex-shrink-0`}>
          {proposal.status === 'ready' ? <CheckCircle size={11} /> : <Clock size={11} />}
          {proposal.status === 'ready' ? 'Ready' : 'Pending'}
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-2.5">
        <div className="flex items-center justify-between text-[11px] mb-1">
          <span className="text-vault-text">Approvals</span>
          <span className={`font-semibold ${statusColor}`}>{proposal.approvals}/{proposal.threshold}</span>
        </div>
        <div className="h-1 rounded-full bg-vault-muted overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              proposal.status === 'ready' ? 'bg-vault-green' : 'bg-vault-yellow'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Signer bubbles */}
      <div className="flex items-center gap-1.5 mb-3">
        {proposal.signers.map((signer, i) => (
          <div
            key={i}
            className={`px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors ${
              proposal.signed[i]
                ? 'bg-vault-yellow/15 border-vault-yellow/40 text-vault-yellow'
                : 'bg-vault-muted border-vault-border text-vault-dim'
            }`}
          >
            {proposal.signed[i] && <Check size={8} className="inline mr-0.5" />}
            {signer}
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {proposal.status === 'ready' ? (
          <button
            onClick={handleSign}
            className="flex-1 py-2 rounded-lg bg-vault-green text-black text-[12px] font-bold hover:bg-green-400 transition-all"
          >
            Execute Transaction
          </button>
        ) : (
          <button
            onClick={handleSign}
            className="flex-1 py-2 rounded-lg bg-vault-yellow text-black text-[12px] font-bold hover:bg-yellow-400 transition-all"
          >
            Approve
          </button>
        )}
        <button className="px-3 py-2 rounded-lg border border-vault-border text-vault-text text-[12px] hover:border-vault-sub transition-all">
          <X size={12} />
        </button>
      </div>

      <div className="text-vault-dim text-[10px] mt-2">
        Created {formatDistanceToNow(proposal.createdAt, { addSuffix: true })}
      </div>
    </div>
  )
}

function VaultCard({ vault, expanded, onToggle, onSignProposal }) {
  const [copiedAddr, setCopiedAddr] = useState(false)

  function copyAddress() {
    navigator.clipboard.writeText(vault.address)
    setCopiedAddr(true)
    setTimeout(() => setCopiedAddr(false), 2000)
  }

  const pendingCount = vault.proposals.filter(p => p.status === 'pending').length
  const readyCount = vault.proposals.filter(p => p.status === 'ready').length

  return (
    <div className="bg-vault-card border border-vault-border rounded-2xl overflow-hidden">
      {/* Vault header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-4 py-4 hover:bg-vault-muted/30 transition-colors"
      >
        <div className="w-10 h-10 rounded-xl bg-vault-yellow-glow border border-vault-yellow-dim flex items-center justify-center flex-shrink-0">
          <Shield size={18} className="text-vault-yellow" />
        </div>
        <div className="flex-1 text-left min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-white text-sm font-semibold">{vault.name}</span>
            {readyCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-vault-green text-black text-[9px] font-bold flex items-center justify-center">
                {readyCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-vault-text text-[11px]">{vault.threshold}/{vault.signers.length} multisig</span>
            <span className="text-vault-border">·</span>
            <span className="text-vault-yellow text-[11px] font-medium">{vault.balance}</span>
            <span className="text-vault-dim text-[10px]">{vault.balanceUsd}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {pendingCount > 0 && (
            <div className="px-2 py-0.5 rounded-full bg-vault-yellow-glow border border-vault-yellow-dim text-vault-yellow text-[10px] font-medium">
              {pendingCount} pending
            </div>
          )}
          {expanded ? <ChevronUp size={16} className="text-vault-text" /> : <ChevronDown size={16} className="text-vault-text" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-vault-border">
          {/* Address */}
          <div className="px-4 py-3 border-b border-vault-border">
            <div className="text-vault-dim text-[10px] uppercase tracking-widest mb-1.5">Vault Address</div>
            <div className="flex items-center gap-2">
              <code className="text-vault-text text-[11px] flex-1 truncate">{vault.address}</code>
              <button
                onClick={copyAddress}
                className="text-vault-dim hover:text-vault-yellow transition-colors"
              >
                {copiedAddr ? <Check size={12} className="text-vault-green" /> : <Copy size={12} />}
              </button>
              <a
                href={`https://solscan.io/account/${vault.address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-vault-dim hover:text-vault-yellow transition-colors"
              >
                <ExternalLink size={12} />
              </a>
            </div>
          </div>

          {/* Signers */}
          <div className="px-4 py-3 border-b border-vault-border">
            <div className="flex items-center justify-between mb-2">
              <div className="text-vault-dim text-[10px] uppercase tracking-widest">Signers ({vault.signers.length})</div>
              <button className="flex items-center gap-1 text-vault-yellow text-[10px] hover:opacity-80 transition-opacity">
                <UserPlus size={10} /> Add
              </button>
            </div>
            <div className="space-y-2">
              {vault.signers.map((signer, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-vault-muted flex items-center justify-center text-[9px] text-vault-text font-bold">
                      {i + 1}
                    </div>
                    <div>
                      <div className="text-white text-[12px] font-medium">{signer.label}</div>
                      <div className="text-vault-dim text-[10px]">{shortPubkey(signer.address)}</div>
                    </div>
                  </div>
                  <button className="text-vault-dim hover:text-vault-red transition-colors">
                    <Trash2 size={11} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Proposals */}
          <div className="px-4 py-3">
            <div className="flex items-center justify-between mb-2.5">
              <div className="text-vault-dim text-[10px] uppercase tracking-widest">
                Proposals ({vault.proposals.length})
              </div>
              <button className="flex items-center gap-1 text-vault-yellow text-[10px] hover:opacity-80 transition-opacity">
                <Plus size={10} /> New
              </button>
            </div>

            {vault.proposals.length === 0 ? (
              <div className="text-center py-4 text-vault-dim text-[12px]">No active proposals</div>
            ) : (
              <div className="space-y-2.5">
                {vault.proposals.map(p => (
                  <ProposalCard key={p.id} proposal={p} onSign={onSignProposal} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function CreateVaultModal({ onClose, onCreate, myAddress }) {
  const [name, setName] = useState('')
  const [threshold, setThreshold] = useState(2)
  const [signers, setSigners] = useState([myAddress || '', ''])
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  function addSigner() {
    setSigners(s => [...s, ''])
  }

  function removeSigner(i) {
    setSigners(s => s.filter((_, idx) => idx !== i))
  }

  function updateSigner(i, val) {
    setSigners(s => s.map((x, idx) => idx === i ? val : x))
  }

  async function handleCreate() {
    if (!name.trim()) { setError('Vault name required.'); return }
    const validSigners = signers.filter(s => s.trim().length > 20)
    if (validSigners.length < 2) { setError('At least 2 valid signers required.'); return }
    if (threshold > validSigners.length) { setError(`Threshold cannot exceed number of signers (${validSigners.length}).`); return }

    setCreating(true)
    await new Promise(r => setTimeout(r, 1200))
    setCreating(false)

    // Generate a fake vault address
    const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
    const addr = Array.from({ length: 44 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')

    onCreate({
      id: 'vault-' + Date.now(),
      name: name.trim(),
      address: addr,
      balance: '0 SOL',
      balanceUsd: '$0',
      threshold,
      signers: validSigners.map((a, i) => ({
        address: a.trim(),
        label: i === 0 ? 'Me' : `Signer ${i + 1}`,
      })),
      proposals: [],
      createdAt: new Date(),
    })
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end justify-center">
      <div className="w-full max-w-md bg-vault-card border-t border-vault-border rounded-t-3xl slide-up max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-vault-border">
          <span className="text-white font-semibold text-base">Create Multisig Vault</span>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-full bg-vault-muted text-vault-text hover:text-white">
            <X size={14} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scroll-area px-5 py-4 space-y-4">
          {error && (
            <div className="flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-[12px]">
              <AlertTriangle size={12} />
              {error}
            </div>
          )}

          {/* Name */}
          <div>
            <label className="text-vault-dim text-[11px] uppercase tracking-widest block mb-1.5">Vault Name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Team Treasury"
              className="w-full bg-vault-black border border-vault-border rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-vault-yellow transition-colors placeholder:text-vault-sub font-mono"
            />
          </div>

          {/* Threshold */}
          <div>
            <label className="text-vault-dim text-[11px] uppercase tracking-widest block mb-1.5">
              Threshold (required approvals)
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setThreshold(t => Math.max(1, t - 1))}
                className="w-9 h-9 rounded-lg border border-vault-border text-white flex items-center justify-center hover:border-vault-yellow transition-colors text-lg"
              >
                −
              </button>
              <div className="flex-1 text-center text-white text-lg font-bold">
                {threshold} <span className="text-vault-text text-sm font-normal">of {signers.filter(s => s.trim().length > 20).length || '?'}</span>
              </div>
              <button
                onClick={() => setThreshold(t => t + 1)}
                className="w-9 h-9 rounded-lg border border-vault-border text-white flex items-center justify-center hover:border-vault-yellow transition-colors text-lg"
              >
                +
              </button>
            </div>
          </div>

          {/* Signers */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-vault-dim text-[11px] uppercase tracking-widest">Signers</label>
              <button
                onClick={addSigner}
                className="flex items-center gap-1 text-vault-yellow text-[11px] hover:opacity-80"
              >
                <Plus size={10} /> Add
              </button>
            </div>
            <div className="space-y-2">
              {signers.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-vault-muted flex items-center justify-center text-[9px] text-vault-text flex-shrink-0">
                    {i + 1}
                  </div>
                  <input
                    value={s}
                    onChange={e => updateSigner(i, e.target.value)}
                    placeholder={i === 0 ? 'Your wallet address' : `Signer ${i + 1} address`}
                    className="flex-1 bg-vault-black border border-vault-border rounded-lg px-3 py-2 text-white text-[11px] outline-none focus:border-vault-yellow transition-colors placeholder:text-vault-sub font-mono"
                  />
                  {signers.length > 2 && (
                    <button
                      onClick={() => removeSigner(i)}
                      className="text-vault-dim hover:text-vault-red transition-colors"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Info box */}
          <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-vault-muted border border-vault-border">
            <Lock size={12} className="text-vault-yellow mt-0.5 flex-shrink-0" />
            <p className="text-[11px] text-vault-text leading-relaxed">
              A {threshold}-of-{signers.filter(s => s.trim().length > 20).length || '?'} multisig vault requires {threshold} signers to authorize any transaction.
              This vault is simulated — real Squads deployment requires on-chain setup.
            </p>
          </div>
        </div>

        <div className="px-5 pb-8 pt-3 border-t border-vault-border">
          <button
            onClick={handleCreate}
            disabled={creating}
            className="w-full py-3.5 rounded-xl bg-vault-yellow text-black text-sm font-bold hover:bg-yellow-400 transition-all disabled:opacity-50"
          >
            {creating ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-3 h-3 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                Creating Vault...
              </span>
            ) : (
              'Create Vault'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function MultiSig() {
  const { publicKey, connected } = useWallet()
  const [vaults, setVaults] = useState([])
  const [expandedVaultId, setExpandedVaultId] = useState('vault-1')
  const [showCreate, setShowCreate] = useState(false)
  const [signedProposals, setSignedProposals] = useState({})
  const [successMsg, setSuccessMsg] = useState('')

  useEffect(() => {
    const stored = loadVaults()
    if (stored.length > 0) {
      setVaults(stored)
    } else {
      setVaults(MOCK_VAULTS)
    }
    setExpandedVaultId('vault-1')
  }, [])

  function handleCreateVault(vault) {
    const updated = [vault, ...vaults]
    setVaults(updated)
    saveVaults(updated)
    setShowCreate(false)
    setExpandedVaultId(vault.id)
    setSuccessMsg(`Vault "${vault.name}" created successfully.`)
    setTimeout(() => setSuccessMsg(''), 4000)
  }

  function handleSignProposal(proposalId) {
    setSignedProposals(prev => ({ ...prev, [proposalId]: true }))
    setSuccessMsg('Approval submitted. Waiting for other signers.')
    setTimeout(() => setSuccessMsg(''), 4000)
  }

  const totalBalance = vaults.reduce((sum, v) => {
    const num = parseFloat(v.balance.replace(' SOL', '')) || 0
    return sum + num
  }, 0)

  const pendingProposals = vaults.reduce((sum, v) => sum + v.proposals.length, 0)

  return (
    <div className="flex flex-col h-full bg-vault-black">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 border-b border-vault-border bg-vault-black">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-vault-yellow pulse-dot" />
              <span className="text-vault-yellow text-xs font-semibold tracking-widest uppercase">SolVault</span>
            </div>
            <h1 className="text-white text-lg font-bold mt-0.5">Multisig Vaults</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-vault-yellow text-black text-[12px] font-bold rounded-lg hover:bg-yellow-400 transition-all"
            >
              <Plus size={13} /> New Vault
            </button>
            <WalletMultiButton />
          </div>
        </div>
      </div>

      <div className="flex-1 scroll-area px-4 py-3 space-y-3">
        {/* Success message */}
        {successMsg && (
          <div className="flex items-center gap-2 px-3 py-2 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-[12px] slide-up">
            <CheckCircle size={12} />
            {successMsg}
          </div>
        )}

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-vault-card border border-vault-border rounded-xl p-3">
            <div className="text-vault-text text-[10px] uppercase tracking-widest mb-1 flex items-center gap-1">
              <Shield size={9} /> Vaults
            </div>
            <div className="text-white text-base font-bold">{vaults.length}</div>
          </div>
          <div className="bg-vault-card border border-vault-border rounded-xl p-3">
            <div className="text-vault-text text-[10px] uppercase tracking-widest mb-1 flex items-center gap-1">
              <Zap size={9} /> Locked
            </div>
            <div className="text-vault-yellow text-base font-bold">{totalBalance.toFixed(1)} SOL</div>
          </div>
          <div className="bg-vault-card border border-vault-border rounded-xl p-3">
            <div className="text-vault-text text-[10px] uppercase tracking-widest mb-1 flex items-center gap-1">
              <Clock size={9} /> Pending
            </div>
            <div className={`text-base font-bold ${pendingProposals > 0 ? 'text-vault-yellow' : 'text-vault-text'}`}>
              {pendingProposals}
            </div>
          </div>
        </div>

        {/* Connect CTA */}
        {!connected && (
          <div className="flex items-center gap-2 px-3 py-2 bg-vault-muted rounded-lg border border-vault-border text-[11px] text-vault-text">
            <Lock size={12} className="text-vault-yellow" />
            Connect wallet to manage real multisig vaults on-chain
          </div>
        )}

        {/* Vault list */}
        {vaults.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-vault-muted border border-vault-border flex items-center justify-center mb-3">
              <Shield size={24} className="text-vault-dim" />
            </div>
            <div className="text-white font-semibold mb-1">No Vaults Yet</div>
            <div className="text-vault-text text-sm mb-4">Create your first multisig vault to secure team funds.</div>
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-vault-yellow text-black text-sm font-bold rounded-xl"
            >
              <Plus size={15} /> Create Vault
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {vaults.map(vault => (
              <VaultCard
                key={vault.id}
                vault={vault}
                expanded={expandedVaultId === vault.id}
                onToggle={() => setExpandedVaultId(expandedVaultId === vault.id ? null : vault.id)}
                onSignProposal={handleSignProposal}
              />
            ))}
          </div>
        )}

        {/* Squads protocol info */}
        <div className="bg-vault-card border border-vault-border rounded-2xl px-4 py-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-vault-muted flex items-center justify-center flex-shrink-0">
              <Shield size={16} className="text-vault-yellow" />
            </div>
            <div>
              <div className="text-white text-sm font-semibold mb-1">Powered by Squads Protocol</div>
              <div className="text-vault-text text-[11px] leading-relaxed">
                Real multisig on Solana uses Squads v4 — the industry-standard smart account protocol.
                SolVault integrates Squads for on-chain threshold signing with full key custody.
              </div>
              <a
                href="https://squads.so"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-vault-yellow text-[11px] mt-2 hover:opacity-80 transition-opacity"
              >
                Learn more about Squads <ArrowUpRight size={10} />
              </a>
            </div>
          </div>
        </div>

        <div className="h-4" />
      </div>

      {showCreate && (
        <CreateVaultModal
          onClose={() => setShowCreate(false)}
          onCreate={handleCreateVault}
          myAddress={publicKey?.toBase58() || ''}
        />
      )}
    </div>
  )
}
