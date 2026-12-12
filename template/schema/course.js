// Schema of the course data. The single source of truth: the build, `npm run validate` and the tests all use this file.
import { z } from 'zod'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { SHAPES, TONES, STAGE, box, sceneAt, textWidth, linkPath } from '../src/lib/scene.js'
import { termsInStep } from '../src/lib/glossary.js'

const iconExists = (n) => existsSync(new URL('../node_modules/lucide-react/dist/esm/icons/' + n + '.mjs', import.meta.url))
export const coursesFolder = fileURLToPath(new URL('../courses/', import.meta.url))

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'use only lowercase letters, numbers and hyphens')
const text = z.string().trim().min(1)
const tone = z.enum(TONES)
const level = z.enum(['beginner', 'intermediate', 'advanced'])
const icon = z.string().refine((n) => /^[a-z0-9-]+$/.test(n) && iconExists(n), { error: (i) => `the icon "${i.input}" does not exist in lucide.dev/icons` })
const obj = z.strictObject // a misspelled field is an error, it is not ignored

export const Course = obj({
  id, title: text.max(60), description: text.max(240), language: z.string().default('en'), level, icon, updated: z.iso.date(),
  modules: z.array(obj({ id, title: text.max(40), color: tone, lessons: z.array(id).min(1) })).min(1),
  sources: z.array(obj({
    id, title: text, author: text, type: z.enum(['provided', 'verified']),
    url: z.url({ protocol: /^https?$/ }).optional(), accessed: z.iso.date().optional(),
  }).refine((f) => f.type === 'provided' || f.url, 'a source of type "verified" needs a url')).min(1),
  searches: z.array(text).max(8).default([]),
  // Each step lists, below its text, the terms of this glossary that appear in it. The Glossary view lists them all.
  glossary: z.array(obj({ term: text.max(40), definition: text.max(240), aliases: z.array(text.max(40)).min(1) })).default([]),
})

const Tag = obj({ text: text.max(28), icon: icon.optional(), tone: tone.default('gray') })
const SceneElement = obj({
  shape: z.enum(Object.keys(SHAPES)), at: z.tuple([z.number().min(0).max(100), z.number().min(0).max(100)]),
  label: text.max(26).optional(), text: text.max(8).optional(), icon: icon.optional(), tone: tone.default('blue'),
  scale: z.number().min(0.6).max(1.8).optional(), tag: Tag.nullable().optional(),
})
const SceneLink = obj({
  from: id, to: id, tone: tone.default('gray'), dashed: z.boolean().optional(), both: z.boolean().optional(), label: text.max(22).nullable().optional(),
  flow: obj({ icon: icon.optional(), text: text.max(4).optional(), tone: tone.default('ochre'), reverse: z.boolean().optional() }).nullable().optional(),
})
// In updates the fields are optional and have no defaults, so they do not erase what was already there.
const update = z.record(id, obj({
  at: SceneElement.shape.at.optional(), shape: SceneElement.shape.shape.optional(), label: text.max(26).nullable().optional(), text: text.max(8).optional(), icon: icon.optional(),
  tone: tone.optional(), scale: SceneElement.shape.scale, tag: SceneElement.shape.tag,
  dashed: z.boolean().optional(), both: z.boolean().optional(), flow: SceneLink.shape.flow,
}))

const Card = obj({
  title: text.max(40), icon,
  lines: z.array(obj({ text: text.max(46), tone: tone.optional() })).min(1).max(6).optional(),
  table: z.array(obj({ label: text.max(34), value: text.max(18), icon: icon.optional(), tone })).min(1).max(6).optional(),
  bars: z.array(obj({ label: text.max(20), value: z.number().min(0), text: text.max(12).optional(), tone: tone.optional() })).min(2).max(7).optional(),
}).refine((c) => [c.lines, c.table, c.bars].filter(Boolean).length === 1, 'a card has lines, table or bars (only one of the three)')

