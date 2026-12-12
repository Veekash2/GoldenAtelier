const GOLD = '#C9A24B'
const GREEN = '#1F3B2D'

export default function Logo({ size = 64, ring = true }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-90 -90 180 180"
      role="img"
      aria-label="The Golden Atelier logo"
    >
      <defs>
        <path id="ga-arc-top" d="M-66 0 A66 66 0 0 1 66 0" />
        <path id="ga-arc-bot" d="M-74 0 A74 74 0 0 0 74 0" />
      </defs>
      <circle r="86" fill={GREEN} />
      <circle r="80" fill="none" stroke={GOLD} strokeWidth="1" />
      <circle r="52" fill="none" stroke={GOLD} strokeWidth="0.5" />
      {ring && (
        <>
          <text fontFamily="Cormorant Garamond, Georgia, serif" fontSize="12" letterSpacing="2.5" fill={GOLD}>
            <textPath href="#ga-arc-top" startOffset="50%" textAnchor="middle">
              THE GOLDEN ATELIER
            </textPath>
          </text>
          <text fontFamily="Cormorant Garamond, Georgia, serif" fontSize="11" letterSpacing="3" fill={GOLD}>
            <textPath href="#ga-arc-bot" startOffset="50%" textAnchor="middle">
              EST · 2026
            </textPath>
          </text>
        </>
      )}
      <text x="-11" y="13" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="42" textAnchor="middle" fill={GOLD}>
        G
      </text>
      <path
        d="M3 15 L15 -20 L27 15 M7 4 L23 4 M15 -20 L15 20"
        stroke={GOLD}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  )
}
