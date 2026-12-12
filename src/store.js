import { useEffect, useRef, useState } from 'react'
import { PHOTOS, MIN_STEP, START_BID, MEMBERSHIPS } from './photos.js'

// Demo store kept in this browser only. A live site needs a server and database
// so every visitor sees the same bids and nobody can tamper with them.
const KEY = 'ga-store-v2'

const newAuction = (p) => ({ endsAt: p.endsAt, bids: [], sold: null })

const fresh = () => ({
  name: '',
  email: '',
  member: null, // membership id
  orders: [],
  uploads: [], // photos other photographers listed through "Sell with us"
  auctions: Object.fromEntries(PHOTOS.map((p) => [p.id, newAuction(p)])),
})

const load = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && s.auctions) {
      // Fill in anything added to the catalogue since this browser last saved.
      const auctions = { ...s.auctions }
      PHOTOS.forEach((p) => {
        if (!auctions[p.id]) auctions[p.id] = newAuction(p)
      })
      return { uploads: [], email: '', ...s, auctions }
    }
  } catch {
    /* ignore */
  }
  return fresh()
}

// Shrinks an uploaded image so it fits in browser storage (demo only; a live site
// would upload the full file to cloud storage instead).
export function shrinkImage(file, maxSide = 900) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read that file'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('That file is not an image we can read'))
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.78))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

const RIVALS = ['Thandi M.', 'Pieter V.', 'Aisha K.', 'Sipho N.', 'Lerato D.', 'Johan B.']

export const topBid = (a) => (a.bids.length ? a.bids[0].amount : null)
export const minNext = (a) => (a.bids.length ? a.bids[0].amount + MIN_STEP : START_BID)
export const isClosed = (a, now) => Boolean(a.sold) || a.endsAt <= now
export const buyNowOpen = (photo, a, now) => !isClosed(a, now) && (topBid(a) ?? 0) < photo.buyNow

// The signed-in visitor's status on one auction, or null if they never took part.
export function statusFor(a, name, now) {
  if (!name) return null
  const mine = a.bids.filter((b) => b.name === name)
  if (a.sold?.type === 'buynow') {
    if (a.sold.by === name) return { key: 'bought', label: 'Bought now' }
    return mine.length ? { key: 'lost', label: 'Sold to another buyer' } : null
  }
  if (!mine.length) return null
  const leading = a.bids[0].name === name
  if (a.endsAt <= now) return leading ? { key: 'won', label: 'Won' } : { key: 'lost', label: 'Lost' }
  return leading ? { key: 'winning', label: 'Winning' } : { key: 'outbid', label: 'Outbid' }
}

export function useStore() {
  const [state, setState] = useState(load)
  const timers = useRef([])

  const [storageFull, setStorageFull] = useState(false)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
      setStorageFull(false)
    } catch {
      setStorageFull(true)
    }
  }, [state])

  const allPhotos = [...state.uploads, ...PHOTOS]

  const addUpload = (photo) =>
    setState((s) => ({
      ...s,
      uploads: [photo, ...s.uploads],
      auctions: { ...s.auctions, [photo.id]: newAuction(photo) },
    }))

  // Demo stand-in for a staff member approving a photo after review.
  const approveUpload = (id) =>
    setState((s) => {
      const now = Date.now()
      const upload = s.uploads.find((u) => u.id === id)
      if (!upload) return s
      const length = upload.endsAt - upload.addedAt
      return {
        ...s,
        uploads: s.uploads.map((u) => (u.id === id ? { ...u, status: 'live' } : u)),
        // the auction clock starts when the photo actually goes live
        auctions: { ...s.auctions, [id]: { ...s.auctions[id], endsAt: now + length } },
      }
    })

  // A copyright complaint hides the photo and holds any payout until it's resolved.
  const reportPhoto = (id, report) =>
    setState((s) => ({
      ...s,
      auctions: { ...s.auctions, [id]: { ...s.auctions[id], reported: { ...report, at: Date.now() } } },
    }))

  const clearReport = (id) =>
    setState((s) => {
      const a = { ...s.auctions[id] }
      delete a.reported
      return { ...s, auctions: { ...s.auctions, [id]: a } }
    })

  const removeUpload = (id) =>
    setState((s) => {
      const auctions = { ...s.auctions }
      delete auctions[id]
      return { ...s, uploads: s.uploads.filter((u) => u.id !== id), auctions }
    })
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const member = MEMBERSHIPS.find((m) => m.id === state.member) || null

  const setName = (name) => setState((s) => ({ ...s, name }))

  const addOrder = (order) =>
    setState((s) => ({ ...s, orders: [{ ...order, id: `${Date.now()}-${Math.random()}`, at: Date.now() }, ...s.orders] }))

  const removeOrder = (id) => setState((s) => ({ ...s, orders: s.orders.filter((o) => o.id !== id) }))

  const placeBid = (photo, name, amount) => {
    setState((s) => {
      const a = s.auctions[photo.id]
      return { ...s, name, auctions: { ...s.auctions, [photo.id]: { ...a, bids: [{ name, amount, at: Date.now() }, ...a.bids] } } }
    })
    // Demo only: sometimes another "collector" outbids you a few seconds later,
    // so you can see the Outbid status in your profile.
    if (Math.random() < 0.5) {
      const t = setTimeout(() => {
        setState((s) => {
          const a = s.auctions[photo.id]
          if (a.sold || a.endsAt <= Date.now() || a.bids[0]?.name !== name) return s
          const bid = a.bids[0].amount + MIN_STEP * (1 + Math.floor(Math.random() * 3))
          if (bid >= photo.buyNow) return s
          const rival = RIVALS[Math.floor(Math.random() * RIVALS.length)]
          return { ...s, auctions: { ...s.auctions, [photo.id]: { ...a, bids: [{ name: rival, amount: bid, at: Date.now() }, ...a.bids] } } }
        })
      }, 6000 + Math.random() * 6000)
      timers.current.push(t)
    }
  }

  const buyNow = (photo, name) => {
    setState((s) => {
      const a = s.auctions[photo.id]
      return {
        ...s,
        name,
        auctions: { ...s.auctions, [photo.id]: { ...a, sold: { type: 'buynow', by: name, price: photo.buyNow, at: Date.now() } } },
        orders: [
          { id: `${Date.now()}`, at: Date.now(), kind: 'Original', title: photo.title, detail: 'Buy now · signed print + digital file', price: photo.buyNow },
          ...s.orders,
        ],
      }
    })
  }

  const markPaid = (ids, reference) =>
    setState((s) => ({
      ...s,
      orders: s.orders.map((o) => (ids.includes(o.id) ? { ...o, paid: true, reference } : o)),
    }))

  const setEmail = (email) => setState((s) => ({ ...s, email }))

  const join = (id) => setState((s) => ({ ...s, member: id }))
  const leave = () => setState((s) => ({ ...s, member: null }))
  const reset = () => setState(fresh())

  return { state, member, allPhotos, storageFull, addUpload, removeUpload, approveUpload, reportPhoto, clearReport, setName, setEmail, addOrder, removeOrder, markPaid, placeBid, buyNow, join, leave, reset }
}
