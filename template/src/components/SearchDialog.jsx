import { useMemo, useState } from 'react'
import { CornerDownLeft, FileText } from 'lucide-react'
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { progressOf, useAppState } from '@/lib/state'
import { go, lessonUrl } from '@/lib/route'
import { useT } from '@/lib/strings'
import { TYPE_TONE } from './Guide'
import { plain, stepText } from './RichText'

const MAX = 25
// Letter by letter, so positions match those of the original text.
export const fold = (s) => Array.from(s, (c) => c.normalize('NFD')[0].toLowerCase()[0]).join('')

export function search(course, lessons, q) {
  const terms = fold(q).split(/\s+/).filter(Boolean)
  if (!terms.length) return { lessons: [], steps: [], totalSteps: 0 }
  const rank = (title, body) => { const a = fold(title), b = a + ' ' + fold(body); return terms.every((t) => b.includes(t)) ? 1 + terms.filter((t) => a.includes(t)).length : 0 }
  const la = [], lp = []
  for (const id of course.modules.flatMap((m) => m.lessons)) {
    const a = lessons[id], n = rank(a.title, a.summary)
    if (n) la.push({ n, a })
    a.steps.forEach((p, i) => { const body = stepText(p), k = rank(p.title, body); if (k) lp.push({ n: k, a, p, i, body }) })
  }
  const byRank = (x, y) => y.n - x.n
  return { terms, lessons: la.sort(byRank), steps: lp.sort(byRank).slice(0, MAX), totalSteps: lp.length }
}

function Highlight({ text, terms = [], truncate }) {
  let t = [...text].join('')
  if (truncate) { const pos = Math.min(...terms.map((x) => fold(t).indexOf(x)).filter((i) => i >= 0), Infinity); if (pos !== Infinity && pos > 60) t = '…' + t.slice(t.indexOf(' ', pos - 45) + 1) }
  const n = fold(t), parts = []
  let i = 0
  while (i < t.length) {
    const nearest = terms.map((x) => [n.indexOf(x, i), x.length]).filter(([p]) => p >= 0).sort((a, b) => a[0] - b[0] || b[1] - a[1])[0]
    if (!nearest) { parts.push(t.slice(i)); break }
    parts.push(t.slice(i, nearest[0]), <mark key={nearest[0]} className="rounded-sm bg-active text-active-ink">{t.slice(nearest[0], nearest[0] + nearest[1])}</mark>); i = nearest[0] + nearest[1]
  }
  return parts
}

