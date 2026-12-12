// Demo catalogue and price lists. All prices are in rand and are placeholders: set your own.
// Replace `img` with your own photo files (e.g. put them in /public/photos).
// If an image fails to load, the site shows a gold-on-green placeholder instead.
const pic = (seed) => `https://picsum.photos/seed/${seed}/800/1000`

export const START_BID = 10 // every auction opens at R10
export const MIN_STEP = 5 // each new bid must beat the current one by at least R5

const HOUR = 3600 * 1000

export const COLLECTIONS = ['All', 'Landscapes', 'Cityscapes', 'Wildlife', 'Portraits', 'Nature']

// Share of each sale The Golden Atelier keeps when other photographers sell through the site.
// Sellers keep the rest (70%), far more than the 15–40% typical on big stock sites.
export const COMMISSION = 0.3

export const HOUSE = 'The Golden Atelier'

// buyNow: skip the auction and take the original (signed print + digital file) at this price.
// Buy now disappears once bidding reaches that price.
// tags + location power the search bar, so add plenty of keywords.
export const PHOTOS = [
  { id: 1, title: 'Golden Hour over Table Mountain', collection: 'Landscapes', location: 'Cape Town', img: pic('ga-ridge'), hours: 6, buyNow: 1200, tags: ['sunset', 'mountain', 'golden hour', 'western cape', 'forest', 'road'] },
  { id: 2, title: 'Joburg Skyline at Dusk', collection: 'Cityscapes', location: 'Johannesburg', img: pic('ga-harbour'), hours: 30, buyNow: 950, tags: ['city', 'skyline', 'dusk', 'gauteng', 'sunset', 'river'] },
  { id: 3, title: 'Kruger Morning', collection: 'Wildlife', location: 'Kruger National Park', img: pic('ga-fern'), hours: 12, buyNow: 1500, tags: ['safari', 'bushveld', 'river', 'morning', 'mpumalanga', 'rocks'] },
  { id: 4, title: 'Quiet Window', collection: 'Portraits', location: 'Durban', img: pic('ga-window'), hours: 48, buyNow: 800, tags: ['portrait', 'window', 'light', 'kwazulu-natal', 'mood'] },
  { id: 5, title: 'Drakensberg Stone', collection: 'Landscapes', location: 'Drakensberg', img: pic('ga-stone'), hours: 3, buyNow: 1100, tags: ['mountain', 'hiking', 'rock', 'kwazulu-natal', 'valley'] },
  { id: 6, title: 'Bo-Kaap Colours', collection: 'Cityscapes', location: 'Cape Town', img: pic('ga-alley'), hours: 20, buyNow: 900, tags: ['colour', 'street', 'houses', 'culture', 'western cape'] },
  { id: 7, title: 'Mist on the Garden Route', collection: 'Landscapes', location: 'Knysna', img: pic('ga-mist'), hours: 72, buyNow: 1300, tags: ['mist', 'forest', 'garden route', 'morning', 'trees'] },
  { id: 8, title: 'The Atelier', collection: 'Portraits', location: 'Pretoria', img: pic('ga-atelier'), hours: 9, buyNow: 750, tags: ['studio', 'portrait', 'artist', 'gauteng', 'creative'] },
  { id: 9, title: 'Karoo Road Home', collection: 'Landscapes', location: 'Karoo', img: pic('ga-road'), hours: 36, buyNow: 1000, tags: ['road', 'desert', 'travel', 'road trip', 'northern cape'] },
  { id: 10, title: 'Camps Bay Waves', collection: 'Nature', location: 'Cape Town', img: pic('ga-waves'), hours: 40, buyNow: 1150, tags: ['ocean', 'beach', 'sea', 'waves', 'summer', 'western cape'] },
  { id: 11, title: 'Jacaranda Season', collection: 'Nature', location: 'Pretoria', img: pic('ga-jacaranda'), hours: 18, buyNow: 850, tags: ['flowers', 'purple', 'spring', 'trees', 'gauteng'] },
  { id: 12, title: 'Soweto Sunday', collection: 'Cityscapes', location: 'Soweto', img: pic('ga-soweto'), hours: 54, buyNow: 950, tags: ['street', 'people', 'culture', 'township', 'gauteng'] },
].map((p) => ({ ...p, photographer: HOUSE, endsAt: Date.now() + p.hours * HOUR }))

export const SORTS = [
  { id: 'ending', label: 'Ending soon' },
  { id: 'newest', label: 'Newest' },
  { id: 'price-low', label: 'Price: low to high' },
  { id: 'price-high', label: 'Price: high to low' },
  { id: 'bids', label: 'Most bids' },
]

export const POPULAR_SEARCHES = ['Table Mountain', 'Sunset', 'Safari', 'Ocean', 'Cape Town', 'Joburg', 'Portrait', 'Flowers']

/* ---------- other places to sell (outside links) ---------- */
// Shares are rough and change often: check each site's current contributor terms.
export const STOCK_SITES = [
  { name: 'Shutterstock', url: 'https://submit.shutterstock.com/', share: 'About 15–40%', note: 'One of the biggest audiences. Earnings grow with volume.' },
  { name: 'Adobe Stock', url: 'https://contributor.stock.adobe.com/', share: 'About 15–40%', note: 'Sold inside Adobe apps like Photoshop and Lightroom.' },
  { name: 'iStock / Getty Images', url: 'https://www.istockphoto.com/sell-stock-photos', share: 'About 15–40%', note: 'Huge business buyer base. Non-exclusive uploads allowed.' },
  { name: 'Alamy', url: 'https://www.alamy.com/contributor/', share: 'About 15–40%', note: 'Strong for editorial, travel and news images.' },
  { name: 'Stocksy', url: 'https://www.stocksy.com/', share: 'Higher per sale', note: 'Selective, by application. Pays better per sale.' },
  { name: '500px', url: 'https://500px.com/', share: 'Varies', note: 'Photo community with licensing built in.' },
  { name: 'Picfair', url: 'https://www.picfair.com/', share: 'You set the price', note: 'Sell under your own name and set your own prices.' },
]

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
