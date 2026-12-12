// The mark: three steps of a lesson. The widths come from the id, so each course always has its own.
const seed = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }

export function Logo({ id, className, ...p }) {
  const n = seed(id)
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} {...p}>
      <rect width="100" height="100" rx="22" className="fill-foreground" />
      {[0, 1, 2].map((i) => <rect key={i} x="22" y={24 + i * 20} width={28 + ((n >>> (i * 5)) % 29)} height="12" rx="6" className={i === 2 ? 'fill-primary' : 'fill-card'} />)}
    </svg>
  )
}