export const STEP_TYPES = ['context', 'idea', 'problem', 'technique', 'example', 'result', 'summary']
const Step = obj({
  short: text.max(16), type: z.enum(STEP_TYPES), title: text.max(60),
  text: z.array(z.union([text.max(520), obj({ list: z.array(text.max(200)).min(2).max(6) })])).min(1).max(4),
  note: obj({ type: z.enum(['warning', 'tip', 'idea', 'next']), text: text.max(420) }).optional(),
  uncertain: text.max(420).optional(), sources: z.array(id).default([]),
  changes: z.array(obj({ op: z.enum(['+', '~', '-']), text: text.max(60) })).max(5).optional(),
  scene: obj({ show: z.array(id).optional(), hide: z.array(id).optional(), update: update.optional(), focus: z.array(id).optional() }).optional(),
  indicators: z.record(id, obj({ value: text.max(18), tone: tone.optional() })).optional(),
  card: Card.optional(),
})

const options = z.array(obj({ text: text.max(220), correct: z.boolean().default(false), why: text.max(420) })).min(2).max(6)
const question = { question: text.max(320), sources: z.array(id).default([]) }
const Question = z.discriminatedUnion('type', [
  obj({ type: z.literal('single'), ...question, options: options.refine((o) => o.filter((x) => x.correct).length === 1, 'there must be exactly one correct option') }),
  obj({ type: z.literal('multiple'), ...question, options: options.refine((o) => o.filter((x) => x.correct).length >= 1, 'there must be at least one correct option') }),
  obj({ type: z.literal('order'), ...question, items: z.array(obj({ text: text.max(160), why: text.max(320) })).min(3).max(6) }),
])

export const Lesson = obj({
  id: id.refine((v) => !['quizzes', 'glossary', 'sources'].includes(v), 'this id is reserved'), title: text.max(48), summary: text.max(170), minutes: z.int().min(1).max(60), level,
  objectives: z.array(obj({ text: text.max(70), step: z.int().min(1) })).min(3).max(5),
  indicators: z.array(obj({ id, label: text.max(22), icon })).max(3).default([]),
  legend: z.array(obj({ text: text.max(24), icon: icon.optional(), tone })).max(5).default([]),
  scene: obj({ elements: z.record(id, SceneElement), links: z.record(id, SceneLink).default({}) }),
  steps: z.array(Step).min(5).max(14),
  quiz: z.array(Question).min(3).max(10),
})

const path = (p) => p.map((s, i) => (typeof s === 'number' ? `[${s}]` : (i ? '.' : '') + s)).join('')

