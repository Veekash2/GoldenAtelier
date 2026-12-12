# GoldenAtelier

Website for **The Golden Atelier**, a South African photography studio. Built with React + Vite.

**Live site:** https://veekash2.github.io/GoldenAtelier/

## Features

- **Auctions in rand.** Every photo starts at R10, and each bid must be at least R5 higher. Countdown timers and bid history.
- **Buy now.** Skip the auction at a fixed price. This option disappears once bidding reaches that price.
- **Prints by size.** A5 to A0 on paper, canvas (+50%) or framed (+80%).
- **Licensing.** Personal, commercial web, commercial print and exclusive buyout.
- **Monthly memberships.** Collector R99, Patron R249, Studio R599, with discounts applied automatically.
- **Workshops.** Dated sessions in SA cities and online, showing seats left.
- **My profile.** Your bids with status (Winning, Outbid, Won, Lost, Bought), your orders and your membership.
- **Event hire.** Packages for all 9 provinces, a placeholder portfolio and a quote form.

## Run locally

```bash
npm install
npm run dev
```

## Edit content

Prices, photos, workshops and packages are in `src/photos.js`. The logo is in `src/Logo.jsx`.

## Demo limitations

Bids, orders and memberships are stored in the visitor's browser only.

## Payments (PayFast, placeholder mode)

Checkout is built for PayFast (once-off payments for orders, monthly subscriptions for memberships),
but it is **not connected**. `src/payfast.js` holds placeholder values (`YOUR_MERCHANT_ID` etc.) and
`mode: 'placeholder'`, so checkout only shows the fields it would send and offers a simulated payment.

To connect it:

1. Put your Merchant ID and Merchant Key in `src/payfast.js` and set `mode: 'sandbox'` to test.
2. Set a passphrase in PayFast and generate the signature on a server (never in browser code).
3. Point `notifyUrl` at a server endpoint that verifies PayFast's ITN before marking orders paid.
4. Set `mode: 'live'`.

## Still needed before going live

- a backend and database (e.g. Supabase or Firebase) so bids are shared and tamper-proof
- the PayFast server pieces above (signature + ITN)
- email sending for the quote form and order confirmations

## Deployment

Every push to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`.
