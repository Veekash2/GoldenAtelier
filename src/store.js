import { useEffect, useRef, useState } from 'react'
import { PHOTOS, MIN_STEP, START_BID, MEMBERSHIPS } from './photos.js'

// Demo store kept in this browser only. A live site needs a server and database
// so every visitor sees the same bids and nobody can tamper with them.
const KEY = 'ga-store-v2'

const fresh = () => ({
  name: '',
  email: '',
  member: null, // membership id
  orders: [],
  auctions: Object.fromEntries(PHOTOS.map((p) => [p.id, { endsAt: p.endsAt, bids: [], sold: null }])),
})

const load = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && s.auctions) return s
  } catch {
    /* ignore */
  }
  return fresh()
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

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* ignore */
    }
  }, [state])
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

  return { state, member, setName, setEmail, addOrder, removeOrder, markPaid, placeBid, buyNow, join, leave, reset }
}
