// Demo catalogue and price lists. All prices are in rand and are placeholders: set your own.
// Replace `img` with your own photo files (e.g. put them in /public/photos).
// If an image fails to load, the site shows a gold-on-green placeholder instead.
const pic = (seed) => `https://picsum.photos/seed/${seed}/800/1000`

export const START_BID = 10 // every auction opens at R10
export const MIN_STEP = 5 // each new bid must beat the current one by at least R5

const HOUR = 3600 * 1000

export const COLLECTIONS = ['All', 'Landscapes', 'Cityscapes', 'Wildlife', 'Portraits']

// buyNow: skip the auction and take the original (signed print + digital file) at this price.
// Buy now disappears once bidding reaches that price.
export const PHOTOS = [
  { id: 1, title: 'Golden Hour over Table Mountain', collection: 'Landscapes', img: pic('ga-ridge'), hours: 6, buyNow: 1200 },
  { id: 2, title: 'Joburg Skyline at Dusk', collection: 'Cityscapes', img: pic('ga-harbour'), hours: 30, buyNow: 950 },
  { id: 3, title: 'Kruger Morning', collection: 'Wildlife', img: pic('ga-fern'), hours: 12, buyNow: 1500 },
  { id: 4, title: 'Quiet Window', collection: 'Portraits', img: pic('ga-window'), hours: 48, buyNow: 800 },
  { id: 5, title: 'Drakensberg Stone', collection: 'Landscapes', img: pic('ga-stone'), hours: 3, buyNow: 1100 },
  { id: 6, title: 'Bo-Kaap Colours', collection: 'Cityscapes', img: pic('ga-alley'), hours: 20, buyNow: 900 },
  { id: 7, title: 'Mist on the Garden Route', collection: 'Landscapes', img: pic('ga-mist'), hours: 72, buyNow: 1300 },
  { id: 8, title: 'The Atelier', collection: 'Portraits', img: pic('ga-atelier'), hours: 9, buyNow: 750 },
  { id: 9, title: 'Karoo Road Home', collection: 'Landscapes', img: pic('ga-road'), hours: 36, buyNow: 1000 },
].map((p) => ({ ...p, endsAt: Date.now() + p.hours * HOUR }))

export const rand = (n) => `R${Math.round(Number(n)).toLocaleString('en-ZA')}`

/* ---------- prints: bigger size = higher price ---------- */
export const PRINT_SIZES = [
  { id: 'a5', label: 'A5', dims: '15 × 21 cm', price: 180 },
  { id: 'a4', label: 'A4', dims: '21 × 30 cm', price: 290 },
  { id: 'a3', label: 'A3', dims: '30 × 42 cm', price: 480 },
  { id: 'a2', label: 'A2', dims: '42 × 59 cm', price: 790 },
  { id: 'a1', label: 'A1', dims: '59 × 84 cm', price: 1290 },
  { id: 'a0', label: 'A0', dims: '84 × 119 cm', price: 1990 },
]

export const PRINT_FINISHES = [
  { id: 'paper', label: 'Fine art paper', mult: 1 },
  { id: 'canvas', label: 'Stretched canvas', mult: 1.5 },
  { id: 'framed', label: 'Framed (black oak)', mult: 1.8 },
]

export const printPrice = (sizeId, finishId) => {
  const s = PRINT_SIZES.find((x) => x.id === sizeId)
  const f = PRINT_FINISHES.find((x) => x.id === finishId)
  return Math.round((s.price * f.mult) / 10) * 10
}

/* ---------- licences ---------- */
export const LICENCES = [
  { id: 'personal', title: 'Personal', price: 150, use: 'Wallpapers, personal blogs, gifts. No commercial use.' },
  { id: 'web', title: 'Commercial web & social', price: 850, use: 'Websites, social media, newsletters, Airbnb and guesthouse listings.' },
  { id: 'print', title: 'Commercial print & advertising', price: 2500, use: 'Brochures, billboards, packaging, menus, up to 50 000 copies.' },
  { id: 'exclusive', title: 'Exclusive buyout', price: 9500, use: 'Full exclusive rights. The image is removed from sale.' },
]

/* ---------- memberships (monthly) ---------- */
export const MEMBERSHIPS = [
  {
    id: 'collector',
    title: 'Collector',
    price: 99,
    discount: 0.1,
    perks: ['24-hour early access to new auctions', '10% off all prints', 'Monthly behind-the-lens newsletter'],
  },
  {
    id: 'patron',
    title: 'Patron',
    price: 249,
    discount: 0.2,
    featured: true,
    perks: ['Everything in Collector', '20% off all prints', 'One free A4 print every quarter', 'Free courier delivery in SA'],
  },
  {
    id: 'studio',
    title: 'Studio (business)',
    price: 599,
    discount: 0.25,
    perks: ['5 commercial web licences a month', '25% off prints and licences', 'Priority event booking', '10% off workshops'],
  },
]

/* ---------- workshops ---------- */
export const WORKSHOPS = [
  { id: 'w1', title: 'Phone photography basics', city: 'Johannesburg', date: '2027-01-23', time: '09:00–12:00', price: 650, seats: 12, level: 'Beginner' },
  { id: 'w2', title: 'Golden hour landscapes', city: 'Cape Town', date: '2027-02-06', time: '16:30–19:30', price: 1200, seats: 8, level: 'Intermediate' },
  { id: 'w3', title: 'Portrait lighting', city: 'Durban', date: '2027-02-20', time: '10:00–14:00', price: 950, seats: 10, level: 'Intermediate' },
  { id: 'w4', title: 'Editing in Lightroom (online)', city: 'Online', date: '2027-03-04', time: '18:00–20:00', price: 450, seats: 30, level: 'All levels' },
  { id: 'w5', title: 'Start a photography side hustle', city: 'Pretoria', date: '2027-03-13', time: '09:00–13:00', price: 850, seats: 15, level: 'All levels' },
]

/* ---------- events ---------- */
export const EVENT_TYPES = [
  { id: 'wedding', title: 'Weddings', blurb: 'Ceremony to last dance, with a private online gallery.', from: 8500 },
  { id: 'matric', title: 'Matric dances', blurb: 'Arrivals, couples and group shots, plus an instant print booth.', from: 3500 },
  { id: 'corporate', title: 'Corporate & launches', blurb: 'Headshots, product launches, conferences and year-end functions.', from: 4500 },
  { id: 'family', title: 'Family & portraits', blurb: 'Golden hour shoots at the beach, in the veld or at home.', from: 1800 },
  { id: 'birthday', title: 'Parties & celebrations', blurb: '21sts, baby showers, braais and milestone birthdays.', from: 2500 },
  { id: 'cultural', title: 'Traditional ceremonies', blurb: 'Lobola, umembeso and heritage celebrations, shot respectfully.', from: 5000 },
]

// Placeholder portfolio: swap `img: null` for real photos once you have them.
export const PORTFOLIO = [
  { id: 'p1', label: 'Wedding · Stellenbosch', img: null },
  { id: 'p2', label: 'Matric dance · Durban', img: null },
  { id: 'p3', label: 'Product launch · Sandton', img: null },
  { id: 'p4', label: 'Family shoot · Camps Bay', img: null },
  { id: 'p5', label: 'Umembeso · Pietermaritzburg', img: null },
  { id: 'p6', label: '21st birthday · Pretoria', img: null },
]

export const PROVINCES = [
  'Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo',
  'Mpumalanga', 'North West', 'Northern Cape', 'Western Cape',
]