// Takes { course, lessons: { id: data } } and returns { course, lessons, errors, warnings }, with messages in plain English.
export function validateCourse({ course: raw, lessons: rawLessons }) {
  const errors = [], warnings = []
  const read = (schema, data, where) => {
    const r = schema.safeParse(data)
    if (!r.success) for (const i of r.error.issues) errors.push(`${where} › ${path(i.path) || 'root'}: ${i.message}`)
    return r.data
  }
  const course = read(Course, raw, 'course.json')
  const lessons = {}
  for (const [name, data] of Object.entries(rawLessons)) {
    const a = read(Lesson, data, `${name}.json`)
    if (a) { lessons[name] = a; if (a.id !== name) errors.push(`${name}.json › id: is "${a.id}" but the file is called "${name}.json"`) }
  }
  if (!course) return { errors, warnings }
  if (course.id === 'courses') errors.push('course.json › id: "courses" is reserved')

  const repeated = (l) => l.filter((v, i) => l.indexOf(v) !== i)
  const order = course.modules.flatMap((m) => m.lessons)
  for (const r of repeated(course.modules.map((m) => m.id))) errors.push(`course.json › modules: repeated id "${r}"`)
  for (const r of repeated(course.sources.map((f) => f.id))) errors.push(`course.json › sources: repeated id "${r}"`)
  for (const r of repeated(order)) errors.push(`course.json › modules: the lesson "${r}" appears twice`)
  for (const a of order) if (!(a in rawLessons)) errors.push(`course.json › modules: the file ${a}.json is missing`)
  for (const a of Object.keys(rawLessons)) if (!order.includes(a)) errors.push(`${a}.json: is not in any module of course.json`)

  const sources = new Set(course.sources.map((f) => f.id)), used = new Set()
  for (const [name, a] of Object.entries(lessons)) {
    const error = (where, m) => errors.push(`${name}.json › ${where}: ${m}`), warn = (where, m) => warnings.push(`${name}.json › ${where}: ${m}`)
    const els = a.scene.elements, links = a.scene.links
    const cite = (where, l) => l.forEach((f) => (sources.has(f) ? used.add(f) : error(where, `the source "${f}" does not exist in course.json`)))
    for (const k of Object.keys(links)) {
      if (k in els) error(`scene.links.${k}`, 'the id is already used by an element')
      for (const p of ['from', 'to']) if (!(links[k][p] in els)) error(`scene.links.${k}.${p}`, `the element "${links[k][p]}" does not exist`)
    }
    a.objectives.forEach((o, i) => { if (o.step > a.steps.length) error(`objectives[${i}].step`, `the lesson only has ${a.steps.length} steps`) })
    if (a.steps.at(-1).type !== 'summary') error('steps', 'the last step must be of type "summary"')
    if (!a.steps.some((p) => p.type === 'example')) error('steps', 'at least one step of type "example" is needed')
    const declared = new Set(a.indicators.map((i) => i.id))
    const seen = new Set()
    let refsOk = true
    a.steps.forEach((p, i) => {
      const where = `steps[${i}]`
      cite(`${where}.sources`, p.sources)
      if (!p.sources.length && p.type !== 'summary') warn(where, `"${p.title}" does not cite any source`)
      for (const k of Object.keys(p.indicators ?? {})) if (!declared.has(k)) error(`${where}.indicators`, `"${k}" is not declared in indicators`)
      const c = p.scene ?? {}
      for (const k of [...(c.show ?? []), ...(c.hide ?? []), ...(c.focus ?? []), ...Object.keys(c.update ?? {})])
        if (!(k in els) && !(k in links)) { refsOk = false; error(`${where}.scene`, `"${k}" does not exist in the scene`) }
      c.show?.forEach((k) => seen.add(k))
    })
    for (const k of [...Object.keys(els), ...Object.keys(links)]) if (!seen.has(k)) warn(`scene`, `"${k}" is never shown`)
    if (refsOk) a.steps.forEach((_, n) => overlaps(sceneAt(a, n)).forEach((m) => warn(`steps[${n}]`, m)))
    a.quiz.forEach((q, i) => cite(`quiz[${i}].sources`, q.sources))
    const correctPositions = a.quiz.filter((q) => q.type === 'single').map((q) => q.options.findIndex((o) => o.correct))
    if (correctPositions.length > 2 && new Set(correctPositions).size === 1) warn('quiz', 'the correct answer is always in the same position')
  }
  for (const r of repeated(course.glossary.map((g) => g.term))) errors.push(`course.json › glossary: repeated term "${r}"`)
  const steps = Object.values(lessons).flatMap((a) => a.steps)
  if (steps.length) {
    const seen = new Set(steps.flatMap((p) => termsInStep(course.glossary, p)))
    for (const g of course.glossary) if (!seen.has(g)) warnings.push(`course.json › glossary: "${g.term}" never appears in a step`)
  }
  for (const f of sources) if (!used.has(f)) warnings.push(`course.json › sources: "${f}" is never cited`)
  return { course, lessons, errors, warnings: [...new Set(warnings)] }
}

function overlaps({ elements, links }) {
  const c = elements.map((e) => ({ id: e.id, ...box(e) })), m = []
  for (const b of c) if (b.x1 < -60 || b.x2 > STAGE[0] + 60) m.push(`"${b.id}" goes off the stage horizontally`)
  for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
    const a = c[i], b = c[j]
    const lx = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1), ly = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1)
    if (lx > 6 && ly > 6) m.push(`"${a.id}" and "${b.id}" overlap in the diagram: move them apart`)
  }
  const els = Object.fromEntries(elements.map((e) => [e.id, e]))
  for (const l of links) {
    const r = linkPath(els[l.from], els[l.to])
    if (!r) { m.push(`the link "${l.id}" does not fit between "${l.from}" and "${l.to}": move them apart`); continue }
    if (!l.label) continue
    const x = (r.x1 + r.x2) / 2, y = (r.y1 + r.y2) / 2, half = textWidth(l.label) / 2
    for (const b of c) if (Math.min(x + half, b.x2) - Math.max(x - half, b.x1) > 10 && Math.min(y + 13, b.y2) - Math.max(y - 13, b.y1) > 10) m.push(`the label of link "${l.id}" covers "${b.id}": shorten it or move the elements apart`)
  }
  return m
}

// Icons used in the data, so the build only includes those.
export function usedIcons(...data) {
  const s = new Set()
  const visit = (v) => { if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === 'icon' && typeof x === 'string') s.add(x); else visit(x) } }
  data.forEach(visit)
  return [...s].sort()
}
