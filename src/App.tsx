import { useMemo, useState } from 'react'
import './App.css'

type Coin = {
  name: string
  symbol: string
  chain: string
  price: number
  change24h: number
  liquidity: number
  volume24h: number
  marketCap: number
  holders: number
  contractAgeDays: number
  lockedLiquidity: number
  topHolderShare: number
  buyTax: number
  sellTax: number
  verifiedContract: boolean
  renouncedOwnership: boolean
  mintDisabled: boolean
  socialScore: number
}

type Grade = 'A' | 'B' | 'C' | 'D'

const coins: Coin[] = [
  {
    name: 'Doge Guardian',
    symbol: 'DOGU',
    chain: 'Solana',
    price: 0.0042,
    change24h: 18.4,
    liquidity: 1280000,
    volume24h: 860000,
    marketCap: 7200000,
    holders: 18420,
    contractAgeDays: 146,
    lockedLiquidity: 94,
    topHolderShare: 8.2,
    buyTax: 0,
    sellTax: 0,
    verifiedContract: true,
    renouncedOwnership: true,
    mintDisabled: true,
    socialScore: 92,
  },
  {
    name: 'Pepe Shield',
    symbol: 'PESH',
    chain: 'Base',
    price: 0.00081,
    change24h: 6.1,
    liquidity: 540000,
    volume24h: 315000,
    marketCap: 3400000,
    holders: 9210,
    contractAgeDays: 89,
    lockedLiquidity: 88,
    topHolderShare: 12.7,
    buyTax: 1,
    sellTax: 1,
    verifiedContract: true,
    renouncedOwnership: true,
    mintDisabled: true,
    socialScore: 80,
  },
  {
    name: 'Frog Rocket',
    symbol: 'FROK',
    chain: 'Ethereum',
    price: 0.013,
    change24h: -9.7,
    liquidity: 210000,
    volume24h: 188000,
    marketCap: 2600000,
    holders: 4380,
    contractAgeDays: 24,
    lockedLiquidity: 62,
    topHolderShare: 19.8,
    buyTax: 2,
    sellTax: 4,
    verifiedContract: true,
    renouncedOwnership: false,
    mintDisabled: true,
    socialScore: 61,
  },
  {
    name: 'Banana Moon',
    symbol: 'BNMO',
    chain: 'BNB Chain',
    price: 0.00012,
    change24h: 42.3,
    liquidity: 82000,
    volume24h: 272000,
    marketCap: 980000,
    holders: 1710,
    contractAgeDays: 5,
    lockedLiquidity: 21,
    topHolderShare: 38.4,
    buyTax: 8,
    sellTax: 14,
    verifiedContract: false,
    renouncedOwnership: false,
    mintDisabled: false,
    socialScore: 47,
  },
  {
    name: 'Cat Samurai',
    symbol: 'CATS',
    chain: 'Arbitrum',
    price: 0.0029,
    change24h: 3.8,
    liquidity: 760000,
    volume24h: 402000,
    marketCap: 5800000,
    holders: 11240,
    contractAgeDays: 112,
    lockedLiquidity: 91,
    topHolderShare: 9.6,
    buyTax: 0,
    sellTax: 2,
    verifiedContract: true,
    renouncedOwnership: true,
    mintDisabled: true,
    socialScore: 86,
  },
  {
    name: 'Turbo Hamster',
    symbol: 'THAM',
    chain: 'Solana',
    price: 0.00034,
    change24h: -21.5,
    liquidity: 63000,
    volume24h: 71000,
    marketCap: 420000,
    holders: 860,
    contractAgeDays: 2,
    lockedLiquidity: 0,
    topHolderShare: 52.1,
    buyTax: 0,
    sellTax: 0,
    verifiedContract: false,
    renouncedOwnership: false,
    mintDisabled: false,
    socialScore: 35,
  },
]

const riskWeights = {
  verifiedContract: 14,
  renouncedOwnership: 12,
  mintDisabled: 12,
  lockedLiquidity: 18,
  concentration: 16,
  taxes: 12,
  traction: 10,
  age: 6,
}

function clamp(value: number, min = 0, max = 100) {
  return Math.min(Math.max(value, min), max)
}

