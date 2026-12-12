# GoldenAtelier

Website for **The Golden Atelier**, a South African photography studio. Built with React + Vite.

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

Bids, orders and memberships are stored in the visitor's browser only, and no payment is taken.
Going live needs:

- a backend and database (e.g. Supabase or Firebase) so bids are shared and tamper-proof
- a payment provider such as PayFast, Yoco or Ozow (including subscriptions for memberships)
- email sending for the quote form and order confirmations