export function SearchDialog({ isOpen, setIsOpen, course, lessons }) {
  const t = useT(), e = useAppState(), [q, setQ] = useState(''), { done } = progressOf(e, course.id)
  const r = useMemo(() => search(course, lessons, q), [course, lessons, q]), isEmpty = !q.trim()
  const close = (v) => { setIsOpen(v); if (!v) setQ('') }
  const open = (h) => { close(false); go(h) }
  const recent = e.recent.filter((x) => x.course === course.id && lessons[x.lesson]?.steps[x.step]).slice(0, 3)
  const moduleOf = (id) => course.modules.find((m) => m.lessons.includes(id))
  const item = 'items-start gap-3 rounded-md px-3 py-2.5 text-[15px] data-[selected=true]:bg-[var(--blue-f)]'
  const lessonItem = (a, key, sub, h) => <CommandItem key={key} value={key} onSelect={() => open(h)} className={item}><span className={`tone-${moduleOf(a.id).color} mt-0.5`}><FileText className="size-5" style={{ color: 'var(--tc)' }} /></span><span className="min-w-0 flex-1"><strong className="block font-title font-semibold"><Highlight text={a.title} terms={r.terms} /></strong><span className="block text-[14px] text-soft">{sub ?? <Highlight text={a.summary} terms={r.terms} />}</span></span><span className="text-[13px] whitespace-nowrap text-soft">{t.steps(a.steps.length)}</span></CommandItem>
  const total = r.lessons.length + r.totalSteps
  const heading = (x, y) => <span className="flex justify-between text-[13.5px] font-semibold text-soft"><span>{x}</span><span className="font-normal">{y}</span></span>
  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent showCloseButton={false} className="top-[8vh] flex max-h-[min(680px,84dvh)] translate-y-0 flex-col gap-0 overflow-hidden p-0 sm:max-w-[660px]">
        <DialogTitle className="sr-only">{t.searchCourse}</DialogTitle><DialogDescription className="sr-only">{t.searchPlaceholder}</DialogDescription>
        <Command shouldFilter={false} loop vimBindings={false} className="min-h-0 bg-surface **:data-[slot=command-input-wrapper]:h-14 **:data-[slot=command-input-wrapper]:pr-24">
          <CommandInput value={q} onValueChange={setQ} placeholder={t.searchPlaceholder} className="h-14 text-[16px]" />
          <div className="absolute top-3.5 right-3 flex items-center gap-2">{q && <button type="button" onClick={() => setQ('')} className="h-7 rounded border border-line px-2 text-[13px] font-semibold hover:bg-accent">{t.clearSearch}</button>}<button type="button" aria-label={t.close} onClick={() => close(false)} className="keycap h-7 px-2">Esc</button></div>
          <CommandList className={`scroll-area max-h-none min-h-0 flex-1 p-1.5 ${!isEmpty && !total ? 'hidden' : ''}`}>
            {isEmpty && recent.length > 0 && <CommandGroup heading={t.recent}>{recent.map((x) => lessonItem(lessons[x.lesson], `r-${x.lesson}`, t.continueAt(x.step + 1, lessons[x.lesson].steps[x.step].title), lessonUrl(course.id, x.lesson, x.step)))}</CommandGroup>}
            {isEmpty && course.modules.map((m, i) => <CommandGroup key={m.id} heading={heading(`${i + 1}. ${m.title}`, `${t.doneOf(m.lessons.filter((a) => done[a]).length, m.lessons.length)}`)}>{m.lessons.map((a) => lessonItem(lessons[a], a, null, lessonUrl(course.id, a)))}</CommandGroup>)}
            {r.lessons.length > 0 && <CommandGroup heading={heading(t.lessonsTitle, r.lessons.length)}>{r.lessons.map(({ a }) => lessonItem(a, a.id, null, lessonUrl(course.id, a.id)))}</CommandGroup>}
            {r.steps.length > 0 && <CommandGroup heading={heading(t.stepsTitle, r.totalSteps > MAX ? t.firstOf(MAX, r.totalSteps) : r.totalSteps)}>{r.steps.map(({ a, p, i, body }) => <CommandItem key={`${a.id}-${i}`} value={`${a.id}-${i}`} onSelect={() => open(lessonUrl(course.id, a.id, i))} className={item}><span className={`tone-${TYPE_TONE[p.type]} tone-fill mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[13px] font-bold`}>{i + 1}</span><span className="min-w-0 flex-1"><strong className="block font-title font-semibold"><Highlight text={plain(p.title)} terms={r.terms} /></strong><span className="block text-[13px] text-soft">{t.stepOf(a.title, i + 1, a.steps.length)}</span><span className="line-clamp-2 text-[14px]"><Highlight text={body} terms={r.terms} truncate /></span></span><span className={`badge tone-${TYPE_TONE[p.type]} max-sm:hidden`}>{t.types[p.type]}</span></CommandItem>)}</CommandGroup>}
          </CommandList>
          {!isEmpty && !total && <div className="flex-1 px-4 py-10 text-center"><p className="font-title text-[18px] font-semibold">{t.noMatches(q)}</p><p className="mt-1 text-soft">{t.tryThese}</p><div className="mt-4 flex flex-wrap justify-center gap-2">{course.searches.map((s) => <button key={s} type="button" onClick={() => setQ(s)} className="min-h-9 rounded-md border border-soft px-3 font-semibold hover:bg-accent">{s}</button>)}</div></div>}
          <div className="flex items-center gap-1.5 border-t border-line px-3.5 py-2 text-[13px] text-soft"><span className="hidden items-center gap-1.5 sm:flex"><kbd className="keycap">↑</kbd><kbd className="keycap">↓</kbd>{t.move}<kbd className="keycap ml-2"><CornerDownLeft size={12} /></kbd>{t.open}<kbd className="keycap ml-2">Esc</kbd>{t.close}</span><span className="ml-auto" role="status">{isEmpty ? `${t.lessons(Object.keys(lessons).length)}, ${t.steps(Object.values(lessons).reduce((s, a) => s + a.steps.length, 0))}` : t.results(total)}</span></div>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
