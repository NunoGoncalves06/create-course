// Progress and preferences, stored only in this browser (localStorage). No accounts, no server.
import { useSyncExternalStore } from 'react'

const KEY = 'sebenta:v2' // the old name stays, so saved progress is not lost
// With no saved choice, the interface follows the browser language: Portuguese or, for all others, English.
const browserLanguage = () => (/^pt\b/i.test(globalThis.navigator?.language ?? '') ? 'pt' : 'en')
const empty = () => ({ theme: 'light', language: browserLanguage(), progressOpen: false, last: null, recent: [], courses: {} })

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const int = (v, max = 1000) => (Number.isInteger(v) && v >= 0 && v <= max ? v : null)
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/
const pickEntries = (o, f) => Object.fromEntries((isObj(o) ? Object.entries(o) : []).filter(([k]) => ID.test(k)).map(([k, v]) => [k, f(v)]).filter(([, v]) => v !== null))
const place = (v) => (isObj(v) && ID.test(v.course) && ID.test(v.lesson) && int(v.step) !== null ? { course: v.course, lesson: v.lesson, step: v.step } : null)
const intList = (v) => (Array.isArray(v) && v.length <= 20 && v.every((n) => int(n) !== null) ? v : null)

function parseAttempt(t) {
  if (!isObj(t) || !int(t.total)) return null
  const list = intList(t.list)
  if (!list) return null
  const answers = {}
  for (const [k, v] of Object.entries(isObj(t.answers) ? t.answers : {})) { const l = intList(v); if (/^\d{1,2}$/.test(k) && l) answers[k] = l }
  return { total: t.total, list, practice: t.practice === true, answers }
}
const courseProgress = (c) => (isObj(c) ? {
  done: pickEntries(c.done, (d) => (typeof d === 'string' && !Number.isNaN(Date.parse(d)) ? d : null)),
  quiz: pickEntries(c.quiz, (q) => {
    if (!isObj(q)) return null
    const total = int(q.total), best = int(q.best)
    const record = total && best !== null && best <= total ? { best, total, attempts: int(q.attempts, 1e6) || 1 } : {}
    const current = parseAttempt(q.current)
    return record.total || current ? { ...record, ...(current && { current }) } : null
  }),
} : null)

// Accepts anything and returns only what it recognises: used for localStorage and for imported files.
export const sanitize = (d) => ({
  theme: d?.theme === 'dark' ? 'dark' : 'light', language: ['pt', 'en'].includes(d?.language) ? d.language : browserLanguage(), progressOpen: d?.progressOpen === true,
  last: place(d?.last), recent: (Array.isArray(d?.recent) ? d.recent : []).map(place).filter(Boolean).slice(0, 5), courses: pickEntries(d?.courses, courseProgress),
})

export function parseFile(json) {
  let d
  try { d = JSON.parse(json) } catch { throw new Error('json') }
  if (d?.format !== 'sebenta-progress' || d.version !== 1 || !isObj(d.courses)) throw new Error('format')
  return sanitize(d)
}
export const toFile = (e) => JSON.stringify({ format: 'sebenta-progress', version: 1, exported: new Date().toISOString(), courses: e.courses, last: e.last, recent: e.recent }, null, 2)

// Merges without losing anything: finished lessons from both sides and the best score of each quiz.
export function merge(a, b) {
  const courses = { ...a.courses }
  for (const [id, incoming] of Object.entries(b.courses)) {
    const old = courses[id] ?? { done: {}, quiz: {} }, quiz = { ...old.quiz }
    for (const [lesson, q] of Object.entries(incoming.quiz)) {
      const v = quiz[lesson]
      const winner = !v?.total || (q.total && q.best / q.total > v.best / v.total) ? q : v
      quiz[lesson] = { ...winner, ...(v?.total && q.total && { attempts: Math.max(v.attempts, q.attempts) }), ...((v?.current ?? q.current) && { current: v?.current ?? q.current }) }
    }
    courses[id] = { done: { ...incoming.done, ...old.done }, quiz }
  }
  return { ...a, courses, last: a.last ?? b.last, recent: a.recent.length ? a.recent : b.recent }
}

