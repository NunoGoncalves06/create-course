import { ArrowLeft, ArrowRight, Check, TriangleAlert, Lightbulb, Sparkles, Milestone, CircleHelp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/textos'
import { Rico } from './Texto'

export const TOM_TIPO = { contexto: 'ocre', ideia: 'roxo', problema: 'vermelho', tecnica: 'azul', exemplo: 'turquesa', resultado: 'verde', resumo: 'cinza' }
const NOTAS = { aviso: ['vermelho', TriangleAlert], saber: ['verde', Lightbulb], ideia: ['roxo', Sparkles], seguinte: ['azul', Milestone], incerto: ['ocre', CircleHelp] }
const OPS = { '+': ['verde', 'acrescentado'], '~': ['ocre', 'alterado'], '-': ['vermelho', 'retirado'] }

export function Nota({ tipo, texto }) {
  const t = useT(), [tom, I] = NOTAS[tipo]
  return <aside className={`tom-${tom} mt-3 flex gap-2.5 rounded-lg bg-[var(--tf)] p-3`} data-nota={tipo}><I size={19} className="tom-texto mt-0.5 shrink-0" aria-hidden="true" /><div><p className="tom-texto font-titulo font-semibold">{t.notas[tipo]}</p><p className="text-[14.5px] leading-[1.5]"><Rico>{texto}</Rico></p></div></aside>
}

export function Guia({ curso, p, n, total }) {
  const t = useT()
  return (
    <>
      <header className="mb-2 flex items-center justify-between"><span className="text-[14px] text-suave tabular-nums">{t.passo(n + 1, total)}</span><span className={`selo tom-${TOM_TIPO[p.tipo]}`} data-tipo={p.tipo}>{t.tipos[p.tipo]}</span></header>
      <div className="rolar min-h-0 flex-1" tabIndex={0} role="region" aria-label={p.titulo} key={n}>
        <div className="animate-in duration-300 fade-in">
          <h2 lang={curso.idioma} className="mb-2 text-[21px] leading-[1.2] font-bold">{p.titulo}</h2>
          <div className="space-y-2.5 leading-[1.6]">{p.texto.map((x, i) => typeof x === 'string' ? <p key={i}><Rico>{x}</Rico></p> : <ul key={i} className="space-y-1.5 pl-4">{x.lista.map((l, j) => <li key={j} className="list-disc marker:text-[var(--azul-3)]"><Rico>{l}</Rico></li>)}</ul>)}</div>
          {p.nota && <Nota {...p.nota} />}
          {p.incerto && <Nota tipo="incerto" texto={p.incerto} />}
          {p.mudancas && <section className="mt-4"><h3 className="text-[14px] font-semibold text-suave">{t.mudou}</h3><ul className="mt-1 space-y-1">{p.mudancas.map((m, i) => <li key={i} className={`tom-${OPS[m.op][0]} flex gap-2`}><span className="tom-fundo mt-0.5 grid size-5 shrink-0 place-items-center rounded font-bold" role="img" aria-label={t[OPS[m.op][1]]}>{m.op === '-' ? '−' : m.op}</span>{m.texto}</li>)}</ul></section>}
          {p.fontes.length > 0 && <p className="mt-4 border-t border-linha pt-2 pb-1 text-[13px] text-suave">{t.fontes}: {p.fontes.map((f, i) => { const s = curso.fontes.find((x) => x.id === f); return <span key={f}>{i > 0 && '; '}{s.url ? <a href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-tinta">{s.autor}<span className="sr-only"> ({t.novaJanela})</span></a> : s.autor}</span> })}</p>}
        </div>
      </div>
    </>
  )
}

export function Navegacao({ anterior, seguinte, rotulo, fim, className = '' }) {
  const t = useT()
  return (
    <div className={`flex gap-2 ${className}`}>
      <Button variant="outline" className="h-11 border-suave bg-cartao text-[15px]" disabled={!anterior} onClick={anterior}><ArrowLeft aria-hidden="true" />{t.anterior}</Button>
      <Button className="h-11 min-w-0 flex-1 justify-between text-left leading-[1.15] hover:bg-[var(--primario-forte)]" onClick={seguinte}><span className="min-w-0">{rotulo[0] && <span className="block text-[12px] font-normal">{rotulo[0]}<span className="sr-only">:</span> </span>}<span className="block truncate text-[15px]">{rotulo[1]}</span></span>{fim ? <Check aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}</Button>
    </div>
  )
}

export function Atalhos() {
  const t = useT()
  return <p className="mt-2.5 flex items-center justify-center gap-1 text-[12.5px] whitespace-nowrap text-suave"><kbd className="tecla">←</kbd><kbd className="tecla">→</kbd>{t.atalhos[0]}<kbd className="tecla ml-1">R</kbd>{t.atalhos[1]}<kbd className="tecla ml-1">{t.espaco}</kbd>{t.atalhos[2]}</p>
}

export function Objetivos({ curso, aula, passo }) {
  const t = useT()
  return (
    <section className="cartao p-4">
      <h2 className="titulo-menor mb-2">{t.vaisAprender}</h2>
      <ul className="space-y-1.5">{aula.objetivos.map((o, i) => { const ok = passo + 1 >= o.passo; return <li key={i} data-feito={ok} className={`flex gap-2 text-[14.5px] leading-snug ${ok ? '' : 'text-suave'}`}><Caixinha ok={ok} /><span lang={curso.idioma}>{o.texto}</span></li> })}</ul>
    </section>
  )
}
export const Caixinha = ({ ok }) => { const t = useT(); return <span role="img" aria-label={ok ? t.concluida : t.porFazer} className={`mt-px grid size-[18px] shrink-0 place-items-center rounded border-[1.5px] ${ok ? 'border-[var(--verde-3)] bg-[var(--verde-3)] text-white' : 'border-suave'}`}>{ok && <Check size={13} strokeWidth={3.5} aria-hidden="true" />}</span> }
