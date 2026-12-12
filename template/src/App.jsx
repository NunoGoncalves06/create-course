import { useEffect, useRef, useState } from 'react'
import { X, Clock, ChartNoAxesColumnIncreasing, ListOrdered } from 'lucide-react'
import { toast } from 'sonner'
import { loaders, courses } from 'virtual:courses'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Toaster } from '@/components/ui/sonner'
import { getState, onSaveError, useAppState, visit } from '@/lib/state'
import { go, parseRoute, lessonUrl, useHash } from '@/lib/route'
import { CourseLanguageContext, StringsContext, LANGUAGES, STRINGS, useT } from '@/lib/strings'
import { Shortcuts, Guide, Navigation, Objectives } from '@/components/Guide'
import { Sidebar } from '@/components/Sidebar'
import { Timeline } from '@/components/Timeline'
import { Stage } from '@/components/Stage'
import { SearchDialog } from '@/components/SearchDialog'
import { QuizGuide, Quiz } from '@/components/Quiz'
import { Tabs, TopBar } from '@/components/TopBar'
import { Courses, Glossary, Sources, Quizzes } from '@/components/Views'

function useCourse(id) {
  const [data, setData] = useState({})
  useEffect(() => {
    if (!loaders[id] || data[id]) return
    const put = (v) => setData((d) => ({ ...d, [id]: v }))
    loaders[id]().then((m) => put(m.default), () => put('error'))
  }, [id, data])
  return data[id]
}

function Lesson({ course, lessons, lesson, step, commands }) {
  const t = useT(), n = lesson.steps.length, quiz = step === 'quiz', pos = quiz ? n : step, p = lesson.steps[step]
  const [shown, setShown] = useState(null)
  const order = course.modules.flatMap((m) => m.lessons), module = course.modules.find((m) => m.lessons.includes(lesson.id)), next = lessons[order[order.indexOf(lesson.id) + 1]]
  const goTo = (i) => go(lessonUrl(course.id, lesson.id, i >= n ? 'quiz' : i))
  const move = (d) => { const i = pos + d; if (i >= 0 && i <= n) goTo(i) }
  const advance = () => {
    if (!quiz) move(1)
    else if (next) go(lessonUrl(course.id, next.id))
    else { toast.success(t.courseFinished); go('#/courses') }
  }
  commands.move = move
  const label = quiz ? (next ? [t.nextLesson, next.title] : [null, t.finishCourse]) : [t.next, pos === n - 1 ? t.quiz : lesson.steps[pos + 1].short]
  const previous = pos > 0 ? () => move(-1) : null
  return (
    <>
      <div className="flex min-w-0 flex-col gap-3 min-h-0">
        <header className="px-1.5">
          <p className="text-[14px] text-soft">{module.title}<span aria-hidden="true" className="px-2">/</span>{t.lessonOf(module.lessons.indexOf(lesson.id) + 1, module.lessons.length)}</p>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h1 lang={course.language} className="text-[26px] leading-[1.15] font-bold desktop:text-[28px]">{lesson.title}</h1>
            <p className="flex gap-1.5"><span className="badge tone-ochre"><Clock size={14} aria-hidden="true" />{t.min(lesson.minutes)}</span><span className="badge tone-green"><ChartNoAxesColumnIncreasing size={14} aria-hidden="true" />{t.levels[lesson.level]}</span><span className="badge tone-purple"><ListOrdered size={14} aria-hidden="true" />{t.steps(n)}</span></p>
          </div>
          <p lang={course.language} className="mt-1 text-soft truncate" title={lesson.summary}>{lesson.summary}</p>
        </header>
        {quiz && <div className="panel scroll-area min-h-0 flex-1 p-7"><Quiz course={course} lesson={lesson} shown={shown} setShown={setShown} /></div>}
        {!quiz && <div className="panel min-h-0 flex-1 overflow-hidden bg-stage"><Stage lesson={lesson} step={step} commands={commands} /></div>}
        <Timeline lesson={lesson} pos={pos} go={goTo} />
      </div>
      <div className="flex min-w-0 flex-col gap-3 min-h-0">
        <section className="panel flex flex-col p-5 min-h-0 flex-1" aria-label={quiz ? t.quiz : t.step(pos + 1, n)}>
          {quiz ? <QuizGuide course={course} lesson={lesson} shown={shown} setShown={setShown} /> : <Guide course={course} p={p} n={step} total={n} />}
          <Navigation previous={previous} next={advance} label={label} isEnd={quiz && !next} className="mt-3" />
          <Shortcuts />
        </section>
        <Objectives course={course} lesson={lesson} step={pos} />
      </div>
      <p className="sr-only" role="status">{quiz ? t.quiz : `${t.step(pos + 1, n)}: ${p.title}`}</p>
    </>
  )
}

