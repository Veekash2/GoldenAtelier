import { useEffect, useState } from 'react'
import Logo from './Logo.jsx'
import SellerTerms from './SellerTerms.jsx'
import {
  COLLECTIONS, PHOTOS, START_BID, rand, COMMISSION, HOUSE, SORTS, POPULAR_SEARCHES, STOCK_SITES,
  PRINT_SIZES, PRINT_FINISHES, printPrice, LICENCES, MEMBERSHIPS, WORKSHOPS,
  EVENT_TYPES, PORTFOLIO, PROVINCES,
} from './photos.js'
import { useStore, topBid, minNext, isClosed, buyNowOpen, statusFor, shrinkImage } from './store.js'
import { inspectPhoto, checkPhoto, REVERSE_SEARCH } from './copyright.js'
import { isConnected, endpoint, orderPayment, membershipPayment, submitToPayFast } from './payfast.js'
import './App.css'

/* ---------- helpers ---------- */

function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

const timeLeft = (endsAt, now) => {
  const s = Math.max(0, Math.floor((endsAt - now) / 1000))
  if (s === 0) return 'Ended'
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (d) return `${d}d ${h}h ${m}m`
  return `${h}h ${String(m).padStart(2, '0')}m ${String(sec).padStart(2, '0')}s`
}

const fmtDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })

const useEscape = (fn) =>
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && fn()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fn])

function Photo({ src, alt, label, className }) {
  const [failed, setFailed] = useState(!src)
  if (failed)
    return (
      <div className={`placeholder ${className || ''}`} role="img" aria-label={label || alt}>
        <Logo size={64} ring={false} />
        {label && <span>{label}</span>}
        <small>Photo coming soon</small>
      </div>
    )
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
      draggable={false}
      onContextMenu={(e) => e.preventDefault()}
      onError={() => setFailed(true)}
    />
  )
}

// Visible watermark over previews, so photos can't simply be screenshotted and resold.
function Watermark({ by }) {
  return (
    <div className="wm" aria-hidden="true">
      <span>© {by || HOUSE}</span>
      <span>THE GOLDEN ATELIER</span>
      <span>© {by || HOUSE}</span>
    </div>
  )
}

// Only photos that passed review and have no open copyright report are shown to buyers.
const isPublic = (p, a) => a && !a.reported && (p.status ?? 'live') === 'live'

function Price({ full, discount }) {
  if (!discount) return <span className="price">{rand(full)}</span>
  return (
    <span className="price">
      {rand(full * (1 - discount))} <s className="was">{rand(full)}</s>
    </span>
  )
}

/* ---------- layout ---------- */

const NAV = [
  ['#auctions', 'Browse'],
  ['#sell', 'Sell'],
  ['#licensing', 'Licensing'],
  ['#membership', 'Membership'],
  ['#workshops', 'Workshops'],
  ['#events', 'Events'],
  ['#book', 'Get a quote'],
]

function Header({ alerts, onProfile, member }) {
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    document.body.classList.toggle('no-scroll', menu)
  }, [menu])
  const close = () => setMenu(false)

  return (
    <header className="header">
      <a href="#top" className="brand" onClick={close}>
        <Logo size={44} ring={false} />
        <span>The Golden Atelier</span>
      </a>
      <nav className="desktop-nav">
        {NAV.slice(0, 6).map(([href, label]) => (
          <a key={href} href={href}>{label}</a>
        ))}
      </nav>
      <div className="header-actions">
        <button className="nav-cta" onClick={() => { close(); onProfile() }} aria-label={`Open my profile${alerts ? `, ${alerts} updates` : ''}`}>
          <span className="profile-label">{member ? `${member.title} · ` : ''}My profile</span>
          <span className="profile-short" aria-hidden="true">Profile</span>
          {alerts > 0 && <span className="badge">{alerts}</span>}
        </button>
        <button
          className={menu ? 'burger open' : 'burger'}
          onClick={() => setMenu(!menu)}
          aria-label={menu ? 'Close menu' : 'Open menu'}
          aria-expanded={menu}
          aria-controls="mobile-menu"
        >
          <span />
          <span />
          <span />
        </button>
      </div>
      <nav id="mobile-menu" className={menu ? 'mobile-menu open' : 'mobile-menu'} aria-hidden={!menu}>
        {NAV.map(([href, label]) => (
          <a key={href} href={href} onClick={close} tabIndex={menu ? 0 : -1}>{label}</a>
        ))}
        <button className="btn gold wide" onClick={() => { close(); onProfile() }} tabIndex={menu ? 0 : -1}>
          My profile{alerts > 0 ? ` (${alerts})` : ''}
        </button>
      </nav>
    </header>
  )
}

function SearchBox({ value, onChange, onSubmit, big }) {
  return (
    <form
      className={big ? 'search big' : 'search'}
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.()
      }}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search photos: sunset, safari, Cape Town…"
        aria-label="Search photos"
        enterKeyHint="search"
      />
      {value && (
        <button type="button" className="search-clear" onClick={() => onChange('')} aria-label="Clear search">
          ×
        </button>
      )}
      {big && <button type="submit" className="btn gold search-go">Search</button>}
    </form>
  )
}

const goToResults = () => document.getElementById('auctions')?.scrollIntoView({ behavior: 'smooth' })

