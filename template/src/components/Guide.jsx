import { ArrowLeft, ArrowRight, Check, TriangleAlert, Lightbulb, Sparkles, Milestone, CircleHelp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/strings'
import { RichText } from './RichText'
import { termsInStep } from '@/lib/glossary'

export const TYPE_TONE = { context: 'ochre', idea: 'purple', problem: 'red', technique: 'blue', example: 'turquoise', result: 'green', summary: 'gray' }
const NOTES = { warning: ['red', TriangleAlert], tip: ['green', Lightbulb], idea: ['purple', Sparkles], next: ['blue', Milestone], uncertain: ['ochre', CircleHelp] }
const OPS = { '+': ['green', 'added'], '~': ['ochre', 'changed'], '-': ['red', 'removed'] }

export function Note({ type, text }) {
  const t = useT(), [tone, I] = NOTES[type]
  return <aside className={`tone-${tone} mt-3.5 flex gap-2.5 rounded-lg bg-[var(--tf)] p-3.5`} data-note={type}><I size={19} className="tone-text mt-0.5 shrink-0" aria-hidden="true" /><div><p className="tone-text font-title text-[15.5px] font-semibold">{t.notes[type]}</p><p className="text-[15px] leading-[1.55]"><RichText>{text}</RichText></p></div></aside>
}

export function Guide({ course, p, n, total }) {
  const t = useT()
  const terms = termsInStep(course.glossary, p)
  return (
    <>
      <header className="mb-2.5 flex items-center justify-between"><span className="text-[14px] text-soft tabular-nums">{t.step(n + 1, total)}</span><span className={`badge tone-${TYPE_TONE[p.type]}`} data-type={p.type}>{t.types[p.type]}</span></header>
      <div className="scroll-area min-h-0 flex-1 pr-1" tabIndex={0} role="region" aria-label={p.title} key={n}>
        <div className="animate-in duration-300 fade-in max-w-[62ch]">
          <h2 lang={course.language} className="mb-2.5 text-[23px] leading-[1.22] font-bold">{p.title}</h2>
          <div className="space-y-3 text-[16px] leading-[1.65]">{p.text.map((x, i) => typeof x === 'string' ? <p key={i}><RichText>{x}</RichText></p> : <ul key={i} className="space-y-1.5 pl-4">{x.list.map((l, j) => <li key={j} className="list-disc marker:text-[var(--blue-3)]"><RichText>{l}</RichText></li>)}</ul>)}</div>
          {p.note && <Note {...p.note} />}
          {p.uncertain && <Note type="uncertain" text={p.uncertain} />}
          {p.changes && <section className="mt-4"><h3 className="text-[14px] font-semibold text-soft">{t.whatChanged}</h3><ul className="mt-1.5 space-y-1 text-[15px]">{p.changes.map((m, i) => <li key={i} className={`tone-${OPS[m.op][0]} flex gap-2`}><span className="tone-fill mt-0.5 grid size-5 shrink-0 place-items-center rounded font-bold" role="img" aria-label={t[OPS[m.op][1]]}>{m.op === '-' ? '−' : m.op}</span>{m.text}</li>)}</ul></section>}
          {terms.length > 0 && <section className="mt-4 border-t border-line pt-2.5" data-terms><h3 className="text-[14px] font-semibold text-soft">{t.conceptsHere}</h3><dl lang={course.language} className="mt-1.5 space-y-1.5 text-[14px] leading-[1.5]">{terms.map((c) => <div key={c.term}><dt className="inline font-semibold">{c.term}: </dt><dd className="inline text-soft"><RichText>{c.definition}</RichText></dd></div>)}</dl></section>}
          {p.sources.length > 0 && <p className="mt-4 border-t border-line pt-2.5 pb-1 text-[13.5px] text-soft">{t.sources}: {p.sources.map((f, i) => { const s = course.sources.find((x) => x.id === f); return <span key={f}>{i > 0 && '; '}{s.url ? <a href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">{s.author}<span className="sr-only"> ({t.newTab})</span></a> : s.author}</span> })}</p>}
        </div>
      </div>
    </>
  )
}

export function Navigation({ previous, next, label, isEnd, className = '' }) {
  const t = useT()
  return (
    <div className={`flex gap-2 ${className}`}>
      <Button variant="outline" className="h-11 border-soft bg-surface text-[15px]" disabled={!previous} onClick={previous}><ArrowLeft aria-hidden="true" />{t.previous}</Button>
      <Button className="h-11 min-w-0 flex-1 justify-between text-left leading-[1.15] hover:bg-[var(--primary-strong)]" onClick={next}><span className="min-w-0">{label[0] && <span className="block text-[12px] font-normal">{label[0]}<span className="sr-only">:</span> </span>}<span className="block truncate text-[15px]">{label[1]}</span></span>{isEnd ? <Check aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}</Button>
    </div>
  )
}

export function Shortcuts() {
  const t = useT()
  return <p className="mt-2.5 flex items-center justify-center gap-1 text-[12.5px] whitespace-nowrap text-soft"><kbd className="keycap">←</kbd><kbd className="keycap">→</kbd>{t.shortcuts[0]}<kbd className="keycap ml-1">R</kbd>{t.shortcuts[1]}<kbd className="keycap ml-1">{t.space}</kbd>{t.shortcuts[2]}</p>
}

export function Objectives({ course, lesson, step }) {
  const t = useT()
  return (
    <section className="panel px-5 py-3.5">
      <h2 className="subtitle mb-2">{t.youWillLearn}</h2>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-x-4 gap-y-2">{lesson.objectives.map((o, i) => { const ok = step + 1 >= o.step; return <li key={i} data-done={ok} className={`flex items-start gap-2 text-[14px] leading-snug ${ok ? '' : 'text-soft'}`}><Checkmark ok={ok} /><span lang={course.language}>{o.text}</span></li> })}</ul>
    </section>
  )
}
export const Checkmark = ({ ok }) => { const t = useT(); return <span role="img" aria-label={ok ? t.finished : t.toDo} className={`mt-px grid size-[18px] shrink-0 place-items-center rounded border-[1.5px] ${ok ? 'border-[var(--green-3)] bg-[var(--green-3)] text-white' : 'border-soft'}`}>{ok && <Check size={13} strokeWidth={3.5} aria-hidden="true" />}</span> }
