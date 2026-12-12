import { COMMISSION, START_BID, MIN_STEP, rand } from './photos.js'

// TEMPLATE ONLY. Have a South African attorney review this before real sellers sign up.
// Replace every [BRACKETED] placeholder with your real business details.
export const TERMS_VERSION = '1.0'
export const TERMS_UPDATED = '12 December 2026'

const keep = Math.round((1 - COMMISSION) * 100)
const cut = Math.round(COMMISSION * 100)

const SECTIONS = [
  {
    id: 'about',
    title: 'Who we are',
    body: (
      <>
        <p>
          These Seller Terms are an agreement between you (“the Seller”, “you”) and The Golden Atelier
          [(Pty) Ltd, registration number REG NUMBER], of [PHYSICAL ADDRESS], South Africa (“The Golden Atelier”, “we”,
          “us”). They apply whenever you list, sell or license a photograph through our website.
        </p>
        <p>
          By ticking “I agree to the Seller Terms” and listing a photo, you accept these terms. If you don't agree,
          please don't list photos with us.
        </p>
      </>
    ),
  },
  {
    id: 'eligibility',
    title: '1. Who can sell',
    body: (
      <ul>
        <li>You must be at least 18 years old, or have written consent from a parent or guardian.</li>
        <li>You must give us your real name, a working email address and South African bank details for payouts.</li>
        <li>Businesses may sell, provided the person signing up is authorised to act for that business.</li>
        <li>We may ask you to verify your identity before paying you, as required by law.</li>
      </ul>
    ),
  },
  {
    id: 'ownership',
    title: '2. You must own your photos',
    body: (
      <>
        <p>For every photo you list, you confirm that:</p>
        <ul>
          <li>You took the photo yourself, or you own all copyright in it under the Copyright Act 98 of 1978.</li>
          <li>It does not infringe anyone else's copyright, trade mark, privacy or other rights.</li>
          <li>
            You have a signed <strong>model release</strong> for every recognisable person, and a <strong>property
            release</strong> where needed (for example private homes, artworks or branded buildings). Photos of
            children need a release signed by a parent or guardian.
          </li>
          <li>You have not given anyone an exclusive licence that would stop you selling it here.</li>
        </ul>
        <p>You must keep your releases and give us a copy within 7 days if we ask.</p>
      </>
    ),
  },
  {
    id: 'content',
    title: "3. Photos we don't allow",
    body: (
      <ul>
        <li>Sexually explicit content, or any content involving minors in an inappropriate way.</li>
        <li>Hate speech, or content that incites violence or harm, as defined in South African law.</li>
        <li>Photos taken illegally, for example by trespassing or invading someone's privacy.</li>
        <li>AI-generated or heavily composited images, unless clearly labelled as such in the title.</li>
        <li>Copies of other people's work, screenshots, or photos with watermarks you don't own.</li>
      </ul>
    ),
  },
  {
    id: 'licence',
    title: '4. What you allow us to do',
    body: (
      <>
        <p>
          You keep the copyright in your photos. You give The Golden Atelier a <strong>non-exclusive</strong>,
          worldwide, royalty-free right, for as long as the photo is listed (and afterwards for completed sales), to:
        </p>
        <ul>
          <li>display, resize and watermark your photo on our website and social media;</li>
          <li>use it to promote The Golden Atelier and your listing;</li>
          <li>print it, and supply digital files, for buyers who purchase it;</li>
          <li>grant licences to buyers on the licence terms shown at checkout.</li>
        </ul>
        <p>Non-exclusive means you're free to sell the same photo elsewhere, including on stock sites.</p>
      </>
    ),
  },
  {
    id: 'selling',
    title: '5. How auctions and sales work',
    body: (
      <ul>
        <li>Every auction starts at {rand(START_BID)}, and each new bid must be at least {rand(MIN_STEP)} higher.</li>
        <li>You set a buy-now price. A buyer can end the auction early by paying it, until bids reach that price.</li>
        <li>When the timer ends, the highest bidder wins. There is no reserve price: you agree to sell to the winning bidder, even for a low amount.</li>
        <li>Buyers may also order prints and licences of your photo while it is listed. These sales follow our published price list.</li>
        <li>You may not bid on your own photos, or ask anyone to bid to push up the price (“shill bidding”). We will remove sellers who do this.</li>
        <li>You can remove a listing at any time before it receives its first bid.</li>
      </ul>
    ),
  },
  {
    id: 'money',
    title: '6. Commission and payouts',
    body: (
      <>
        <p>
          <strong>You receive {keep}% of the amount the buyer pays</strong> for your photo (auction, buy-now, print or
          licence). We keep <strong>{cut}%</strong> as commission to cover payment fees, hosting, printing, customer
          service and marketing. Print sales are calculated on the print price after printing and delivery costs.
        </p>
        <ul>
          <li>We pay sales out <strong>monthly</strong>, by EFT to a South African bank account in your name, by the [15th] of the following month.</li>
          <li>Payouts are only made once a buyer's payment has cleared and any return period has ended.</li>
          <li>The minimum payout is [R100]. Smaller balances roll over to the next month.</li>
          <li>If a sale is refunded or reversed (for example a card chargeback), we may deduct that amount from your next payout.</li>
          <li>We'll give you a monthly statement of your sales, commission and payouts.</li>
        </ul>
        <p>We may change the commission rate with at least 30 days' written notice. Changes never apply to sales already made.</p>
      </>
    ),
  },
  {
    id: 'tax',
    title: '7. Tax',
    body: (
      <p>
        You are responsible for declaring your earnings to SARS and paying any income tax due. If you are registered
        for VAT, you must tell us and give us your VAT number so we can issue the correct documents. Our commission
        [includes / excludes] VAT.
      </p>
    ),
  },
  {
    id: 'buyers',
    title: '8. Buyers, refunds and non-payment',
    body: (
      <ul>
        <li>The Golden Atelier handles payment, delivery and customer service for every sale.</li>
        <li>If a winning bidder doesn't pay within [48 hours], we may offer the photo to the next-highest bidder or relist it.</li>
        <li>Buyers have rights under the Consumer Protection Act and the Electronic Communications and Transactions Act, including refunds for damaged or faulty prints. You agree that we may give refunds where the law or our buyer policy requires.</li>
      </ul>
    ),
  },
  {
    id: 'removal',
    title: '9. Removing photos and closing accounts',
    body: (
      <ul>
        <li>We may remove any photo, or suspend your account, if we reasonably believe you have broken these terms or the law.</li>
        <li>If someone claims your photo infringes their rights, we may take it down while we look into it, and we'll tell you.</li>
        <li>You can close your seller account at any time. We'll pay you any balance due after sales have cleared.</li>
        <li>Licences already granted to buyers continue after your photo or account is removed.</li>
      </ul>
    ),
  },
  {
    id: 'liability',
    title: '10. Responsibility if something goes wrong',
    body: (
      <>
        <p>
          You agree to compensate The Golden Atelier for any loss, claim or legal cost caused by your photo breaking
          someone else's rights or these terms.
        </p>
        <p>
          To the extent the law allows, our total liability to you is limited to the commission we earned from your
          sales in the 12 months before the claim. Nothing in these terms limits rights you have under South African
          law that cannot be limited.
        </p>
      </>
    ),
  },
  {
    id: 'privacy',
    title: '11. Your personal information',
    body: (
      <p>
        We collect your name, contact details, bank details and identity information to run your seller account and
        pay you, as allowed by the Protection of Personal Information Act (POPIA). We share them only with service
        providers who help us do this (such as our payment provider and bank), and never sell them. You can ask to see,
        correct or delete your information by emailing [PRIVACY EMAIL].
      </p>
    ),
  },
  {
    id: 'copyright',
    title: '12. Copyright checks and complaints',
    body: (
      <>
        <p>To protect photographers and buyers, we may check any photo before or after it goes live. This can include:</p>
        <ul>
          <li>a reverse image search to see if the photo already appears elsewhere under someone else's name;</li>
          <li>asking for the original, full-resolution camera file (with its EXIF data) or other photos from the same shoot;</li>
          <li>asking for your model or property releases.</li>
        </ul>
        <p>
          <strong>If you think a photo on our site is yours</strong>, send a take-down notice to [COPYRIGHT EMAIL] as
          set out in section 77 of the Electronic Communications and Transactions Act 25 of 2002. Include your name and
          contact details, a link to the photo, proof that you own it, and a statement that you believe in good faith
          that it is being used without permission. We'll remove the photo while we look into it, tell the seller, and
          withhold payouts for that photo until the matter is resolved.
        </p>
        <p>Sellers who repeatedly list photos they don't own will be removed permanently, and we may report them.</p>
      </>
    ),
  },
  {
    id: 'general',
    title: '13. General',
    body: (
      <ul>
        <li>These terms are governed by the laws of the Republic of South Africa.</li>
        <li>We may update these terms. We'll email you at least 30 days before important changes take effect, and the latest version will always be on this page.</li>
        <li>If any part of these terms is found invalid, the rest still applies.</li>
        <li>Questions or disputes: contact us first at [SELLER SUPPORT EMAIL]. We'll try to resolve any problem within 14 days.</li>
      </ul>
    ),
  },
]