function formatCompact(value: number) {
  return new Intl.NumberFormat('en', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

function formatCurrency(value: number) {
  if (value < 0.01) {
    return `$${value.toFixed(5)}`
  }

  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 3,
  }).format(value)
}

function scoreCoin(coin: Coin) {
  const score =
    (coin.verifiedContract ? riskWeights.verifiedContract : 0) +
    (coin.renouncedOwnership ? riskWeights.renouncedOwnership : 0) +
    (coin.mintDisabled ? riskWeights.mintDisabled : 0) +
    (clamp(coin.lockedLiquidity) / 100) * riskWeights.lockedLiquidity +
    (clamp(100 - coin.topHolderShare * 2) / 100) * riskWeights.concentration +
    (clamp(100 - (coin.buyTax + coin.sellTax) * 4) / 100) * riskWeights.taxes +
    (clamp(coin.socialScore) / 100) * riskWeights.traction +
    (clamp(coin.contractAgeDays, 0, 120) / 120) * riskWeights.age

  return Math.round(score)
}

function gradeFor(score: number): Grade {
  if (score >= 82) return 'A'
  if (score >= 68) return 'B'
  if (score >= 52) return 'C'
  return 'D'
}

function riskLabel(grade: Grade) {
  if (grade === 'A') return 'Lebih aman'
  if (grade === 'B') return 'Wajib pantau'
  if (grade === 'C') return 'Risiko tinggi'
  return 'Sangat spekulatif'
}

function getWarnings(coin: Coin) {
  const warnings: string[] = []

  if (!coin.verifiedContract) warnings.push('Kontrak belum verified')
  if (!coin.renouncedOwnership) warnings.push('Owner belum renounce')
  if (!coin.mintDisabled) warnings.push('Mint masih aktif')
  if (coin.lockedLiquidity < 70) warnings.push('Likuiditas lock rendah')
  if (coin.topHolderShare > 20) warnings.push('Top holder terlalu dominan')
  if (coin.buyTax + coin.sellTax > 8) warnings.push('Tax transaksi tinggi')

  return warnings
}