function open() {
  let raw = null
  try { raw = localStorage.getItem(KEY); return sanitize(JSON.parse(raw)) } catch {
    try { if (raw) localStorage.setItem(KEY + ':unreadable', raw) } catch { /* without storage there is nothing to rescue */ }
    return empty()
  }
}

let state = open(), onFail = () => {}
const listeners = new Set()
const notify = () => listeners.forEach((f) => f())
globalThis.addEventListener?.('storage', (e) => { if (e.key === KEY || e.key === null) { state = open(); notify() } })

export const getState = () => state
export const onSaveError = (f) => { onFail = f }
export function update(f) {
  state = { ...state, ...f(state) }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { onFail() }
  notify()
}
export const useAppState = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, getState)

const NO_PROGRESS = { done: {}, quiz: {} }
export const progressOf = (e, id) => e.courses[id] ?? NO_PROGRESS
const updateCourse = (id, f) => update((e) => ({ courses: { ...e.courses, [id]: { ...progressOf(e, id), ...f(progressOf(e, id)) } } }))

export function visit(course, lesson, step, isLastStep) {
  const l = { course, lesson, step }
  update((e) => ({ last: l, recent: [l, ...e.recent.filter((r) => r.course !== course || r.lesson !== lesson)].slice(0, 5) }))
  if (isLastStep && !progressOf(state, course).done[lesson]) updateCourse(course, (c) => ({ done: { ...c.done, [lesson]: new Date().toISOString() } }))
}
export const resetCourse = (id) => update((e) => {
  const { [id]: _, ...courses } = e.courses
  return { courses, recent: e.recent.filter((r) => r.course !== id) }
})

// --- quizzes ---
// An answer is a list of indexes: the chosen options or, for "order", the order given to the items.
export function isCorrect(p, r) {
  if (p.type === 'order') return r.length === p.items.length && r.every((v, i) => v === i)
  const correctOnes = p.options.flatMap((o, i) => (o.correct ? [i] : []))
  return correctOnes.length === r.length && correctOnes.every((i) => r.includes(i))
}
export const newAttempt = (total, list, practice = false) => ({ total, list: list ?? Array.from({ length: total }, (_, i) => i), practice, answers: {} })
export const score = (questions, t) => t.list.filter((i) => t.answers[i] && isCorrect(questions[i], t.answers[i])).length
export const isFinished = (t) => t.list.every((i) => t.answers[i])
// A saved attempt is only valid if the quiz still has the same number of questions.
export const currentAttempt = (c, lesson) => { const t = progressOf(state, c).quiz[lesson.id]?.current, n = lesson.quiz.length; return t?.total === n && t.list.every((i) => i < n) ? t : newAttempt(n) }

export const saveAttempt = (course, lesson, current) => updateCourse(course, (c) => ({ quiz: { ...c.quiz, [lesson]: { ...c.quiz[lesson], current } } }))
export function submitAnswer(course, lesson, i, answer) {
  const t = currentAttempt(course, lesson)
  if (t.answers[i]) return
  const current = { ...t, answers: { ...t.answers, [i]: answer } }
  updateCourse(course, (c) => {
    const q = { ...c.quiz[lesson.id], current }
    // Only a complete attempt counts towards the score; retrying the wrong ones is practice.
    if (isFinished(current) && !current.practice) {
      const p = score(lesson.quiz, current), improves = q.total !== current.total || p > q.best
      Object.assign(q, { total: current.total, best: improves ? p : q.best, attempts: (q.attempts ?? 0) + 1 })
    }
    return { quiz: { ...c.quiz, [lesson.id]: q } }
  })
}
// Initial order for "order" questions: a stable rotation, so it never appears already solved and does not change on reload.
export const shuffle = (n, seed) => Array.from({ length: n }, (_, i) => (i + 1 + (seed % (n - 1))) % n).reverse()