export default function SellerTerms() {
  return (
    <article className="terms" id="seller-terms-page">
      <a className="link back" href="#sell">← Back to selling</a>
      <span className="eyebrow">For photographers</span>
      <h1 className="section-title">Seller Terms &amp; Conditions</h1>
      <p className="muted small">Version {TERMS_VERSION} · Last updated {TERMS_UPDATED}</p>

      <div className="terms-summary">
        <strong>The short version</strong>
        <ul>
          <li>Only sell photos you took and own, with releases for recognisable people.</li>
          <li>You keep your copyright and can sell elsewhere too.</li>
          <li>You keep {keep}% of every sale; we keep {cut}%. Paid monthly by EFT.</li>
          <li>Auctions start at {rand(START_BID)} with no reserve, so the top bid wins.</li>
          <li>Don't bid on your own photos.</li>
        </ul>
        <p className="muted small">This summary is for convenience. The full terms below are what apply.</p>
      </div>

      <nav className="terms-toc" aria-label="Contents">
        <strong>Contents</strong>
        <ol>
          {SECTIONS.slice(1).map((s) => (
            <li key={s.id}>
              <a href={`#seller-terms/${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`terms-${s.id}`)?.scrollIntoView({ behavior: 'smooth' }) }}>
                {s.title.replace(/^\d+\.\s*/, '')}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {SECTIONS.map((s) => (
        <section key={s.id} id={`terms-${s.id}`} className="terms-section">
          <h2>{s.title}</h2>
          {s.body}
        </section>
      ))}

      <p className="terms-note">
        Template notice: these terms are a starting point, not legal advice. Have a South African attorney review them
        and fill in the [bracketed] details before accepting real sellers.
      </p>
      <a className="btn gold" href="#sell">Start selling</a>
    </article>
  )
}
