import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Check, X, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { isFinished, isCorrect, shuffle, progressOf, saveAttempt, newAttempt, score, submitAnswer, currentAttempt, useAppState } from '@/lib/state'
import { useT } from '@/lib/strings'
import { Tile } from './Tile'
import { RichText } from './RichText'

const Mark = ({ correct }) => {
  const t = useT(), I = correct ? Check : X
  return <span role="img" aria-label={correct ? t.correct : t.wrong} className={`grid size-6 shrink-0 place-items-center rounded-full text-white ${correct ? 'bg-[#2c7a43]' : 'bg-[#b3372f]'}`}><I size={15} strokeWidth={3.2} aria-hidden="true" /></span>
}

function OrderItems({ q, order, setOrder }) {
  const t = useT()
  const swap = (i, d) => { const o = [...order]; [o[i], o[i + d]] = [o[i + d], o[i]]; setOrder(o) }
  const button = 'grid size-11 shrink-0 place-items-center rounded-md border border-line hover:bg-accent disabled:opacity-30'
  return (
    <ol className="space-y-2">{order.map((k, i) => (
      <li key={k} data-item={k} className="flex items-center gap-2 rounded-lg border border-soft bg-surface p-2 pl-4">
        <span className="mr-1 font-title font-bold tabular-nums">{i + 1}</span><span className="flex-1"><RichText>{q.items[k].text}</RichText></span>
        <button type="button" className={button} disabled={i === 0} aria-label={t.moveUp(q.items[k].text)} onClick={() => swap(i, -1)}><ArrowUp size={18} aria-hidden="true" /></button>
        <button type="button" className={button} disabled={i === order.length - 1} aria-label={t.moveDown(q.items[k].text)} onClick={() => swap(i, 1)}><ArrowDown size={18} aria-hidden="true" /></button>
      </li>
    ))}</ol>
  )
}

function Reviewed({ q, r }) {
  const t = useT()
  if (q.type === 'order') return (
    <div>
      <p className="mb-2 font-semibold">{t.correctOrder}</p>
      <ol className="space-y-2">{q.items.map((x, i) => {
        const ok = r[i] === i
        return <li key={i} data-result={ok ? 'correct' : 'wrong'} className={`tone-${ok ? 'green' : 'red'} flex gap-3 rounded-lg bg-[var(--tf)] p-3`}><Mark correct={ok} /><span><strong>{i + 1}. <RichText>{x.text}</RichText></strong><span className="block text-[14.5px]"><RichText>{x.why}</RichText></span></span></li>
      })}</ol>
    </div>
  )
  return (
    <ul className="space-y-2">{q.options.map((o, i) => {
      const mine = r.includes(i), tone = o.correct ? 'green' : mine ? 'red' : 'gray'
      return (
        <li key={i} data-result={o.correct ? 'correct' : mine ? 'wrong' : 'neutral'} className={`tone-${tone} flex gap-3 rounded-lg border p-3 ${tone === 'gray' ? 'border-line' : 'border-transparent bg-[var(--tf)]'}`}>
          {tone === 'gray' ? <span className="size-6 shrink-0" /> : <Mark correct={o.correct} />}
          <span className="min-w-0">
            <strong className="font-semibold"><RichText>{o.text}</RichText></strong>
            {(o.correct || mine) && <span className="tone-text ml-2 text-[13px] font-semibold">{[o.correct && t.correctAnswer, mine && t.yourAnswer].filter(Boolean).join(', ')}</span>}
            <span className="mt-0.5 block text-[14.5px] leading-[1.5]"><RichText>{o.why}</RichText></span>
          </span>
        </li>
      )
    })}</ul>
  )
}

function Question({ q, i, answer, onAnswer, onNext, isLast, position, total }) {
  const t = useT(), headingRef = useRef(null)
  const [choice, setChoice] = useState(() => (q.type === 'order' ? shuffle(q.items.length, i) : []))
  const answered = !!answer, ok = answered && isCorrect(q, answer)
  useEffect(() => { headingRef.current?.focus({ preventScroll: true }) }, [])
  const optionClass = 'flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-soft bg-surface px-4 py-2.5 hover:bg-accent has-data-[state=checked]:border-[var(--blue-3)] has-data-[state=checked]:bg-[var(--blue-f)]'
  return (
    <form className="mx-auto w-full max-w-[680px]" onSubmit={(e) => { e.preventDefault(); if (answered) onNext(); else onAnswer(choice) }}>
      <p className="text-[14px] text-soft">{t.question(position, total)}</p>
      <h2 ref={headingRef} tabIndex={-1} id="question" className="mt-1 text-[22px] leading-[1.25] font-bold"><RichText>{q.question}</RichText></h2>
      <div aria-live="polite" className="mt-1 mb-4 min-h-7">
        {answered
          ? <p data-testid="verdict" className={`tone-${ok ? 'green' : 'red'} tone-text flex items-center gap-2 text-[17px] font-bold`}><Mark correct={ok} />{ok ? t.correct : t.wrong}</p>
          : <p className="text-soft">{t[{ single: 'pickOne', multiple: 'pickSeveral', order: 'orderHint' }[q.type]]}</p>}
      </div>
      {answered && <Reviewed q={q} r={answer} />}
      {!answered && q.type === 'order' && <OrderItems q={q} order={choice} setOrder={setChoice} />}
      {!answered && q.type === 'single' && (
        <RadioGroup aria-labelledby="question" value={choice.length ? String(choice[0]) : ''} onValueChange={(v) => setChoice([Number(v)])} className="gap-2">
          {q.options.map((o, k) => <label key={k} className={optionClass}><RadioGroupItem value={String(k)} className="size-5" /><span><RichText>{o.text}</RichText></span></label>)}
        </RadioGroup>
      )}
      {!answered && q.type === 'multiple' && (
        <div role="group" aria-labelledby="question" className="grid gap-2">
          {q.options.map((o, k) => <label key={k} className={optionClass}><Checkbox checked={choice.includes(k)} onCheckedChange={(v) => setChoice(v ? [...choice, k] : choice.filter((x) => x !== k))} className="size-5" /><span><RichText>{o.text}</RichText></span></label>)}
        </div>
      )}
      <Button type="submit" disabled={!choice.length && !answered} className="mt-5 h-11 px-6 text-[15px] hover:bg-[var(--primary-strong)]">{!answered ? t.check : isLast ? t.seeResult : t.nextQuestion}</Button>
    </form>
  )
}

