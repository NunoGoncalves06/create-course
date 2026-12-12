import { useEffect, useState } from 'react'
import { ChevronDown, Folder, FolderOpen, FileText, CircleCheck } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Progress } from '@/components/ui/progress'
import { progressOf, update, useAppState } from '@/lib/state'
import { lessonUrl } from '@/lib/route'
import { useT } from '@/lib/strings'
import { Logo } from './Logo'
import { Checkmark } from './Guide'

export const count = (course, done) => { const lessons = course.modules.flatMap((m) => m.lessons); return { total: lessons.length, done: lessons.filter((a) => done[a]).length } }
const pad = (i) => String(i + 1).padStart(2, '0')

export function Sidebar({ course, lessonId, onPick, close }) {
  const t = useT(), e = useAppState(), { done, quiz } = progressOf(e, course.id), totals = count(course, done)
  const currentModule = course.modules.find((m) => m.lessons.includes(lessonId))?.id
  const [openId, setOpenId] = useState(currentModule ?? course.modules[0].id)
  useEffect(() => { if (currentModule) setOpenId(currentModule) }, [currentModule, lessonId])
  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex items-center gap-2.5 px-2 pt-1"><Logo id={course.id} className="size-8 shrink-0 rounded" /><div className="min-w-0 flex-1"><p className="truncate font-title leading-tight font-semibold">{course.title}</p><p className="text-[13px] text-soft">{t.lessons(totals.total)}</p></div>{close}</div>
      <nav aria-label={course.title} className="scroll-area min-h-0 flex-1 pr-1">
        {course.modules.map((m, i) => {
          const doneInside = m.lessons.filter((a) => done[a]).length, isOpen = openId === m.id, P = isOpen ? FolderOpen : Folder
          return (
            <Collapsible key={m.id} open={isOpen} onOpenChange={(v) => setOpenId(v ? m.id : null)} className={`tone-${m.color}`}>
              <CollapsibleTrigger className="flex min-h-9 w-full items-center gap-2 rounded-md px-1.5 py-1 text-left font-semibold hover:bg-accent">
                <ChevronDown size={16} aria-hidden="true" className={`shrink-0 transition-transform ${isOpen ? '' : '-rotate-90'}`} /><P size={19} aria-hidden="true" className="shrink-0" fill="var(--t2)" stroke="var(--tc)" />
                <span className="flex-1 leading-tight">{pad(i)}. {m.title}</span><span className="text-[13px] font-normal text-soft tabular-nums">{t.doneOf(doneInside, m.lessons.length)}</span>
              </CollapsibleTrigger>
              <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                <ul className="mb-2 ml-[13px] border-l-2 border-line py-0.5 pl-2.5">{m.lessons.map((a) => {
                  const q = quiz[a], current = a === lessonId
                  return <li key={a}><a href={lessonUrl(course.id, a)} onClick={onPick} aria-current={current ? 'page' : undefined} className={`flex min-h-8 items-center gap-2 rounded-md px-2 py-1 leading-tight ${current ? 'bg-active font-semibold text-active-ink' : 'hover:bg-accent'}`}>
                    {done[a] ? <CircleCheck size={16} role="img" aria-hidden={false} aria-label={t.finished} className={`shrink-0 ${current ? '' : 'text-[var(--green-c)]'}`} /> : <FileText size={16} aria-hidden="true" className="shrink-0 opacity-60" />}
                    <span className="flex-1">{course.lessonSummaries[a].title}</span>{q?.total && <span className="text-[12.5px] tabular-nums" title={t.best(q.best, q.total)}><span className="sr-only">{t.best(q.best, q.total)}</span><span aria-hidden="true">{q.best}/{q.total}</span></span>}</a></li>
                })}</ul>
              </CollapsibleContent>
            </Collapsible>
          )
        })}
      </nav>
      <Collapsible open={e.progressOpen} onOpenChange={(v) => update(() => ({ progressOpen: v }))} className="panel shrink-0">
        <CollapsibleTrigger className="flex min-h-11 w-full items-center gap-2 px-3.5 py-2"><span className="subtitle flex-1 text-left">{t.progress}</span><span className="tabular-nums">{totals.done} / {totals.total}</span><ChevronDown size={16} aria-hidden="true" className={`transition-transform ${e.progressOpen ? '' : '-rotate-90'}`} /></CollapsibleTrigger>
        <CollapsibleContent className="px-3.5 pb-3"><Progress value={(totals.done / totals.total) * 100} aria-label={t.progress} className="mb-2.5 h-2.5" />
          <ul className="scroll-area max-h-56 space-y-1 text-[14px]">{course.modules.map((m) => { const f = m.lessons.filter((a) => done[a]).length; return <li key={m.id} className="flex gap-2"><Checkmark ok={f === m.lessons.length} /><span className="flex-1">{m.title}</span><span className="text-soft tabular-nums">{t.doneOf(f, m.lessons.length)}</span></li> })}</ul>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
