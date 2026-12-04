/*
 * Glad Pharmacy brand geometry, redrawn from the supplied logo image.
 * TODO: replace <Logo> with the original artwork file once it is in src/assets/.
 */

const BLUE = 'var(--logo-blue)'
const GREEN = 'var(--logo-green)'

/** The ring-and-cross mark in a 200×200 box: blue upper-left half, green lower-right. */
function MarkPaths({ ring = true }: { ring?: boolean }) {
  return (
    <>
      {ring && (
        <>
          <path d="M35.3 164.7A91.5 91.5 0 0 1 164.7 35.3" fill="none" stroke={BLUE} strokeWidth="17" />
          <path d="M164.7 35.3A91.5 91.5 0 0 1 35.3 164.7" fill="none" stroke={GREEN} strokeWidth="17" />
        </>
      )}
      <path d="M82 82V43a18 18 0 0 1 36 0V82Z" fill={GREEN} />
      <path d="M82 82H43a18 18 0 0 0 0 36H82Z" fill={GREEN} />
      <path d="M82 82H118L82 118Z" fill={GREEN} />
      <path d="M118 82H157a18 18 0 0 1 0 36H118Z" fill={BLUE} />
      <path d="M82 118V157a18 18 0 0 0 36 0V118Z" fill={BLUE} />
      <path d="M118 82V118H82Z" fill={BLUE} />
    </>
  )
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg className={`logo ${className}`} viewBox="0 0 2000 700" role="img" aria-label="Glad Pharmacy">
      <g transform="translate(1594 0) scale(1.84)">
        <MarkPaths />
      </g>
      <text
        x="12"
        y="598"
        textLength="1975"
        lengthAdjust="spacingAndGlyphs"
        fontFamily="Nunito, 'Arial Rounded MT Bold', sans-serif"
        fontWeight="800"
        fontSize="312"
      >
        <tspan fill={BLUE}>Glad</tspan>
        <tspan fill={GREEN}>Pharmacy</tspan>
      </text>
      <path d="M32 645H1868Q1912 645 1930 598" fill="none" stroke={GREEN} strokeWidth="30" strokeLinecap="round" />
    </svg>
  )
}

/** The mark alone, scaled up as the page's signature object. */
export function BrandRing({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
      <MarkPaths />
    </svg>
  )
}

/** The logo's underline: a long green rule that turns up at its end. */
export function Swoosh({ className = '' }: { className?: string }) {
  return (
    <span className={`swoosh ${className}`} aria-hidden="true">
      <span className="swoosh-line" />
      <svg className="swoosh-turn" viewBox="0 0 34 30">
        <path d="M0 26.5H6Q22 26.5 30 4" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      </svg>
    </span>
  )
}
