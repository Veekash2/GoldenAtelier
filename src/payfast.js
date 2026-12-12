// PayFast checkout (https://developers.payfast.co.za/docs#quickstart)
//
// NOT CONNECTED. Every value below is a placeholder. While `mode` is 'placeholder', checkout
// only shows the fields that would be sent to PayFast. Nothing leaves the site and no money moves.
//
// To go live later:
//   1. Get your Merchant ID and Merchant Key from your PayFast dashboard (Settings > Integration).
//   2. Test first with mode 'sandbox' and a sandbox account from https://sandbox.payfast.co.za
//   3. Set a passphrase in PayFast and generate the `signature` on a SERVER, never in this
//      browser code (anything here is public). A server is also needed for `notify_url` (ITN),
//      which is how PayFast confirms a payment really happened.
//   4. Switch mode to 'live'.
export const PAYFAST = {
  mode: 'placeholder', // 'placeholder' | 'sandbox' | 'live'
  merchantId: 'YOUR_MERCHANT_ID',
  merchantKey: 'YOUR_MERCHANT_KEY',
  notifyUrl: 'https://YOUR-SERVER.example/payfast/notify', // placeholder ITN endpoint
}

const ENDPOINTS = {
  sandbox: 'https://sandbox.payfast.co.za/eng/process',
  live: 'https://www.payfast.co.za/eng/process',
}

export const isConnected = () => PAYFAST.mode !== 'placeholder'
export const endpoint = () => ENDPOINTS[PAYFAST.mode] || ENDPOINTS.sandbox

const pageUrl = (status) => {
  const u = new URL(window.location.href)
  u.hash = ''
  u.search = `?payment=${status}`
  return u.toString()
}

const splitName = (full) => {
  const parts = full.trim().split(/\s+/)
  return { name_first: parts[0] || '', name_last: parts.slice(1).join(' ') }
}

// Field order matters to PayFast when a signature is used, so keep this order.
function baseFields({ buyer, email, reference }) {
  return {
    merchant_id: PAYFAST.merchantId,
    merchant_key: PAYFAST.merchantKey,
    return_url: pageUrl('success'),
    cancel_url: pageUrl('cancelled'),
    notify_url: PAYFAST.notifyUrl,
    ...splitName(buyer),
    email_address: email,
    m_payment_id: reference,
  }
}

const ref = (prefix) => `${prefix}-${Date.now().toString(36).toUpperCase()}`

// Once-off payment for the items in the profile's orders list.
export function orderPayment({ buyer, email, orders }) {
  const total = orders.reduce((s, o) => s + o.price, 0)
  const first = orders[0]
  return {
    ...baseFields({ buyer, email, reference: ref('GA') }),
    amount: total.toFixed(2),
    item_name: orders.length === 1 ? `${first.kind}: ${first.title}`.slice(0, 100) : `The Golden Atelier order (${orders.length} items)`,
    item_description: orders.map((o) => `${o.kind}: ${o.title}`).join('; ').slice(0, 255),
  }
}

// Monthly subscription for a membership (PayFast recurring billing).
export function membershipPayment({ buyer, email, plan }) {
  const today = new Date().toISOString().slice(0, 10)
  return {
    ...baseFields({ buyer, email, reference: ref('GA-MEM') }),
    amount: plan.price.toFixed(2),
    item_name: `${plan.title} membership`,
    item_description: 'The Golden Atelier monthly membership',
    subscription_type: '1',
    billing_date: today,
    recurring_amount: plan.price.toFixed(2),
    frequency: '3', // 3 = monthly
    cycles: '0', // 0 = until cancelled
  }
}

// Sends the browser to PayFast with a normal form POST (only when connected).
export function submitToPayFast(fields) {
  if (!isConnected()) throw new Error('PayFast is not connected (placeholder mode).')
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = endpoint()
  Object.entries(fields).forEach(([k, v]) => {
    if (v === '' || v == null) return
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = k
    input.value = v
    form.appendChild(input)
  })
  document.body.appendChild(form)
  form.submit()
}
