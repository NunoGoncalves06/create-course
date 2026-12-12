import { ListChecks } from 'lucide-react'
import { useT } from '@/lib/textos'

// Linha dos passos. O último ponto é o questionário.
export function Linha({ aula, pos, ir }) {
  const t = useT(), n = aula.passos.length, pontos = [...aula.passos.map((p) => p.curto), t.questionario]
  return (
    <nav aria-label={t.nestaAula} className="cartao isolate px-4 pt-3 pb-3">
      <div className="mb-2 flex justify-between"><h2 className="titulo-menor">{t.nestaAula}</h2><span className="text-[14px] text-suave tabular-nums">{pos < n ? t.passo(pos + 1, n) : t.questionario}</span></div>
      <ol className="flex">{pontos.map((r, i) => (
        <li key={i} className="relative flex min-w-0 flex-1 justify-center">
          {i > 0 && <span className={`absolute top-[13px] right-1/2 h-[3px] w-full ${i <= pos ? 'bg-[var(--azul-3)]' : 'bg-linha'}`} />}
          <button type="button" onClick={() => ir(i)} aria-current={i === pos ? 'step' : undefined} aria-label={i < n ? `${i + 1}. ${r}` : r} className="group relative z-10 flex min-h-12 w-full flex-col items-center rounded-md">
            <span className={`grid size-7 place-items-center rounded-full border-2 text-[13px] font-bold tabular-nums transition-colors group-hover:border-tinta ${i === pos ? 'border-ativo-tinta bg-ativo text-ativo-tinta dark:border-ativo' : i < pos ? 'border-[var(--azul-3)] bg-[var(--azul-f)]' : 'border-linha bg-cartao text-suave'}`}>{i < n ? i + 1 : <ListChecks size={15} aria-hidden="true" />}</span>
            <span aria-hidden="true" className={`mt-0.5 px-0.5 text-center text-[12.5px] leading-tight ${i === pos ? 'font-bold' : 'text-suave'}`}>{r}</span>
          </button>
        </li>
      ))}</ol>
    </nav>
  )
}
