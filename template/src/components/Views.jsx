import { useRef, useState } from 'react'
import { Download, Upload, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { courses } from 'virtual:courses'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { progressOf, merge, parseFile, update, getState, toFile, resetCourse, useAppState } from '@/lib/state'
import { go, lessonUrl } from '@/lib/route'
import { useT } from '@/lib/strings'
import { Logo } from './Logo'
import { count } from './Sidebar'
import { Note } from './Guide'
import { RichText } from './RichText'
import { termsInStep } from '@/lib/glossary'

const Page = ({ title, intro, children }) => (
  <div className="panel scroll-area h-full p-8"><div className="mx-auto max-w-[860px]">
    <h1 className="text-[32px] leading-tight font-bold">{title}</h1><p className="mt-1.5 max-w-[65ch] text-soft">{intro}</p>{children}
  </div></div>
)
const neutral = 'h-11 border-soft bg-surface'
const list = 'divide-y divide-line border-y border-line'

export function Courses() {
  const t = useT(), e = useAppState(), file = useRef(null), [toDelete, setToDelete] = useState(null)
  const exportProgress = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([toFile(getState())], { type: 'application/json' }))
    a.download = `create-course-progress-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    toast.success(t.exported)
  }
  const importProgress = async (ev) => {
    const f = ev.target.files[0]
    if (!f) return
    try { const incoming = parseFile(await f.text()); update((x) => merge(x, incoming)); toast.success(t.imported) }
    catch (error) { toast.error(error.message === 'json' ? t.errorJson : t.errorFormat) }
    file.current.value = '' // allows choosing the same file again
  }
  return (
    <Page title={t.courses} intro={t.coursesIntro}>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="outline" className={neutral} onClick={exportProgress}><Download aria-hidden="true" />{t.exportProgress}</Button>
        <Button variant="outline" className={neutral} onClick={() => file.current.click()}><Upload aria-hidden="true" />{t.importProgress}</Button>
        <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={importProgress} />
      </div>
      <ul className={`mt-6 ${list}`}>{courses.map((c) => {
        const p = progressOf(e, c.id), s = count(c, p.done), started = s.done > 0 || Object.keys(p.quiz).length > 0
        const r = e.recent.find((x) => x.course === c.id && c.lessonSummaries[x.lesson])
        return (
          <li key={c.id} data-course={c.id} className="flex gap-5 py-5">
            <Logo id={c.id} className="size-24 shrink-0" />
            <div className="min-w-0 flex-1">
              <h2 className="text-[21px] leading-tight font-bold">{c.title}</h2><p className="mt-1 max-w-[65ch] leading-[1.5]">{c.description}</p>
              <p className="mt-2 flex flex-wrap gap-2"><span className="badge tone-green">{t.levels[c.level]}</span><span className="badge tone-purple">{t.lessons(s.total)}</span><span className="badge tone-ochre">{t.min(Object.values(c.lessonSummaries).reduce((x, a) => x + a.minutes, 0))}</span></p>
              <div className="mt-3 flex max-w-[420px] items-center gap-3"><Progress value={(s.done / s.total) * 100} aria-label={`${t.progress}: ${c.title}`} className="h-2.5" /><span className="text-[14px] tabular-nums">{t.doneOf(s.done, s.total)}</span></div>
            </div>
            <div className="flex shrink-0 flex-col gap-2">
              <Button className="h-11" onClick={() => go(r ? lessonUrl(c.id, r.lesson, r.step) : lessonUrl(c.id, c.modules[0].lessons[0]))}>{r ? t.resume : t.start}<span className="sr-only">: {c.title}</span></Button>
              {started && <Button variant="outline" className={neutral} onClick={() => setToDelete(c)}>{t.startOver}<span className="sr-only">: {c.title}</span></Button>}
            </div>
          </li>
        )
      })}</ul>
      <Dialog open={!!toDelete} onOpenChange={(v) => !v && setToDelete(null)}>
        <DialogContent showCloseButton={false}>
          <DialogTitle>{toDelete && t.startOverTitle(toDelete.title)}</DialogTitle><DialogDescription className="text-[15px]">{t.startOverText}</DialogDescription>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline" className={neutral}>{t.cancel}</Button></DialogClose>
            <Button className="h-11 bg-[#b3372f] text-white hover:bg-[#98221b]" onClick={() => { resetCourse(toDelete.id); setToDelete(null) }}>{t.deleteProgress}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Page>
  )
}

export function Quizzes({ course }) {
  const t = useT(), { quiz } = progressOf(useAppState(), course.id)
  return (
    <Page title={t.quizzes} intro={t.quizIntro}>
      {course.modules.map((m) => (
        <section key={m.id} className={`tone-${m.color} mt-6`}>
          <h2 className="flex items-center gap-2 text-[18px] font-bold"><span className="size-3.5 rounded-[3px] bg-[var(--t3)]" />{m.title}</h2>
          <ul className={`mt-2 ${list}`}>{m.lessons.map((a) => {
            const q = quiz[a], n = q?.current ? Object.keys(q.current.answers).length : 0, inProgress = n > 0 && n < q.current.list.length
            return (
              <li key={a} data-lesson={a} className="flex min-h-14 items-center gap-3 py-2">
                <span className="flex-1 font-semibold">{course.lessonSummaries[a].title}</span>
                <span className="text-right text-[14px] text-soft">{q?.total ? t.best(q.best, q.total) : inProgress ? t.inProgress : t.toDo}</span>
                <Button asChild variant="outline" className={neutral}><a href={lessonUrl(course.id, a, 'quiz')}>{inProgress ? t.resume : q?.total ? t.review : t.start}<span className="sr-only">: {course.lessonSummaries[a].title}</span></a></Button>
              </li>
            )
          })}</ul>
        </section>
      ))}
    </Page>
  )
}

const stepsOf = (course, lessons) => course.modules.flatMap((m) => m.lessons).flatMap((id) => lessons[id].steps.map((p, i) => ({ a: lessons[id], p, i })))
const StepLink = ({ course, a, p, i }) => <a href={lessonUrl(course.id, a.id, i)} lang={course.language} className="underline underline-offset-2 hover:text-primary">{a.title}: {p.title}</a>

export function Glossary({ course, lessons }) {
  const t = useT()
  const steps = stepsOf(course, lessons).map((x) => ({ ...x, terms: termsInStep(course.glossary, x.p) }))
  const terms = [...course.glossary].sort((a, b) => a.term.localeCompare(b.term, course.language))
  return (
    <Page title={t.glossary} intro={terms.length ? t.glossaryIntro : t.noGlossary}>
      <ul className={`mt-6 ${list}`}>{terms.map((g) => {
        const where = steps.filter((x) => x.terms.includes(g))
        return (
          <li key={g.term} className="py-4">
            <h2 lang={course.language} className="text-[17px] leading-snug font-semibold">{g.term}</h2>
            <p lang={course.language} className="max-w-[70ch] text-[15px] leading-[1.55]"><RichText>{g.definition}</RichText></p>
            {where.length > 0 && <details className="mt-1 text-[14.5px]"><summary className="min-h-8 cursor-pointer py-1 font-semibold text-soft">{t.appearsIn(where.length)}</summary><ul className="space-y-1 pl-4">{where.map((x) => <li key={x.a.id + x.i}><StepLink course={course} {...x} /></li>)}</ul></details>}
          </li>
        )
      })}</ul>
    </Page>
  )
}

export function Sources({ course, lessons }) {
  const t = useT()
  const steps = stepsOf(course, lessons)
  const uncertainPoints = steps.filter(({ p }) => p.uncertain)
  const stepLink = (x) => <StepLink course={course} {...x} />
  return (
    <Page title={t.sources} intro={t.sourcesIntro}>
      <ul className={`mt-6 ${list}`}>{course.sources.map((f) => {
        const where = steps.filter(({ p }) => p.sources.includes(f.id))
        return (
          <li key={f.id} className="py-4">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="text-[17px] leading-snug font-semibold">{f.url ? <a href={f.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-primary">{f.title}<ExternalLink size={14} className="ml-1.5 inline" aria-hidden="true" /><span className="sr-only"> ({t.newTab})</span></a> : f.title}</h2>
                <p className="text-[14.5px] text-soft">{f.author}{f.accessed && `, ${t.accessed(f.accessed)}`}</p>
              </div>
              <span className={`badge tone-${f.type === 'provided' ? 'blue' : 'green'}`}>{t[f.type]}</span>
            </div>
            {where.length > 0 && <details className="mt-1 text-[14.5px]"><summary className="min-h-8 cursor-pointer py-1 font-semibold">{t.citedIn(where.length)}</summary><ul className="space-y-1 pl-4">{where.map((x) => <li key={x.a.id + x.i}>{stepLink(x)}</li>)}</ul></details>}
          </li>
        )
      })}</ul>
      {uncertainPoints.length > 0 && <section className="mt-8"><h2 className="text-[21px] font-bold">{t.uncertainPoints}</h2>{uncertainPoints.map((x) => <div key={x.a.id + x.i} className="mt-3">{stepLink(x)}<Note type="uncertain" text={x.p.uncertain} /></div>)}</section>}
    </Page>
  )
}
