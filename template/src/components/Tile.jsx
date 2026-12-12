// The azulejo tile is the visual signature: its pattern comes from the course id, so each course always has its own.
const PAIRS = [['blue', 'ochre'], ['blue', 'green'], ['purple', 'ochre'], ['green', 'ochre'], ['blue', 'orange'], ['turquoise', 'ochre']]
const seed = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }

export function Tile({ id, className, ...p }) {
  const n = seed(id), [a, b] = PAIRS[n % PAIRS.length], center = (n >> 4) % 3, corner = (n >> 7) % 3, petal = 20 + ((n >> 10) % 4) * 4
  const quarter = (
    <>
      <path d={`M50 50C${50 - petal / 2} ${50 - petal} ${24} ${30} 20 20C30 24 ${50 - petal} ${50 - petal / 2} 50 50Z`} fill={`var(--${a}-3)`} />
      {corner === 0 && <path d="M0 0H26A26 26 0 0 1 0 26Z" fill={`var(--${b}-2)`} />}
      {corner === 1 && <path d="M0 0H30L0 30Z" fill={`var(--${b}-2)`} />}
      {corner === 2 && <path d="M0 12A12 12 0 0 0 12 0H22A22 22 0 0 1 0 22Z" fill={`var(--${b}-2)`} />}
      <path d="M50 6C43 14 43 24 50 32Z M50 6C57 14 57 24 50 32Z" fill={`var(--${a}-2)`} />
    </>
  )
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} {...p}>
      <rect width="100" height="100" fill="var(--glaze)" />
      {[0, 90, 180, 270].map((r) => <g key={r} transform={`rotate(${r} 50 50)`}>{quarter}</g>)}
      {center === 0 && <circle cx="50" cy="50" r="9" fill={`var(--${b}-2)`} />}
      {center === 1 && <rect x="42" y="42" width="16" height="16" transform="rotate(45 50 50)" fill={`var(--${b}-2)`} />}
      {center === 2 && <circle cx="50" cy="50" r="7" fill="var(--glaze)" stroke={`var(--${b}-3)`} strokeWidth="5" />}
      <rect x="1.5" y="1.5" width="97" height="97" fill="none" stroke="var(--outline)" strokeWidth="3" />
    </svg>
  )
}