// shown: null follows the first unanswered question, an index shows that question, 'end' shows the result.
export function Quiz({ course, lesson, shown, setShown }) {
  const t = useT(), record = progressOf(useAppState(), course.id).quiz[lesson.id]
  const attempt = currentAttempt(course.id, lesson), qs = lesson.quiz, isComplete = isFinished(attempt)
  const current = shown ?? attempt.list.find((i) => !attempt.answers[i])
  const start = (list, practice) => { saveAttempt(course.id, lesson.id, newAttempt(qs.length, list, practice)); setShown(null) }
  if (current !== undefined && current !== 'end') {
    const pos = attempt.list.indexOf(current), next = attempt.list[pos + 1]
    return (
      <Question key={`${current}-${attempt.practice}`} q={qs[current]} i={current} answer={attempt.answers[current]} position={pos + 1} total={attempt.list.length} isLast={isComplete && next === undefined}
        onAnswer={(r) => { setShown(current); submitAnswer(course.id, lesson, current, r) }} onNext={() => setShown(isComplete ? next ?? 'end' : null)} />
    )
  }
  const wrong = attempt.list.filter((i) => !isCorrect(qs[i], attempt.answers[i]))
  return (
    <section className="mx-auto w-full max-w-[560px] text-center" aria-label={t.result}>
      <div className="mx-auto grid w-fit grid-cols-2 overflow-hidden rounded-md">{[0, 1, 2, 3].map((i) => <Tile key={i} id={course.id} className="size-16" />)}</div>
      <h2 className="mt-4 text-[34px] leading-tight font-bold" data-testid="score">{t.scoreText(score(qs, attempt), attempt.list.length)}</h2>
      <p className="mt-1 text-soft">{attempt.practice ? t.practice : record?.total && `${t.best(record.best, record.total)} (${t.attempts(record.attempts)})`}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {wrong.length > 0 && <Button className="h-11" onClick={() => start(wrong, true)}><RotateCcw aria-hidden="true" />{t.retryWrong}</Button>}
        <Button variant="outline" className="h-11 border-soft bg-surface" onClick={() => start()}>{t.retryAll}</Button>
      </div>
    </section>
  )
}

// Right panel during the quiz: the state of each question; answered ones open for review.
export function QuizGuide({ course, lesson, shown, setShown }) {
  const t = useT(), record = progressOf(useAppState(), course.id).quiz[lesson.id]
  const attempt = currentAttempt(course.id, lesson), done = attempt.list.filter((i) => attempt.answers[i]).length
  return (
    <>
      <header className="mb-2 flex items-center justify-between"><span className="text-[14px] text-soft tabular-nums">{done} / {attempt.list.length}</span><span className="badge tone-blue">{t.quiz}</span></header>
      <div className="scroll-area min-h-0 flex-1">
        <h2 className="mb-2 text-[21px] leading-[1.2] font-bold">{isFinished(attempt) ? t.reviewAnswers : t.quiz}</h2>
        <p className="leading-[1.6]">{t.quizHint}</p>
        {record?.total && <p className="mt-2 font-semibold">{t.best(record.best, record.total)}</p>}
        <ol className="mt-3 space-y-1">{attempt.list.map((i, k) => {
          const r = attempt.answers[i]
          return (
            <li key={i}>
              <button type="button" disabled={!r} aria-current={shown === i ? 'true' : undefined} onClick={() => setShown(i)} className="flex min-h-11 w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left leading-snug enabled:hover:bg-accent disabled:text-soft aria-[current=true]:bg-accent">
                {r ? <Mark correct={isCorrect(lesson.quiz[i], r)} /> : <span className="grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] border-soft text-[13px] font-semibold">{k + 1}</span>}
                <span className="line-clamp-2 text-[14.5px]"><RichText>{lesson.quiz[i].question}</RichText></span>
              </button>
            </li>
          )
        })}</ol>
      </div>
    </>
  )
}
