import { ListChecks } from 'lucide-react'
import { useT } from '@/lib/strings'

// The line of steps. The last point is the quiz.
export function Timeline({ lesson, pos, go }) {
  const t = useT(), n = lesson.steps.length, points = [...lesson.steps.map((p) => p.short), t.quiz]
  // two rows only where one does not fit: always past 8 points, otherwise when the panel is narrow
  const cols = points.length > 6 ? Math.ceil(points.length / 2) : points.length, oneRow = points.length <= 8
  return (
    <nav aria-label={t.inThisLesson} className="@container panel isolate shrink-0 px-4 pt-2.5 pb-2.5">
      <div className="mb-2 flex justify-between"><h2 className="subtitle">{t.inThisLesson}</h2><span className="text-[14px] text-soft tabular-nums">{pos < n ? t.step(pos + 1, n) : t.quiz}</span></div>
      <ol className={`grid grid-cols-[repeat(var(--cols),minmax(0,1fr))] gap-y-1.5 ${oneRow ? '@min-[540px]:grid-flow-col @min-[540px]:grid-cols-none @min-[540px]:auto-cols-[minmax(0,1fr)]' : ''}`} style={{ '--cols': cols }}>{points.map((r, i) => (
        <li key={i} className="relative flex min-w-0 justify-center">
          {(i % cols > 0 || (i > 0 && oneRow)) && <span className={`absolute top-[13px] right-1/2 h-[3px] w-full ${i % cols ? '' : 'hidden @min-[540px]:block'} ${i <= pos ? 'bg-[var(--blue-3)]' : 'bg-line'}`} />}
          <button type="button" onClick={() => go(i)} aria-current={i === pos ? 'step' : undefined} aria-label={i < n ? `${i + 1}. ${r}` : r} className="group relative z-10 flex min-h-11 w-full flex-col items-center rounded-md">
            <span className={`grid size-7 place-items-center rounded-full border-2 text-[13px] font-bold tabular-nums transition-colors group-hover:border-ink ${i === pos ? 'border-active-ink bg-active text-active-ink dark:border-active' : i < pos ? 'border-[var(--blue-3)] bg-[var(--blue-f)]' : 'border-line bg-surface text-soft'}`}>{i < n ? i + 1 : <ListChecks size={15} aria-hidden="true" />}</span>
            <span aria-hidden="true" className={`mt-0.5 px-0.5 text-center text-[12px] leading-tight ${i === pos ? 'font-bold' : 'text-soft'}`}>{r}</span>
          </button>
        </li>
      ))}</ol>
    </nav>
  )
}