function Hero({ query, setQuery, count }) {
  return (
    <section className="hero" id="top">
      <Logo size={190} />
      <h1>Light, framed in gold.</h1>
      <p>
        Search {count} original South African photos. Bid from {rand(START_BID)}, buy it now, order prints or license
        them for your business. Photographers: sell your own work with us and keep {Math.round((1 - COMMISSION) * 100)}%.
      </p>
      <SearchBox big value={query} onChange={setQuery} onSubmit={goToResults} />
      <div className="popular">
        <span>Popular:</span>
        {POPULAR_SEARCHES.map((s) => (
          <button
            key={s}
            className="pill"
            onClick={() => {
              setQuery(s)
              goToResults()
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="hero-ctas">
        <a className="btn outline" href="#sell">Sell your photos</a>
        <a className="btn outline" href="#membership">Become a member</a>
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    ['Bids start at R10', 'No reserve. Every original opens at R10.'],
    ['Or buy it now', "Don't want to wait? Take it at the buy-now price."],
    ['Highest bidder wins', 'When the timer runs out, the top bid takes the original.'],
    ['Prints in any size', 'From A5 to A0, on paper, canvas or framed.'],
  ]
  return (
    <section className="how">
      {steps.map(([t, d], i) => (
        <div key={t}>
          <span className="step">{i + 1}</span>
          <strong>{t}</strong>
          <p>{d}</p>
        </div>
      ))}
    </section>
  )
}

/* ---------- auctions ---------- */

const currentPrice = (a) => (a.sold ? a.sold.price : topBid(a) ?? START_BID)

// Every word typed must appear somewhere in the photo's title, tags, place, collection or photographer.
const matches = (p, words) => {
  if (!words.length) return true
  const hay = [p.title, p.collection, p.location, p.photographer, ...(p.tags || [])].join(' ').toLowerCase()
  return words.every((w) => hay.includes(w))
}

function Auctions({ store, onOpen, now, query = '', setQuery }) {
  const [filter, setFilter] = useState('All')
  const [sort, setSort] = useState('ending')
  const [buyNowOnly, setBuyNowOnly] = useState(false)
  const [liveOnly, setLiveOnly] = useState(false)
  const { auctions, name } = store.state

  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const list = store.allPhotos
    .filter((p) => isPublic(p, auctions[p.id]))
    .filter((p) => filter === 'All' || p.collection === filter)
    .filter((p) => matches(p, words))
    .filter((p) => !buyNowOnly || buyNowOpen(p, auctions[p.id], now))
    .filter((p) => !liveOnly || !isClosed(auctions[p.id], now))
    .sort((x, y) => {
      const a = auctions[x.id]
      const b = auctions[y.id]
      if (sort === 'newest') return (y.addedAt ?? y.id) - (x.addedAt ?? x.id)
      if (sort === 'price-low') return currentPrice(a) - currentPrice(b)
      if (sort === 'price-high') return currentPrice(b) - currentPrice(a)
      if (sort === 'bids') return b.bids.length - a.bids.length
      // ending soon: live auctions first, soonest first
      const ca = isClosed(a, now)
      const cb = isClosed(b, now)
      if (ca !== cb) return ca ? 1 : -1
      return a.endsAt - b.endsAt
    })

  const clearAll = () => {
    setQuery('')
    setFilter('All')
    setBuyNowOnly(false)
    setLiveOnly(false)
  }

  return (
    <section className="shop" id="auctions">
      <h2 className="section-title">Browse &amp; bid</h2>
      <p className="lead-dark">Search, bid from R10, buy it now, or order a print in your size. Click any photo.</p>

      <div className="toolbar">
        <SearchBox value={query} onChange={setQuery} />
        <label className="sort">
          <span>Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </label>
      </div>

      <div className="filters">
        {COLLECTIONS.map((c) => (
          <button key={c} className={filter === c ? 'chip on' : 'chip'} onClick={() => setFilter(c)}>
            {c}
          </button>
        ))}
        <button className={buyNowOnly ? 'chip on' : 'chip'} onClick={() => setBuyNowOnly(!buyNowOnly)} aria-pressed={buyNowOnly}>
          Buy now available
        </button>
        <button className={liveOnly ? 'chip on' : 'chip'} onClick={() => setLiveOnly(!liveOnly)} aria-pressed={liveOnly}>
          Live auctions only
        </button>
      </div>

      <p className="results-count" aria-live="polite">
        {list.length} {list.length === 1 ? 'photo' : 'photos'}
        {query && <> for “{query}”</>}
      </p>

      {list.length === 0 && (
        <div className="no-results">
          <strong>No photos match your search.</strong>
          <p>Try fewer words, or one of these:</p>
          <div className="popular dark">
            {POPULAR_SEARCHES.map((s) => (
              <button key={s} className="pill" onClick={() => { clearAll(); setQuery(s) }}>{s}</button>
            ))}
          </div>
          <button className="link" onClick={clearAll}>Clear search and filters</button>
        </div>
      )}

      <div className="grid">
        {list.map((p) => {
          const a = auctions[p.id]
          const closed = isClosed(a, now)
          const bid = topBid(a)
          const soon = !closed && a.endsAt - now < 3600 * 1000
          const st = statusFor(a, name, now)
          return (
            <button key={p.id} className="card" onClick={() => onOpen(p)}>
              <div className="frame">
                <Photo src={p.img} alt={p.title} label={p.title} />
                <Watermark by={p.photographer} />
                <span className={`timer ${closed ? 'ended' : soon ? 'soon' : ''}`}>
                  {a.sold ? 'Sold · bought now' : closed ? 'Auction ended' : `Ends in ${timeLeft(a.endsAt, now)}`}
                </span>
                {st && <span className={`status-tag ${st.key}`}>{st.label}</span>}
              </div>
              <div className="card-info">
                <span>{p.title}</span>
              </div>
              <div className="card-by muted small">
                {p.photographer === HOUSE ? p.location : `by ${p.photographer} · ${p.location}`}
              </div>
              <div className="card-meta">
                <span>
                  {a.sold ? 'Sold for ' : closed ? (bid ? 'Sold for ' : 'No bids') : bid ? 'Current bid ' : 'Starting bid '}
                  {(a.sold || bid || !closed) && <strong>{rand(a.sold ? a.sold.price : bid ?? START_BID)}</strong>}
                </span>
                <span className="muted small">{a.bids.length} bids</span>
              </div>
              {buyNowOpen(p, a, now) && <div className="buy-tag">Buy now {rand(p.buyNow)}</div>}
            </button>
          )
        })}
      </div>
    </section>
  )
}

function NameField({ store, error, clearError }) {
  return (
    <label className="field">
      Your name (shown on bids and orders)
      <input
        value={store.state.name}
        onChange={(e) => {
          store.setName(e.target.value)
          clearError()
        }}
      />
      {error && <span className="error">{error}</span>}
    </label>
  )
}

function BidTab({ photo, store, now }) {
  const a = store.state.auctions[photo.id]
  const closed = isClosed(a, now)
  const min = minNext(a)
  const name = store.state.name.trim()
  const [amount, setAmount] = useState(String(min))
  const [error, setError] = useState('')
  const [nameErr, setNameErr] = useState('')
  const [msg, setMsg] = useState('')
  const st = statusFor(a, name, now)

  const needName = () => {
    if (name) return false
    setNameErr('Enter your name first')
    return true
  }

  const submit = (e) => {
    e.preventDefault()
    if (needName()) return
    const n = Number(amount)
    if (!amount || !Number.isInteger(n)) return setError('Enter a whole rand amount')
    if (n < min) return setError(`Your bid must be at least ${rand(min)}`)
    if (n >= photo.buyNow && buyNowOpen(photo, a, now))
      return setError(`That's at or above the buy-now price. Use "Buy now" for ${rand(photo.buyNow)} instead.`)
    store.placeBid(photo, name, n)
    setAmount(String(n + 5))
    setError('')
    setMsg("Bid placed. You're the highest bidder. Track it in My profile.")
  }

  const buy = () => {
    if (needName()) return
    store.buyNow(photo, name)
    setMsg('')
  }

  return (
    <>
      <div className="bid-status">
        <div>
          <span className="muted small">{a.sold ? 'Sold for' : closed ? 'Final bid' : a.bids.length ? 'Current bid' : 'Starting bid'}</span>
          <span className="price">{rand(a.sold ? a.sold.price : topBid(a) ?? START_BID)}</span>
        </div>
        <div>
          <span className="muted small">{closed ? 'Status' : 'Time left'}</span>
          <span className="time">{a.sold ? 'Sold' : timeLeft(a.endsAt, now)}</span>
        </div>
      </div>

      {st && <p className={`status-line ${st.key}`}>Your status: <strong>{st.label}</strong></p>}

      {a.sold && (
        <p className="winner">
          {a.sold.by === name ? 'You bought this original. It has been added to your orders.' : `Bought outright by ${a.sold.by}.`}
        </p>
      )}
      {!a.sold && closed && (
        <p className="winner">{a.bids.length ? <>Won by <strong>{a.bids[0].name}</strong>.</> : 'This auction closed with no bids.'}</p>
      )}

      {!closed && (
        <>
          <NameField store={store} error={nameErr} clearError={() => setNameErr('')} />
          {buyNowOpen(photo, a, now) && (
            <div className="buynow-box">
              <div>
                <strong>Buy it now</strong>
                <span className="muted small">Skip the auction: signed original print + digital file.</span>
              </div>
              <button type="button" className="btn green" onClick={buy}>
                Buy now {rand(photo.buyNow)}
              </button>
            </div>
          )}
          <form onSubmit={submit} noValidate>
            <label className="field">
              Or place a bid (minimum {rand(min)})
              <div className="rand-input">
                <span>R</span>
                <input
                  inputMode="numeric"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value.replace(/[^\d]/g, ''))
                    setError('')
                  }}
                />
              </div>
            </label>
            <div className="quick">
              {[min, min + 20, min + 50].map((q) => (
                <button type="button" key={q} className="chip" onClick={() => { setAmount(String(q)); setError('') }}>
                  {rand(q)}
                </button>
              ))}
            </div>
            {error && <p className="error">{error}</p>}
            {msg && !error && <p className="ok">{msg}</p>}
            <button className="btn gold wide" type="submit">Place bid</button>
          </form>
        </>
      )}

      {a.bids.length > 0 && (
        <>
          <h3 className="history-title">Bid history</h3>
          <ul className="history">
            {a.bids.slice(0, 6).map((b) => (
              <li key={b.at}>
                <span>{b.name === name ? `${b.name} (you)` : b.name}</span>
                <strong>{rand(b.amount)}</strong>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

function PrintTab({ photo, store }) {
  const [size, setSize] = useState('a4')
  const [finish, setFinish] = useState('paper')
  const [nameErr, setNameErr] = useState('')
  const [added, setAdded] = useState(false)
  const discount = store.member?.discount || 0
  const full = printPrice(size, finish)

  const add = () => {
    if (!store.state.name.trim()) return setNameErr('Enter your name first')
    const s = PRINT_SIZES.find((x) => x.id === size)
    const f = PRINT_FINISHES.find((x) => x.id === finish)
    store.addOrder({ kind: 'Print', title: photo.title, detail: `${s.label} ${s.dims} · ${f.label}`, price: full * (1 - discount) })
    setAdded(true)
  }

  return (
    <>
      <p className="muted small">Open-edition prints on archival paper. The bigger the print, the higher the price.</p>
      <fieldset>
        <legend>Size</legend>
        <div className="size-grid">
          {PRINT_SIZES.map((s) => (
            <button
              key={s.id}
              type="button"
              className={size === s.id ? 'size on' : 'size'}
              onClick={() => { setSize(s.id); setAdded(false) }}
            >
              <strong>{s.label}</strong>
              <span>{s.dims}</span>
              <em>{rand(printPrice(s.id, finish))}</em>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Finish</legend>
        {PRINT_FINISHES.map((f) => (
          <label key={f.id} className={finish === f.id ? 'opt on' : 'opt'}>
            <input type="radio" name="finish" checked={finish === f.id} onChange={() => { setFinish(f.id); setAdded(false) }} />
            {f.label}
            {f.mult > 1 && <span className="muted small"> · +{Math.round((f.mult - 1) * 100)}%</span>}
          </label>
        ))}
      </fieldset>
      <NameField store={store} error={nameErr} clearError={() => setNameErr('')} />
      {discount > 0 && <p className="ok small">{store.member.title} member: {discount * 100}% off prints applied.</p>}
      <div className="buy-row">
        <Price full={full} discount={discount} />
        <button className="btn gold" onClick={add}>Add print to order</button>
      </div>
      {added && <p className="ok">Added to your orders in My profile.</p>}
    </>
  )
}

function LicenceTab({ photo, store }) {
  const [pick, setPick] = useState('web')
  const [nameErr, setNameErr] = useState('')
  const [added, setAdded] = useState(false)
  const discount = store.member?.id === 'studio' ? store.member.discount : 0
  const lic = LICENCES.find((l) => l.id === pick)

  const add = () => {
    if (!store.state.name.trim()) return setNameErr('Enter your name first')
    store.addOrder({ kind: 'Licence', title: photo.title, detail: `${lic.title} licence`, price: lic.price * (1 - discount) })
    setAdded(true)
  }

  return (
    <>
      <p className="muted small">Use this image in your business. Every licence comes with a downloadable certificate.</p>
      <fieldset>
        <legend>Licence type</legend>
        {LICENCES.map((l) => (
          <label key={l.id} className={pick === l.id ? 'opt lic on' : 'opt lic'}>
            <input type="radio" name="lic" checked={pick === l.id} onChange={() => { setPick(l.id); setAdded(false) }} />
            <span>
              <strong>{l.title} · {rand(l.price)}</strong>
              <span className="muted small">{l.use}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <NameField store={store} error={nameErr} clearError={() => setNameErr('')} />
      {discount > 0 && <p className="ok small">Studio member: 25% off licences applied.</p>}
      <div className="buy-row">
        <Price full={lic.price} discount={discount} />
        <button className="btn gold" onClick={add}>Add licence to order</button>
      </div>
      {added && <p className="ok">Added to your orders in My profile.</p>}
    </>
  )
}

function ReportCopyright({ photo, store, onDone }) {
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ name: '', email: '', proof: '', good: false })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => {
    setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
    setErrors({ ...errors, [k]: undefined })
  }

  if (!open)
    return (
      <p className="small report-line">
        Is this your photo? <button className="link inline" onClick={() => setOpen(true)}>Report a copyright problem</button>
      </p>
    )
  if (sent)
    return (
      <div className="report-box">
        <strong>Thank you. We've received your report.</strong>
        <p className="small">
          The photo is now hidden from buyers and any payout to the seller is on hold while we investigate. We'll email
          you within 2 working days.
        </p>
        <button className="link" onClick={onDone}>Close</button>
      </div>
    )

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (!f.name.trim()) errs.name = 'Enter your full name'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) errs.email = 'Enter a valid email'
    if (f.proof.trim().length < 10) errs.proof = 'Tell us how you can show it is yours (e.g. a link to the original, or that you have the camera file)'
    if (!f.good) errs.good = 'Please confirm this statement'
    setErrors(errs)
    if (Object.keys(errs).length) return
    store.reportPhoto(photo.id, { name: f.name.trim(), email: f.email.trim(), proof: f.proof.trim() })
    setSent(true)
  }
  const err = (k) => errors[k] && <span className="error">{errors[k]}</span>

  return (
    <form className="report-box" onSubmit={submit} noValidate>
      <strong>Report a copyright problem</strong>
      <p className="small muted">
        A take-down notice under section 77 of the ECT Act. See our{' '}
        <a href="#seller-terms" onClick={onDone}>Seller Terms</a>.
      </p>
      <label className="field">Your full name<input value={f.name} onChange={set('name')} />{err('name')}</label>
      <label className="field">Your email<input type="email" value={f.email} onChange={set('email')} />{err('email')}</label>
      <label className="field">
        How can you show this photo is yours?
        <textarea rows={3} value={f.proof} onChange={set('proof')} placeholder="Link to where you published it first, or say you have the original camera file" />
        {err('proof')}
      </label>
      <label className="check">
        <input type="checkbox" checked={f.good} onChange={set('good')} />
        <span>I believe in good faith that this photo is being used without my permission, and the information I've given is true.</span>
      </label>
      {err('good')}
      <div className="buy-row">
        <button type="button" className="link" onClick={() => setOpen(false)}>Cancel</button>
        <button className="btn green" type="submit">Send report</button>
      </div>
    </form>
  )
}

function PhotoModal({ photo, store, now, onClose, initialTab = 'bid' }) {
  const [tab, setTab] = useState(initialTab)
  useEscape(onClose)
  const tabs = [
    ['bid', 'Bid or buy'],
    ['print', 'Prints'],
    ['licence', 'License'],
  ]

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={photo.title} onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <div className="modal-media">
          <Photo src={photo.img} alt={photo.title} label={photo.title} className="modal-img" />
          <Watermark by={photo.photographer} />
        </div>
        <div className="modal-body">
          <span className="eyebrow">
            {photo.collection} · {photo.location}
            {photo.photographer !== HOUSE && <> · by {photo.photographer}</>}
          </span>
          <h2>{photo.title}</h2>
          <div className="tabs" role="tablist">
            {tabs.map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'tab on' : 'tab'} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>
          {tab === 'bid' && <BidTab photo={photo} store={store} now={now} />}
          {tab === 'print' && <PrintTab photo={photo} store={store} />}
          {tab === 'licence' && <LicenceTab photo={photo} store={store} />}
          <p className="muted small demo-note">Demo: saved in this browser only. No payment is taken.</p>
          <ReportCopyright photo={photo} store={store} onDone={onClose} />
        </div>
      </div>
    </div>
  )
}

/* ---------- PayFast checkout ---------- */

// checkout = { type: 'order' } or { type: 'membership', plan }
function Checkout({ checkout, store, onClose }) {
  useEscape(onClose)
  const unpaid = store.state.orders.filter((o) => !o.paid)
  const isMember = checkout.type === 'membership'
  const plan = checkout.plan
  const [email, setEmail] = useState(store.state.email || '')
  const [errors, setErrors] = useState({})
  const [preview, setPreview] = useState(null)
  const [done, setDone] = useState(false)
  const name = store.state.name

  const total = isMember ? plan.price : unpaid.reduce((s, o) => s + o.price, 0)

  const pay = (e) => {
    e.preventDefault()
    const errs = {}
    if (!name.trim()) errs.name = 'Enter your name'
    if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = 'Enter a valid email for your receipt'
    setErrors(errs)
    if (Object.keys(errs).length) return
    store.setEmail(email)
    const fields = isMember
      ? membershipPayment({ buyer: name, email, plan })
      : orderPayment({ buyer: name, email, orders: unpaid })
    if (isConnected()) submitToPayFast(fields)
    else setPreview(fields)
  }

  const simulate = () => {
    if (isMember) store.join(plan.id)
    else store.markPaid(unpaid.map((o) => o.id), preview.m_payment_id)
    setDone(true)
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal checkout" role="dialog" aria-modal="true" aria-label="Checkout" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <div className="modal-body">
          <span className="eyebrow">Secure checkout</span>
          <h2>{isMember ? `${plan.title} membership` : 'Pay for your order'}</h2>

          {done ? (
            <div className="sent plain">
              <Logo size={100} />
              <p>{isMember ? `Welcome, ${plan.title} member!` : 'Payment received. Thank you!'}</p>
              <p className="muted small">Demo only: no real payment was made.</p>
              <button className="btn gold" onClick={onClose}>Done</button>
            </div>
          ) : preview ? (
            <>
              <div className="pf-notice">
                <strong>PayFast is not connected yet</strong>
                <span>
                  The site is using placeholder settings, so nothing was sent. When connected, these fields are posted
                  to <code>{endpoint()}</code>.
                </span>
              </div>
              <table className="pf-fields">
                <tbody>
                  {Object.entries(preview).map(([k, v]) => (
                    <tr key={k}>
                      <th>{k}</th>
                      <td>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button className="btn green wide" onClick={simulate}>Simulate a successful payment (demo)</button>
              <button className="link" onClick={() => setPreview(null)}>← Back</button>
            </>
          ) : (
            <form onSubmit={pay} noValidate>
              <ul className="orders">
                {isMember ? (
                  <li>
                    <div>
                      <span className="eyebrow">Monthly subscription</span>
                      <strong>{plan.title}</strong>
                      <span className="muted small">Billed monthly until you cancel</span>
                    </div>
                    <span>{rand(plan.price)}/month</span>
                  </li>
                ) : (
                  unpaid.map((o) => (
                    <li key={o.id}>
                      <div>
                        <span className="eyebrow">{o.kind}</span>
                        <strong>{o.title}</strong>
                        <span className="muted small">{o.detail}</span>
                      </div>
                      <span>{rand(o.price)}</span>
                    </li>
                  ))
                )}
              </ul>
              <div className="total">
                <span>{isMember ? 'First payment today' : 'Total'}</span>
                <strong>{rand(total)}</strong>
              </div>
              <label className="field">
                Full name
                <input value={name} onChange={(e) => { store.setName(e.target.value); setErrors({ ...errors, name: undefined }) }} />
                {errors.name && <span className="error">{errors.name}</span>}
              </label>
              <label className="field">
                Email for your receipt
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors({ ...errors, email: undefined }) }} />
                {errors.email && <span className="error">{errors.email}</span>}
              </label>
              <button className="btn payfast wide" type="submit">
                Pay {rand(total)} with PayFast
              </button>
              <p className="muted small center">
                Card, Instant EFT, SnapScan, Zapper and more via PayFast.
                {!isConnected() && ' (Placeholder mode: no payment will be taken.)'}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

function PaymentBanner() {
  const [status, setStatus] = useState(() => new URLSearchParams(window.location.search).get('payment'))
  if (!status) return null
  const dismiss = () => {
    window.history.replaceState(null, '', window.location.pathname)
    setStatus(null)
  }
  return (
    <div className={`pay-banner ${status}`} role="status">
      {status === 'success'
        ? 'Payment complete. Thank you! A receipt from PayFast is on its way to your email.'
        : 'Payment cancelled. Nothing was charged. Your order is still in My profile.'}
      <button className="link" onClick={dismiss} aria-label="Dismiss">×</button>
    </div>
  )
}

/* ---------- profile ---------- */

function Profile({ store, open, onClose, onOpenPhoto, onCheckout, now }) {
  const { name, auctions, orders } = store.state
  const trimmed = name.trim()
  const mine = store.state.uploads
  const earned = (a) => (a.sold ? a.sold.price : 0)
  const rows = store.allPhotos.filter((p) => auctions[p.id]).map((p) => ({ p, a: auctions[p.id], st: statusFor(auctions[p.id], trimmed, now) })).filter((r) => r.st)
  const myTop = (a) => a.bids.find((b) => b.name === trimmed)?.amount
  const total = orders.filter((o) => !o.paid).reduce((s, o) => s + o.price, 0)

  return (
    <>
      <div className={open ? 'scrim show' : 'scrim'} onClick={onClose} />
      <aside className={open ? 'drawer open' : 'drawer'} aria-hidden={!open} aria-label="My profile">
        <div className="drawer-head">
          <h2>My profile</h2>
          <button className="close" onClick={onClose} aria-label="Close profile">×</button>
        </div>

        <label className="field">
          Name
          <input value={name} placeholder="Enter your name to see your bids" onChange={(e) => store.setName(e.target.value)} />
        </label>

        <div className="member-card">
          {store.member ? (
            <>
              <span className="eyebrow">Membership</span>
              <strong>{store.member.title} · {rand(store.member.price)}/month</strong>
              <button className="link" onClick={store.leave}>Cancel membership</button>
            </>
          ) : (
            <>
              <span className="eyebrow">Membership</span>
              <strong>Not a member yet</strong>
              <a className="link" href="#membership" onClick={onClose}>See plans from R99/month →</a>
            </>
          )}
        </div>

        <h3 className="drawer-sub">My bids</h3>
        {!trimmed ? (
          <p className="muted small">Enter your name above to see your bids.</p>
        ) : rows.length === 0 ? (
          <p className="muted small">No bids yet. <a href="#auctions" onClick={onClose}>Browse the auctions →</a></p>
        ) : (
          <ul className="bids">
            {rows.map(({ p, a, st }) => (
              <li key={p.id}>
                <Photo src={p.img} alt="" className="thumb" />
                <div>
                  <strong>{p.title}</strong>
                  <span className="small">
                    {a.sold ? `Bought for ${rand(a.sold.price)}` : <>Your bid {rand(myTop(a))} · Top bid {rand(topBid(a))}</>}
                  </span>
                  <span className="muted small">{isClosed(a, now) ? 'Closed' : `Ends in ${timeLeft(a.endsAt, now)}`}</span>
                </div>
                <div className="bid-side">
                  <span className={`badge-status ${st.key}`}>{st.label}</span>
                  {st.key === 'outbid' && (
                    <button className="link small" onClick={() => onOpenPhoto(p)}>Bid again</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <h3 className="drawer-sub">My photos for sale</h3>
        {mine.length === 0 ? (
          <p className="muted small">
            You haven't listed any photos. <a href="#sell" onClick={onClose}>Sell your photos →</a>
          </p>
        ) : (
          <>
            <ul className="bids">
              {mine.map((p) => {
                const a = auctions[p.id]
                const closed = isClosed(a, now)
                const top = topBid(a)
                const salePrice = a.sold ? a.sold.price : closed && top ? top : null
                const inReview = p.status === 'review'
                const reported = Boolean(a.reported)
                return (
                  <li key={p.id}>
                    <Photo src={p.img} alt="" className="thumb" />
                    <div>
                      <strong>{p.title}</strong>
                      <span className="small">
                        {salePrice
                          ? <>Sold for {rand(salePrice)} · you get <b>{rand(salePrice * KEEP)}</b></>
                          : <>Top bid {rand(top ?? START_BID)} · {a.bids.length} bids</>}
                      </span>
                      {inReview ? (
                        <span className="review-note small">
                          In review before going live: {p.check?.flags?.join(' ') || 'manual check'}
                          <span className="muted">
                            {' '}Staff check with:{' '}
                            {REVERSE_SEARCH.map((r, i) => (
                              <span key={r.name}>
                                {i > 0 && ' · '}
                                <a href={r.url} target="_blank" rel="noopener noreferrer">{r.name}</a>
                              </span>
                            ))}
                          </span>
                        </span>
                      ) : reported ? (
                        <span className="review-note small">
                          Copyright report received. Hidden from buyers and payout on hold while we check it.
                        </span>
                      ) : (
                        <span className="muted small">
                          {closed ? (salePrice ? 'Sold' : 'Ended, no bids') : `Ends in ${timeLeft(a.endsAt, now)}`}
                          {!salePrice && ` · if it sells now you'd get ${rand((top ?? START_BID) * KEEP)}`}
                        </span>
                      )}
                    </div>
                    <div className="bid-side">
                      <span className={`badge-status ${reported || inReview ? 'outbid' : salePrice ? 'won' : closed ? 'lost' : 'winning'}`}>
                        {reported ? 'On hold' : inReview ? 'In review' : salePrice ? 'Sold' : closed ? 'Unsold' : 'Live'}
                      </span>
                      {inReview && (
                        <button className="link small" onClick={() => store.approveUpload(p.id)} title="Demo: in real life a staff member approves this">
                          Approve (staff demo)
                        </button>
                      )}
                      {reported && (
                        <button className="link small" onClick={() => store.clearReport(p.id)} title="Demo: in real life staff resolve the report">
                          Resolve (staff demo)
                        </button>
                      )}
                      {!salePrice && (
                        <button className="link small" onClick={() => confirm(`Remove “${p.title}” from sale?`) && store.removeUpload(p.id)}>
                          Remove
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
            <div className="total">
              <span>Your earnings so far ({pct(KEEP)})</span>
              <strong>{rand(mine.reduce((s, p) => s + (store.state.auctions[p.id].reported ? 0 : earned(store.state.auctions[p.id])) * KEEP, 0))}</strong>
            </div>
          </>
        )}

        <h3 className="drawer-sub">My orders</h3>
        {orders.length === 0 ? (
          <p className="muted small">No orders yet. Prints, licences, workshops and buy-now purchases show up here.</p>
        ) : (
          <>
            <ul className="orders">
              {orders.map((o) => (
                <li key={o.id}>
                  <div>
                    <span className="eyebrow">{o.kind}</span>
                    <strong>{o.title}</strong>
                    <span className="muted small">{o.detail}</span>
                  </div>
                  <div className="bid-side">
                    <span>{rand(o.price)}</span>
                    {o.paid ? (
                      <span className="badge-status won">Paid</span>
                    ) : (
                      o.kind !== 'Original' && (
                        <button className="link small" onClick={() => store.removeOrder(o.id)}>Remove</button>
                      )
                    )}
                  </div>
                </li>
              ))}
            </ul>
            {total > 0 ? (
              <>
                <div className="total">
                  <span>To pay</span>
                  <strong>{rand(total)}</strong>
                </div>
                <button className="btn payfast wide" onClick={onCheckout}>
                  Checkout with PayFast
                </button>
              </>
            ) : (
              <p className="ok small">All orders paid.</p>
            )}
          </>
        )}

        <button className="link small reset" onClick={() => confirm('Clear all demo bids, orders and membership?') && store.reset()}>
          Reset demo data
        </button>
      </aside>
    </>
  )
}

/* ---------- sell with us ---------- */

const KEEP = 1 - COMMISSION
const pct = (n) => `${Math.round(n * 100)}%`

function SellWithUs({ store }) {
  const empty = { title: '', tags: '', collection: 'Landscapes', location: '', buyNow: '800', days: '3', rights: false }
  const [form, setForm] = useState(empty)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [listed, setListed] = useState(null)
  const [info, setInfo] = useState(null) // results of inspecting the original file
  const [checking, setChecking] = useState(false)
  const sellerName = store.state.name.trim()
  const results = info ? checkPhoto(info, store.state.uploads, sellerName) : []
  const flagged = results.filter((r) => !r.ok)
  const [calc, setCalc] = useState(500)
  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
    setErrors({ ...errors, [k]: undefined })
  }

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  const pick = (e) => {
    const f = e.target.files?.[0]
    setErrors({ ...errors, file: undefined })
    if (!f) return
    if (!f.type.startsWith('image/')) {
      setErrors({ ...errors, file: 'Choose a JPG, PNG or WebP image' })
      return
    }
    if (f.size > 25 * 1024 * 1024) {
      setErrors({ ...errors, file: 'That image is over 25 MB' })
      return
    }
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setInfo(null)
    setChecking(true)
    inspectPhoto(f)
      .then(setInfo)
      .catch((x) => setErrors((prev) => ({ ...prev, file: x.message })))
      .finally(() => setChecking(false))
  }

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    const buyNow = Number(form.buyNow)
    if (!store.state.name.trim()) errs.name = 'Enter your name (shown as the photographer)'
    if (!file) errs.file = 'Choose a photo to upload'
    if (!form.title.trim()) errs.title = 'Give your photo a title'
    if (form.tags.split(',').filter((t) => t.trim()).length < 3) errs.tags = 'Add at least 3 keywords, separated by commas'
    if (!form.location.trim()) errs.location = 'Where was it taken?'
    if (!Number.isInteger(buyNow) || buyNow < 50) errs.buyNow = 'Buy-now price must be a whole amount of at least R50'
    if (!form.rights) errs.rights = 'You must confirm you own this photo'
    if (file && !info) errs.file = checking ? 'Still checking your photo, one moment…' : 'We could not check this photo. Try another file.'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setBusy(true)
    try {
      const img = await shrinkImage(file)
      const photo = {
        id: `u-${Date.now()}`,
        addedAt: Date.now(),
        title: form.title.trim(),
        collection: form.collection,
        location: form.location.trim(),
        tags: form.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean),
        buyNow,
        img,
        photographer: store.state.name.trim(),
        endsAt: Date.now() + Number(form.days) * 86400000,
        status: flagged.length ? 'review' : 'live',
        check: {
          hash: info.hash,
          camera: info.camera,
          taken: info.taken,
          size: `${info.width}×${info.height}`,
          flags: flagged.map((r) => r.label),
        },
      }
      store.addUpload(photo)
      setListed({ title: photo.title, review: flagged.length > 0 })
      setInfo(null)
      setForm(empty)
      setFile(null)
      setPreview('')
    } catch (err) {
      setErrors({ file: err.message })
    } finally {
      setBusy(false)
    }
  }

  const err = (k) => errors[k] && <span className="error">{errors[k]}</span>

  return (
    <section className="sell" id="sell">
      <div className="sell-intro">
        <span className="eyebrow">For photographers</span>
        <h2 className="section-title">Sell your photos with us</h2>
        <p>
          List your South African photos for auction from {rand(START_BID)} with your own buy-now price. Buyers can also order
          prints and licences. <strong>You keep {pct(KEEP)} of every sale</strong>; we keep {pct(COMMISSION)} to cover
          payments, hosting, printing and marketing.
        </p>
        <div className="compare">
          <div className="compare-us">
            <strong>{pct(KEEP)}</strong>
            <span>you keep with The Golden Atelier</span>
          </div>
          <div>
            <strong>15–40%</strong>
            <span>you keep on most big stock sites</span>
          </div>
        </div>

        <div className="calc">
          <label htmlFor="calc">If your photo sells for <strong>{rand(calc)}</strong></label>
          <input id="calc" type="range" min="50" max="5000" step="50" value={calc} onChange={(e) => setCalc(Number(e.target.value))} />
          <div className="calc-out">
            <span>You get <strong>{rand(calc * KEEP)}</strong></span>
            <span className="muted">We keep {rand(calc * COMMISSION)}</span>
          </div>
        </div>

        <ul className="perks">
          <li><strong>Paid out monthly</strong>By EFT to any South African bank</li>
          <li><strong>Your name on every photo</strong>Buyers see who took it</li>
          <li><strong>Non-exclusive</strong>Keep selling on other sites too</li>
        </ul>
        <a className="link terms-link" href="#seller-terms">Read the Seller Terms &amp; Conditions →</a>
      </div>

      {listed ? (
        <div className="sent">
          <Logo size={100} />
          {listed.review ? (
            <>
              <p>“{listed.title}” has been sent for review.</p>
              <p className="muted small">
                Our checks flagged something, so a person will look at it before it goes live, usually within 1 working
                day. We may ask for the original camera file. Track it in My profile.
              </p>
            </>
          ) : (
            <>
              <p>“{listed.title}” is now live in the auctions.</p>
              <p className="muted small">Track bids and earnings in My profile. Demo: listed in this browser only.</p>
            </>
          )}
          <div className="hero-ctas">
            {!listed.review && <a className="btn gold" href="#auctions">See it in the auctions</a>}
            <button className="link" onClick={() => setListed(null)}>List another photo</button>
          </div>
        </div>
      ) : (
        <form className="sell-form" onSubmit={submit} noValidate>
          <label className={preview ? 'drop has' : 'drop'}>
            <input type="file" accept="image/*" onChange={pick} />
            {preview ? (
              <img src={preview} alt="Your photo preview" />
            ) : (
              <span>
                <strong>Tap to choose a photo</strong>
                <small>JPG, PNG or WebP, up to 25 MB</small>
              </span>
            )}
          </label>
          {err('file')}
          {(checking || info) && (
            <div className={`photo-check ${flagged.length ? 'warn' : 'pass'}`} aria-live="polite">
              <strong>
                {checking ? 'Checking your photo…' : flagged.length ? 'This photo will need a quick review' : 'Photo checks passed'}
              </strong>
              {!checking && (
                <>
                  <ul>
                    {results.map((r) => (
                      <li key={r.key} className={r.ok ? 'ok-item' : 'warn-item'}>
                        <span aria-hidden="true">{r.ok ? '✓' : '!'}</span> {r.label}
                      </li>
                    ))}
                  </ul>
                  <p className="small">
                    {flagged.length
                      ? 'You can still list it. It goes live after a person checks it. Tip: upload the original file straight from your camera or phone.'
                      : 'It will go live as soon as you list it.'}
                  </p>
                </>
              )}
            </div>
          )}
          <label className="field">Photographer name<input value={store.state.name} onChange={(e) => { store.setName(e.target.value); setErrors({ ...errors, name: undefined }) }} />{err('name')}</label>
          <label className="field">Title<input value={form.title} onChange={set('title')} placeholder="e.g. Sunrise over Lion's Head" />{err('title')}</label>
          <label className="field">
            Keywords (help buyers find it)
            <input value={form.tags} onChange={set('tags')} placeholder="sunrise, mountain, cape town, hiking" />
            {err('tags')}
          </label>
          <div className="two">
            <label className="field">
              Category
              <select value={form.collection} onChange={set('collection')}>
                {COLLECTIONS.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="field">Location<input value={form.location} onChange={set('location')} placeholder="e.g. Cape Town" />{err('location')}</label>
          </div>
          <div className="two">
            <label className="field">
              Buy-now price
              <div className="rand-input">
                <span>R</span>
                <input inputMode="numeric" value={form.buyNow} onChange={(e) => { setForm({ ...form, buyNow: e.target.value.replace(/[^\d]/g, '') }); setErrors({ ...errors, buyNow: undefined }) }} />
              </div>
              {err('buyNow')}
            </label>
            <label className="field">
              Auction length
              <select value={form.days} onChange={set('days')}>
                <option value="1">1 day</option>
                <option value="3">3 days</option>
                <option value="7">7 days</option>
              </select>
            </label>
          </div>
          {Number(form.buyNow) >= 50 && (
            <p className="ok small">At buy now you'd get {rand(Number(form.buyNow) * KEEP)} after our {pct(COMMISSION)} commission.</p>
          )}
          <label className="check">
            <input type="checkbox" checked={form.rights} onChange={set('rights')} />
            <span>
              I took this photo, I own the rights, I have model releases for any recognisable people, and I agree to
              the <a href="#seller-terms" target="_blank" rel="noopener">Seller Terms &amp; Conditions</a>.
            </span>
          </label>
          {err('rights')}
          {store.storageFull && <p className="error">This browser's demo storage is full. Remove one of your listings in My profile.</p>}
          <button className="btn gold wide" type="submit" disabled={busy}>{busy ? 'Uploading…' : 'List my photo'}</button>
          <p className="muted small">Demo: your photo stays in this browser only and isn't sent anywhere.</p>
        </form>
      )}
    </section>
  )
}

function StockSites() {
  return (
    <section className="stock" id="stock-sites">
      <h2 className="section-title">Also sell on stock sites</h2>
      <p className="lead-dark">
        Want more reach? Put your non-exclusive photos on global stock sites too. They pay in dollars and take a bigger
        cut, and earnings start slowly.
      </p>
      <div className="reality">
        <strong>What to expect on stock sites</strong>
        <p>
          Very little at first. One global study found about <b>$0.05 (≈ R1) per photo per month</b>, and new sellers often
          make only 2–3 sales in their first year. You need thousands of well-keyworded photos to earn meaningful money.
        </p>
      </div>
      <div className="stock-grid">
        {STOCK_SITES.map((s) => (
          <a key={s.name} className="stock-card" href={s.url} target="_blank" rel="noopener noreferrer">
            <strong>{s.name}</strong>
            <span className="share">You keep: {s.share}</span>
            <p>{s.note}</p>
            <span className="go">Become a contributor ↗</span>
          </a>
        ))}
      </div>
      <p className="muted small">Shares are approximate and change often. Check each site's current contributor terms.</p>
    </section>
  )
}

/* ---------- licensing, membership, workshops ---------- */

function Licensing() {
  return (
    <section className="licensing" id="licensing">
      <h2 className="section-title">Licensing for business</h2>
      <p className="lead-dark">
        Tourism companies, guesthouses, restaurants and agencies: use our South African images legally. Open any photo
        and choose <em>License</em>.
      </p>
      <div className="lic-grid">
        {LICENCES.map((l) => (
          <div key={l.id} className="lic-card">
            <strong>{l.title}</strong>
            <span className="price">{rand(l.price)}</span>
            <p>{l.use}</p>
          </div>
        ))}
      </div>
      <a className="btn green" href="#auctions">Choose a photo to license</a>
    </section>
  )
}

function Membership({ store, onSubscribe }) {
  return (
    <section className="membership" id="membership">
      <h2 className="section-title light">Monthly membership</h2>
      <p className="lead">Collect more for less. Cancel any time.</p>
      <div className="plans">
        {MEMBERSHIPS.map((m) => {
          const current = store.state.member === m.id
          return (
            <div key={m.id} className={m.featured ? 'plan featured' : 'plan'}>
              {m.featured && <span className="ribbon">Most popular</span>}
              <strong>{m.title}</strong>
              <div className="plan-price">
                {rand(m.price)}<span>/month</span>
              </div>
              <ul>
                {m.perks.map((p) => <li key={p}>{p}</li>)}
              </ul>
              <button className={current ? 'btn outline wide' : 'btn gold wide'} onClick={() => (current ? store.leave() : onSubscribe(m))}>
                {current ? 'Current plan · cancel' : `Join ${m.title}`}
              </button>
            </div>
          )
        })}
      </div>
      <p className="muted small center">Monthly billing through PayFast subscriptions. Cancel any time.</p>
    </section>
  )
}

function Workshops({ store }) {
  const [booked, setBooked] = useState(null)
  const [nameErr, setNameErr] = useState('')
  const discount = store.member?.id === 'studio' ? 0.1 : 0
  const taken = (id) => store.state.orders.filter((o) => o.workshopId === id).length

  const book = (w) => {
    if (!store.state.name.trim()) {
      setNameErr('Enter your name below to book a seat')
      return
    }
    store.addOrder({ kind: 'Workshop', workshopId: w.id, title: w.title, detail: `${fmtDate(w.date)} · ${w.time} · ${w.city}`, price: w.price * (1 - discount) })
    setBooked(w.id)
  }

  return (
    <section className="workshops" id="workshops">
      <h2 className="section-title">Workshops</h2>
      <p className="lead-dark">Small groups, hands-on, from complete beginners to aspiring pros.</p>
      <div className="ws-list">
        {WORKSHOPS.map((w) => {
          const left = w.seats - taken(w.id)
          return (
            <div key={w.id} className="ws">
              <div className="ws-date">
                <strong>{new Date(w.date).getDate()}</strong>
                <span>{new Date(w.date).toLocaleDateString('en-ZA', { month: 'short' })}</span>
              </div>
              <div className="ws-info">
                <strong>{w.title}</strong>
                <span className="muted small">{w.city} · {w.time} · {w.level}</span>
                <span className="small">{left > 0 ? `${left} seats left` : 'Fully booked'}</span>
              </div>
              <div className="ws-buy">
                <Price full={w.price} discount={discount} />
                <button className="btn gold" disabled={left <= 0} onClick={() => book(w)}>
                  {booked === w.id ? 'Booked ✓' : 'Book a seat'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
      <div className="ws-name">
        <NameField store={store} error={nameErr} clearError={() => setNameErr('')} />
      </div>
    </section>
  )
}

/* ---------- events ---------- */

function Events() {
  return (
    <section className="events" id="events">
      <h2 className="section-title light">Book us for your event</h2>
      <p className="lead">We travel across all nine provinces. Every package includes a private online gallery, and guests can buy prints too.</p>
      <div className="event-grid">
        {EVENT_TYPES.map((e) => (
          <div className="event-card" key={e.id}>
            <strong>{e.title}</strong>
            <p>{e.blurb}</p>
            <span className="from">from {rand(e.from)}</span>
          </div>
        ))}
      </div>
      <h3 className="sub-title">Recent work</h3>
      <div className="portfolio">
        {PORTFOLIO.map((p) => (
          <figure key={p.id}>
            <Photo src={p.img} alt={p.label} label={p.label} />
          </figure>
        ))}
      </div>
    </section>
  )
}

function BookingForm() {
  const empty = { name: '', email: '', phone: '', type: '', date: '', province: '', notes: '' }
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value })
    setErrors({ ...errors, [k]: undefined })
  }

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Enter your name'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email'
    if (!/^(\+27|0)\d{9}$/.test(form.phone.replace(/\s/g, ''))) errs.phone = 'Enter a SA number, e.g. 082 123 4567'
    if (!form.type) errs.type = 'Choose an event type'
    if (!form.date) errs.date = 'Choose a date'
    if (!form.province) errs.province = 'Choose a province'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSent(true)
    setForm(empty)
  }

  const err = (k) => errors[k] && <span className="error">{errors[k]}</span>

  return (
    <section className="booking" id="book">
      <div>
        <h2 className="section-title">Get a quote</h2>
        <p>Tell us about your day and we'll send a quote within 24 hours. A 30% deposit secures your date.</p>
        <ul className="perks">
          <li><strong>Fast turnaround</strong>Sneak peeks within 48 hours</li>
          <li><strong>Guest print sales</strong>Your guests can order prints from the gallery</li>
          <li><strong>Pay in instalments</strong>Split your package over 3 months</li>
        </ul>
      </div>
      {sent ? (
        <div className="sent">
          <Logo size={110} />
          <p>Thank you! We'll be in touch within 24 hours.</p>
          <p className="muted small">Demo: this form isn't connected to email yet.</p>
          <button className="link" onClick={() => setSent(false)}>Send another enquiry</button>
        </div>
      ) : (
        <form className="book-form" onSubmit={submit} noValidate>
          <label className="field">Full name<input value={form.name} onChange={set('name')} />{err('name')}</label>
          <label className="field">Email<input type="email" value={form.email} onChange={set('email')} />{err('email')}</label>
          <label className="field">Phone<input type="tel" placeholder="082 123 4567" value={form.phone} onChange={set('phone')} />{err('phone')}</label>
          <label className="field">
            Event type
            <select value={form.type} onChange={set('type')}>
              <option value="">Choose…</option>
              {EVENT_TYPES.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
            </select>
            {err('type')}
          </label>
          <label className="field">Date<input type="date" value={form.date} onChange={set('date')} />{err('date')}</label>
          <label className="field">
            Province
            <select value={form.province} onChange={set('province')}>
              <option value="">Choose…</option>
              {PROVINCES.map((p) => <option key={p}>{p}</option>)}
            </select>
            {err('province')}
          </label>
          <label className="field span">Anything else?<textarea rows={3} value={form.notes} onChange={set('notes')} /></label>
          <button className="btn gold wide span" type="submit">Request a quote</button>
        </form>
      )}
    </section>
  )
}

/* ---------- app ---------- */

// Tiny hash router: #seller-terms shows the terms page, any other hash is a section of the home page.
const pageFor = (hash) => (hash.startsWith('#seller-terms') ? 'terms' : 'home')

function useHashPage() {
  const [page, setPage] = useState(() => pageFor(window.location.hash))
  useEffect(() => {
    const onHash = () => {
      const next = pageFor(window.location.hash)
      setPage(next)
      // after the page swaps, jump to the right place
      requestAnimationFrame(() => {
        if (next === 'terms') window.scrollTo(0, 0)
        else document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
      })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return page
}

export default function App() {
  const now = useNow()
  const store = useStore()
  const [open, setOpen] = useState(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [checkout, setCheckout] = useState(null)
  const [query, setQuery] = useState('')
  const page = useHashPage()

  const name = store.state.name.trim()
  const alerts = store.allPhotos.filter((p) => {
    const a = store.state.auctions[p.id]
    const st = a && statusFor(a, name, now)
    return st && (st.key === 'outbid' || st.key === 'won')
  }).length

  return (
    <>
      <Header alerts={alerts} member={store.member} onProfile={() => setProfileOpen(true)} />
      <PaymentBanner />
      {page === 'terms' ? (
        <main>
          <SellerTerms />
        </main>
      ) : (
      <main>
        <Hero query={query} setQuery={setQuery} count={store.allPhotos.length} />
        <HowItWorks />
        <Auctions store={store} onOpen={setOpen} now={now} query={query} setQuery={setQuery} />
        <SellWithUs store={store} />
        <StockSites />
        <Licensing />
        <Membership store={store} onSubscribe={(plan) => setCheckout({ type: 'membership', plan })} />
        <Workshops store={store} />
        <Events />
        <BookingForm />
        <section className="about" id="about">
          <div>
            <h2 className="section-title">The atelier</h2>
            <p>
              The Golden Atelier is a South African photography studio chasing the warm, fleeting light of golden hour.
              From the Karoo to the coast, we sell original images by auction so anyone can own one, and we bring the
              same eye to your most important days.
            </p>
          </div>
          <ul className="perks">
            <li><strong>Every photo from R10</strong>Fair, open bidding</li>
            <li><strong>Archival prints</strong>A5 to A0, signed and numbered</li>
            <li><strong>Nationwide</strong>Courier delivery across SA</li>
          </ul>
        </section>
      </main>
      )}
      <footer id="contact">
        <Logo size={80} />
        <p>hello@thegoldenatelier.co.za</p>
        <p className="footer-links">
          <a href="#sell">Sell your photos</a> · <a href="#seller-terms">Seller Terms &amp; Conditions</a>
        </p>
        <p className="muted small">© {new Date().getFullYear()} The Golden Atelier · South Africa</p>
      </footer>

      {open && <PhotoModal key={open.id} photo={open} store={store} now={now} onClose={() => setOpen(null)} />}
      <Profile
        store={store}
        open={profileOpen}
        now={now}
        onClose={() => setProfileOpen(false)}
        onOpenPhoto={(p) => {
          setProfileOpen(false)
          setOpen(p)
        }}
        onCheckout={() => {
          setProfileOpen(false)
          setCheckout({ type: 'order' })
        }}
      />
      {checkout && <Checkout checkout={checkout} store={store} onClose={() => setCheckout(null)} />}
    </>
  )
}
