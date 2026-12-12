// O azulejo é a assinatura visual: o padrão nasce do id do curso, por isso cada curso tem sempre o seu.
const PARES = [['azul', 'ocre'], ['azul', 'verde'], ['roxo', 'ocre'], ['verde', 'ocre'], ['azul', 'laranja'], ['turquesa', 'ocre']]
const semente = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }

export function Azulejo({ id, className, ...p }) {
  const n = semente(id), [a, b] = PARES[n % PARES.length], centro = (n >> 4) % 3, canto = (n >> 7) % 3, petala = 20 + ((n >> 10) % 4) * 4
  const quarto = (
    <>
      <path d={`M50 50C${50 - petala / 2} ${50 - petala} ${24} ${30} 20 20C30 24 ${50 - petala} ${50 - petala / 2} 50 50Z`} fill={`var(--${a}-3)`} />
      {canto === 0 && <path d="M0 0H26A26 26 0 0 1 0 26Z" fill={`var(--${b}-2)`} />}
      {canto === 1 && <path d="M0 0H30L0 30Z" fill={`var(--${b}-2)`} />}
      {canto === 2 && <path d="M0 12A12 12 0 0 0 12 0H22A22 22 0 0 1 0 22Z" fill={`var(--${b}-2)`} />}
      <path d="M50 6C43 14 43 24 50 32Z M50 6C57 14 57 24 50 32Z" fill={`var(--${a}-2)`} />
    </>
  )
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} {...p}>
      <rect width="100" height="100" fill="var(--vidrado)" />
      {[0, 90, 180, 270].map((r) => <g key={r} transform={`rotate(${r} 50 50)`}>{quarto}</g>)}
      {centro === 0 && <circle cx="50" cy="50" r="9" fill={`var(--${b}-2)`} />}
      {centro === 1 && <rect x="42" y="42" width="16" height="16" transform="rotate(45 50 50)" fill={`var(--${b}-2)`} />}
      {centro === 2 && <circle cx="50" cy="50" r="7" fill="var(--vidrado)" stroke={`var(--${b}-3)`} strokeWidth="5" />}
      <rect x="1.5" y="1.5" width="97" height="97" fill="none" stroke="var(--traco)" strokeWidth="3" />
    </svg>
  )
}