export function App() {
  const e = useAppState(), route = parseRoute(useHash()), t = STRINGS[e.language]
  const [menu, setMenu] = useState(false), [searchOpen, setSearchOpen] = useState(false)
  const commands = useRef({ move: () => {}, stage: null }).current
  // With no course in the address, or one that does not exist, go back to the last place visited.
  const course = courses.find((c) => c.id === route.course) ?? courses.find((c) => c.id === e.last?.course) ?? courses[0]
  const lessons = useCourse(course?.id), ready = lessons && lessons !== 'error'
  const order = course?.modules.flatMap((m) => m.lessons) ?? []
  const last = e.last?.course === course?.id ? e.last : null
  const isRequested = route.view === 'lesson' && route.course === course?.id && order.includes(route.lesson)
  const lessonId = isRequested ? route.lesson : order.includes(last?.lesson) ? last.lesson : order[0]
  const lesson = ready ? lessons[lessonId] : null
  const clamp = (n) => Math.min(Math.max(0, n), lesson.steps.length - 1)
  const step = !lesson ? 0 : isRequested ? (route.step === 'quiz' ? route.step : clamp(route.step)) : last?.lesson === lessonId ? clamp(last.step) : 0

  useEffect(() => onSaveError(() => toast.error(STRINGS[getState().language].saveFailed, { id: 'save' })), [])
  useEffect(() => {
    document.documentElement.dataset.theme = e.theme
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--ground').trim()
  }, [e.theme])
  useEffect(() => { document.documentElement.lang = LANGUAGES.find((i) => i.id === e.language).lang }, [e.language])
  useEffect(() => {
    if (!lesson || route.view !== 'lesson') return
    if (!isRequested) location.replace(lessonUrl(course.id, lessonId, step))
    else if (step !== 'quiz') visit(course.id, lessonId, step, step === lesson.steps.length - 1)
  }, [lesson, route.view, isRequested, step, lessonId, course])
  const viewName = { courses: t.courses, quizzes: t.quizzes, glossary: t.glossary, sources: t.sources }[route.view]
  useEffect(() => { document.title = [viewName ?? lesson?.title, 'Create Course'].filter(Boolean).join(' | ') }, [viewName, lesson])

  const keyHandler = useRef(null)
  keyHandler.current = (ev) => {
    if (ev.defaultPrevented || ev.altKey) return
    const target = ev.target, typing = target.matches?.('input:not([type=checkbox]),textarea,select')
    const overlayOpen = document.querySelector('[role=dialog][data-state=open],[role=menu][data-state=open]'), ctrl = ev.ctrlKey || ev.metaKey
    if ((ctrl && ev.key.toLowerCase() === 'k') || (ev.key === '/' && !typing && !overlayOpen)) {
      ev.preventDefault()
      if (ready && (searchOpen || !overlayOpen)) setSearchOpen(!searchOpen)
      return
    }
    if (ctrl || ev.shiftKey || overlayOpen || typing || route.view !== 'lesson') return
    if (ev.key === 'ArrowRight') commands.move(1)
    else if (ev.key === 'ArrowLeft') commands.move(-1)
    else if (ev.key.toLowerCase() === 'r') commands.stage?.replay()
    else if (ev.key === ' ' && commands.stage && !target.closest?.('button,a,summary,[role=checkbox]')) { ev.preventDefault(); commands.stage.pause() }
  }
  useEffect(() => { const f = (ev) => keyHandler.current(ev); addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])

  if (!course) return <p className="p-10 text-center">{t.noCourses}</p>
  const sidebarProps = { course, lessonId: route.view === 'lesson' ? lessonId : null }
  let content
  if (route.view === 'courses') content = <Courses />
  else if (lessons === 'error') content = <div role="alert" className="panel p-8"><p>{t.loadError}</p><Button className="mt-4 h-11" onClick={() => location.reload()}>{t.reload}</Button></div>
  else if (!ready) content = <p role="status" className="p-8 text-soft">{t.loading}</p>
  else if (route.view === 'quizzes') content = <Quizzes course={course} />
  else if (route.view === 'glossary') content = <Glossary course={course} lessons={lessons} />
  else if (route.view === 'sources') content = <Sources course={course} lessons={lessons} />
  else content = <Lesson key={course.id + lessonId} course={course} lessons={lessons} lesson={lesson} step={step} commands={commands} />
  return (
    <StringsContext.Provider value={t}>
      <div className="flex h-dvh min-h-[600px] min-w-[960px] flex-col overflow-hidden">
        <a href="#content" onClick={(ev) => { ev.preventDefault(); document.getElementById('content').focus() }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-active focus:px-4 focus:py-2 focus:text-active-ink">{t.skip}</a>
        <TopBar view={route.view} courseId={course.id} openMenu={() => setMenu(true)} openSearch={ready ? () => setSearchOpen(true) : undefined} />
        <div className="grid min-w-0 min-h-0 flex-1 gap-4 p-4 desktop:grid-cols-[250px_minmax(0,1fr)]">
          <aside className="hidden min-h-0 desktop:block"><Sidebar {...sidebarProps} /></aside>
          <main id="content" tabIndex={-1} className={`min-w-0 min-h-0 ${route.view === 'lesson' && lesson ? 'grid grid-cols-[minmax(0,1fr)_clamp(320px,calc(100vw-900px),600px)] gap-4' : ''}`}><CourseLanguageContext value={course?.language}>{content}</CourseLanguageContext></main>
        </div>
      </div>
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="left" showCloseButton={false} className="w-[340px] gap-3 p-3 sm:max-w-none">
          <SheetTitle className="sr-only">{t.menu}</SheetTitle><SheetDescription className="sr-only">{course.title}</SheetDescription>
          <Tabs view={route.view} courseId={course.id} onPick={() => setMenu(false)} className="grid grid-cols-2 gap-1 border-b border-line pb-3" />
          <div className="min-h-0 flex-1"><Sidebar {...sidebarProps} onPick={() => setMenu(false)} close={<SheetClose aria-label={t.closeMenu} className="grid size-11 shrink-0 place-items-center rounded-md border border-line bg-surface"><X size={18} aria-hidden="true" /></SheetClose>} /></div>
        </SheetContent>
      </Sheet>
      {ready && <SearchDialog isOpen={searchOpen} setIsOpen={setSearchOpen} course={course} lessons={lessons} />}
      <Toaster theme={e.theme === 'dark' ? 'dark' : 'light'} position="top-center" offset={{ top: 76 }} />
    </StringsContext.Provider>
  )
}