function App() {
  const [query, setQuery] = useState('')
  const [chain, setChain] = useState('All')
  const [minimumGrade, setMinimumGrade] = useState<Grade | 'All'>('All')

  const chains = useMemo(() => ['All', ...new Set(coins.map((coin) => coin.chain))], [])

  const scoredCoins = useMemo(
    () =>
      coins
        .map((coin) => {
          const score = scoreCoin(coin)
          const grade = gradeFor(score)

          return { ...coin, score, grade, warnings: getWarnings(coin) }
        })
        .sort((first, second) => second.score - first.score),
    [],
  )

  const filteredCoins = scoredCoins.filter((coin) => {
    const matchesSearch = `${coin.name} ${coin.symbol}`
      .toLowerCase()
      .includes(query.toLowerCase())
    const matchesChain = chain === 'All' || coin.chain === chain
    const matchesGrade = minimumGrade === 'All' || coin.grade <= minimumGrade

    return matchesSearch && matchesChain && matchesGrade
  })

  const bestCoin = scoredCoins[0]
  const riskyCoins = scoredCoins.filter((coin) => coin.grade === 'D').length
  const averageScore = Math.round(
    scoredCoins.reduce((total, coin) => total + coin.score, 0) / scoredCoins.length,
  )

  return (
    <main>
      <section className="hero-section">
        <nav className="nav">
          <span className="brand">MemeGuard</span>
          <a href="#screener">Buka screener</a>
        </nav>

        <div className="hero-grid">
          <div>
            <p className="eyebrow">Crypto meme coin risk dashboard</p>
            <h1>Screener anti rug untuk berburu meme coin lebih disiplin.</h1>
            <p className="hero-copy">
              Skor risiko kontrak, likuiditas, holder besar, tax, dan traction sosial dalam
              satu dashboard sederhana sebelum kamu masuk posisi.
            </p>
            <div className="hero-actions">
              <a className="primary-button" href="#screener">
                Cek token
              </a>
              <a className="secondary-button" href="#methodology">
                Lihat metode skor
              </a>
            </div>
            <p className="disclaimer">
              Bukan financial advice. Tetap DYOR, gunakan risk management, dan jangan all-in.
            </p>
          </div>

          <aside className="hero-card">
            <span className={`grade grade-${bestCoin.grade.toLowerCase()}`}>
              Grade {bestCoin.grade}
            </span>
            <h2>{bestCoin.name}</h2>
            <p>{bestCoin.symbol} punya skor tertinggi di dataset demo hari ini.</p>
            <div className="score-ring" aria-label={`Skor keamanan ${bestCoin.score}`}>
              {bestCoin.score}
            </div>
            <ul className="signal-list">
              <li>Likuiditas lock {bestCoin.lockedLiquidity}%</li>
              <li>Top holder {bestCoin.topHolderShare}%</li>
              <li>Kontrak verified dan mint disabled</li>
            </ul>
          </aside>
        </div>
      </section>

      <section className="stats" aria-label="Ringkasan pasar">
        <article>
          <strong>{scoredCoins.length}</strong>
          <span>Token dipantau</span>
        </article>
        <article>
          <strong>{averageScore}</strong>
          <span>Rata-rata skor</span>
        </article>
        <article>
          <strong>{riskyCoins}</strong>
          <span>Token red flag</span>
        </article>
      </section>

      <section className="panel" id="screener">
        <div className="section-heading">
          <p className="eyebrow">Live-style demo screener</p>
          <h2>Ranking meme coin berdasarkan red flag.</h2>
        </div>

        <div className="filters">
          <label>
            Cari token
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="DOGU, Pepe, Cat..."
            />
          </label>
          <label>
            Chain
            <select value={chain} onChange={(event) => setChain(event.target.value)}>
              {chains.map((chainName) => (
                <option key={chainName}>{chainName}</option>
              ))}
            </select>
          </label>
          <label>
            Minimum grade
            <select
              value={minimumGrade}
              onChange={(event) => setMinimumGrade(event.target.value as Grade | 'All')}
            >
              <option>All</option>
              <option>A</option>
              <option>B</option>
              <option>C</option>
              <option>D</option>
            </select>
          </label>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Token</th>
                <th>Chain</th>
                <th>Harga</th>
                <th>24h</th>
                <th>Likuiditas</th>
                <th>Skor</th>
                <th>Red flag</th>
              </tr>
            </thead>
            <tbody>
              {filteredCoins.map((coin) => (
                <tr key={coin.symbol}>
                  <td>
                    <div className="token-cell">
                      <span>{coin.symbol.slice(0, 2)}</span>
                      <div>
                        <strong>{coin.name}</strong>
                        <small>
                          {coin.symbol} · MC ${formatCompact(coin.marketCap)} ·{' '}
                          {formatCompact(coin.holders)} holders
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>{coin.chain}</td>
                  <td>{formatCurrency(coin.price)}</td>
                  <td className={coin.change24h >= 0 ? 'positive' : 'negative'}>
                    {coin.change24h >= 0 ? '+' : ''}
                    {coin.change24h}%
                  </td>
                  <td>
                    ${formatCompact(coin.liquidity)}
                    <small className="muted">Vol ${formatCompact(coin.volume24h)}</small>
                  </td>
                  <td>
                    <span className={`grade grade-${coin.grade.toLowerCase()}`}>
                      {coin.grade} · {coin.score}
                    </span>
                    <small className="muted">{riskLabel(coin.grade)}</small>
                  </td>
                  <td>
                    <div className="warnings">
                      {coin.warnings.length > 0 ? (
                        coin.warnings.map((warning) => <span key={warning}>{warning}</span>)
                      ) : (
                        <span className="safe">Tidak ada red flag besar</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="methodology" id="methodology">
        <div>
          <p className="eyebrow">Metode skor</p>
          <h2>Fokus ke risiko rug pull, bukan janji profit.</h2>
        </div>
        <div className="method-grid">
          <article>
            <strong>Kontrak</strong>
            <span>Verified, ownership renounced, dan mint function disabled.</span>
          </article>
          <article>
            <strong>Likuiditas</strong>
            <span>Nilai pool, volume harian, dan persentase liquidity lock.</span>
          </article>
          <article>
            <strong>Holder</strong>
            <span>Konsentrasi top holder untuk mendeteksi potensi dump sepihak.</span>
          </article>
          <article>
            <strong>Tax</strong>
            <span>Buy/sell tax tinggi ditandai sebagai friction dan exit risk.</span>
          </article>
        </div>
      </section>
    </main>
  )
}

export default App
