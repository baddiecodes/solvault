import { DIALECT_PROXY } from '../config.js'

const cache = new Map()
const CACHE_TTL = 30000 // 30 seconds

function getCached(key) {
  const entry = cache.get(key)
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data
  return null
}
function setCache(key, data) {
  cache.set(key, { data, ts: Date.now() })
}

// Fetch wallet token holdings
export async function fetchHoldings(walletPublicKey) {
  const cacheKey = `holdings_${walletPublicKey}`
  const cached = getCached(cacheKey)
  if (cached) return cached

  const res = await fetch(
    `${DIALECT_PROXY}/api.jup.ag/ultra/v1/holdings/${walletPublicKey}`
  )
  if (!res.ok) throw new Error(`Holdings fetch failed: ${res.status}`)
  const data = await res.json()
  setCache(cacheKey, data)
  return data
}

// Fetch USD prices for multiple mints
export async function fetchPrices(mints) {
  if (!mints.length) return {}
  const ids = mints.join(',')
  const cacheKey = `prices_${ids}`
  const cached = getCached(cacheKey)
  if (cached) return cached

  const res = await fetch(
    `${DIALECT_PROXY}/api.jup.ag/price/v3?ids=${ids}`
  )
  if (!res.ok) throw new Error(`Price fetch failed: ${res.status}`)
  const data = await res.json()
  setCache(cacheKey, data)
  return data
}

// Fetch token metadata for multiple mints via search
export async function fetchTokenMeta(mints) {
  if (!mints.length) return []
  const cacheKey = `meta_${mints.join(',')}`
  const cached = getCached(cacheKey)
  if (cached) return cached

  // Search each mint to get metadata
  const results = []
  const batchSize = 10
  for (let i = 0; i < mints.length; i += batchSize) {
    const batch = mints.slice(i, i + batchSize)
    const promises = batch.map(async (mint) => {
      try {
        const res = await fetch(
          `${DIALECT_PROXY}/api.jup.ag/ultra/v1/search?query=${mint}`
        )
        if (!res.ok) return null
        const tokens = await res.json()
        return Array.isArray(tokens) ? tokens.find(t => t.id === mint) || null : null
      } catch {
        return null
      }
    })
    const batchResults = await Promise.all(promises)
    results.push(...batchResults)
  }

  setCache(cacheKey, results)
  return results
}

// Build portfolio with prices and metadata
export async function buildPortfolio(walletPublicKey) {
  const SOL_MINT = 'So11111111111111111111111111111111111111112'

  const holdings = await fetchHoldings(walletPublicKey)

  const tokenMints = Object.keys(holdings.tokens || {})
  const allMints = [SOL_MINT, ...tokenMints]

  const [prices, metaList] = await Promise.all([
    fetchPrices(allMints),
    fetchTokenMeta(tokenMints),
  ])

  const metaMap = {}
  metaList.forEach(m => { if (m) metaMap[m.id] = m })

  // SOL position
  const solPrice = prices[SOL_MINT]?.usdPrice || 0
  const solBalance = (holdings.uiAmount || 0)
  const solValue = solBalance * solPrice

  const positions = [
    {
      mint: SOL_MINT,
      symbol: 'SOL',
      name: 'Solana',
      icon: 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png',
      balance: solBalance,
      decimals: 9,
      price: solPrice,
      value: solValue,
      change24h: prices[SOL_MINT]?.priceChange24h || 0,
    },
  ]

  // SPL tokens
  for (const [mint, accounts] of Object.entries(holdings.tokens || {})) {
    const account = accounts?.[0]
    if (!account) continue
    const uiAmount = account.uiAmount || 0
    if (uiAmount <= 0) continue

    const priceData = prices[mint]
    const price = priceData?.usdPrice || 0
    const value = uiAmount * price
    const meta = metaMap[mint]

    positions.push({
      mint,
      symbol: meta?.symbol || mint.slice(0, 4).toUpperCase(),
      name: meta?.name || 'Unknown Token',
      icon: meta?.icon || null,
      balance: uiAmount,
      decimals: account.decimals || 6,
      price,
      value,
      change24h: priceData?.priceChange24h || 0,
    })
  }

  // Sort by value desc
  positions.sort((a, b) => b.value - a.value)

  const totalValue = positions.reduce((s, p) => s + p.value, 0)

  // Add allocation %
  positions.forEach(p => {
    p.allocation = totalValue > 0 ? (p.value / totalValue) * 100 : 0
  })

  return { positions, totalValue }
}

// Generate mock 30-day sparkline for a given current value
export function generateSparkline(currentValue, volatility = 0.04) {
  const points = []
  let val = currentValue * (0.85 + Math.random() * 0.1)
  for (let i = 0; i < 30; i++) {
    const change = (Math.random() - 0.48) * volatility * val
    val = Math.max(val + change, val * 0.7)
    points.push({ day: i, value: val })
  }
  // Ensure last point is close to currentValue
  const lastVal = points[points.length - 1].value
  const scale = currentValue / lastVal
  return points.map(p => ({ ...p, value: p.value * scale }))
}
