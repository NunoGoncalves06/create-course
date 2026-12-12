import { expect, test } from 'vitest'
import { usedIcons, validateCourse } from '../schema/course.js'
import { readCourses } from '../schema/read.js'
import { SHAPES, arrange, box, camera, sceneAt, fittingLabels, linkPath } from '../src/lib/scene.js'
import { isFinished, isCorrect, shuffle, merge, parseFile, sanitize, newAttempt, toFile, score } from '../src/lib/state.js'
import { parseRoute, lessonUrl } from '../src/lib/route.js'
import { DRAWN_SHAPES } from '../src/components/Shapes.jsx'
import { termsInStep } from '../src/lib/glossary.js'

const step = (type, extra) => ({ short: 'Step', type, title: 'A title', text: ['Text.'], sources: ['f'], ...extra })
const options = (correct) => [0, 1, 2].map((i) => ({ text: `Option ${i}`, correct: i === correct, why: 'Because.' }))
const good = () => ({
  course: { id: 'test', title: 'Test', description: 'A course.', level: 'beginner', icon: 'leaf', updated: '2026-01-01', modules: [{ id: 'm', title: 'M', color: 'blue', lessons: ['a'] }], sources: [{ id: 'f', title: 'F', author: 'Me', type: 'provided' }] },
  lessons: { a: {
    id: 'a', title: 'A', summary: 'R', minutes: 5, level: 'beginner', objectives: [1, 2, 3].map((step) => ({ text: 'O', step })), indicators: [{ id: 'i', label: 'I', icon: 'sun' }],
    scene: { elements: { x: { shape: 'block', at: [20, 60] }, y: { shape: 'house', at: [80, 60], label: 'house' } }, links: { l: { from: 'x', to: 'y' } } },
    steps: [step('context', { scene: { show: ['x'] }, indicators: { i: { value: '1' } } }), step('example', { scene: { show: ['y', 'l'] } }), step('idea', { scene: { update: { x: { tone: 'green' } } } }), step('idea', { scene: { hide: ['y'] } }), step('summary')],
    quiz: [{ type: 'single', question: '?', options: options(0) }, { type: 'multiple', question: '?', options: options(1) }, { type: 'order', question: '?', items: [0, 1, 2].map((i) => ({ text: `${i}`, why: 'P' })) }],
  } },
})

test('the courses in this folder are valid', () => { for (const c of readCourses()) expect(c.errors, c.folder).toEqual([]) })
test('a well-made course passes with no errors or warnings', () => { const r = validateCourse(good()); expect(r.errors).toEqual([]); expect(r.warnings).toEqual([]) })

test.each([
  ['unknown field', (d) => { d.lessons.a.titel = 'x' }, /titel/],
  ['missing field', (d) => { delete d.course.title }, /title/],
  ['made-up icon', (d) => { d.course.icon = 'does-not-exist-at-all' }, /does-not-exist-at-all/],
  ['icon with a path', (d) => { d.course.icon = '../../vite' }, /icon/],
  ['two correct answers', (d) => { d.lessons.a.quiz[0].options[1].correct = true }, /exactly one/],
  ['no correct answer', (d) => { d.lessons.a.quiz[1].options[1].correct = false }, /at least one/],
  ['option without an explanation', (d) => { delete d.lessons.a.quiz[0].options[2].why }, /options\[2\]\.why/],
  ['source that does not exist', (d) => { d.lessons.a.steps[0].sources = ['g'] }, /"g" does not exist/],
  ['verified source without a url', (d) => { d.course.sources[0].type = 'verified' }, /needs a url/],
  ['dangerous url', (d) => { d.course.sources[0].url = 'javascript:alert(1)' }, /sources\[0\]\.url/],
  ['link to nowhere', (d) => { d.lessons.a.scene.links.l.to = 'z' }, /"z" does not exist/],
  ['step with an element that does not exist', (d) => { d.lessons.a.steps[0].scene.show = ['z'] }, /"z" does not exist in the scene/],
  ['objective outside the lesson', (d) => { d.lessons.a.objectives[0].step = 9 }, /only has 5 steps/],
  ['no example', (d) => { d.lessons.a.steps[1].type = 'idea' }, /"example"/],
  ['no summary at the end', (d) => { d.lessons.a.steps[4].type = 'idea' }, /"summary"/],
  ['lesson without a file', (d) => { d.course.modules[0].lessons.push('b') }, /b\.json is missing/],
  ['file outside the modules', (d) => { d.lessons.b = { ...d.lessons.a, id: 'b' } }, /not in any module/],
  ['reserved id', (d) => { d.course.id = 'courses' }, /reserved/],
  ['card with two formats', (d) => { d.lessons.a.steps[0].card = { title: 'C', icon: 'sun', lines: [{ text: 'a' }], bars: [{ label: 'a', value: 1 }, { label: 'b', value: 2 }] } }, /only one of the three/],
])('rejects: %s', (_, breakIt, expected) => { const d = good(); breakIt(d); expect(validateCourse(d).errors.join('\n')).toMatch(expected) })

test('warns when two elements overlap', () => { const d = good(); d.lessons.a.scene.elements.y.at = [24, 60]; expect(validateCourse(d).warnings.join()).toMatch(/overlap/) })
test('warns when the label of a link covers an element', () => { const d = good(); d.lessons.a.scene.elements.y.at = [42, 60]; d.lessons.a.scene.links.l.label = 'quite a long label'; expect(validateCourse(d).warnings.join()).toMatch(/label of link "l" covers/) })
test('used icons', () => expect(usedIcons(good())).toEqual(['leaf', 'sun']))
test('every shape in the schema has a drawing', () => expect([...DRAWN_SHAPES].sort()).toEqual(Object.keys(SHAPES).sort()))

test('the scene accumulates, updates and hides', () => {
  const { lessons: { a } } = validateCourse(good()), ids = (n) => sceneAt(a, n).elements.map((e) => e.id)
  expect([ids(0), ids(1), ids(3)]).toEqual([['x'], ['x', 'y'], ['x']])
  expect(sceneAt(a, 2).elements[0]).toMatchObject({ tone: 'green', shape: 'block' })
  expect(sceneAt(a, 1).links).toHaveLength(1)
  expect(sceneAt(a, 3).links).toHaveLength(0) // without one of its ends, the link is not drawn
  expect(sceneAt(a, 4).indicators).toEqual({ i: { value: '1' } })
})
test('the camera keeps everything inside the area and the card covers nothing', () => {
  const els = [{ shape: 'block', at: [0, 20], label: 'one' }, { shape: 'building', at: [100, 100], label: 'other' }], area = { x: 10, y: 20, w: 500, h: 300 }
  const fits = (c, a) => els.map((e) => box(e, c.k)).forEach((b) => {
    expect(b.x1 * c.s + c.x).toBeGreaterThanOrEqual(a.x - 0.5); expect(b.x2 * c.s + c.x).toBeLessThanOrEqual(a.x + a.w + 0.5)
    expect(b.y1 * c.s + c.y).toBeGreaterThanOrEqual(a.y - 0.5); expect(b.y2 * c.s + c.y).toBeLessThanOrEqual(a.y + a.h + 0.5)
  })
  fits(camera(els, area), area)
  const { cam, corner } = arrange(els, area, { w: 180, h: 100 })
  fits(cam, area)
  for (const e of els) { const b = box(e, cam.k); expect(b.x1 * cam.s + cam.x < corner.x + 180 && b.x2 * cam.s + cam.x > corner.x && b.y1 * cam.s + cam.y < corner.y + 100 && b.y2 * cam.s + cam.y > corner.y).toBe(false) }
})
test('with no free corner, the card gets a strip and still covers nothing', () => {
  const els = [[0, 0], [100, 0], [0, 100], [100, 100]].map((at) => ({ shape: 'block', at, label: 'a' })), area = { x: 0, y: 0, w: 300, h: 600 }, card = { w: 200, h: 140 }
  const { cam, corner } = arrange(els, area, card)
  expect(cam.s).toBe(camera(els, area).s) // tall stage: the strip goes below and costs no scale
  for (const e of els) { const b = box(e, cam.k); expect(b.x1 * cam.s + cam.x < corner.x + card.w && b.x2 * cam.s + cam.x > corner.x && b.y1 * cam.s + cam.y < corner.y + card.h && b.y2 * cam.s + cam.y > corner.y).toBe(false) }
})
test('elements too close together draw no link', () => expect(linkPath({ shape: 'block', at: [50, 50] }, { shape: 'block', at: [52, 50] })).toBeNull())

test('marking of the three question types', () => {
  const [u, m, o] = good().lessons.a.quiz
  m.options[2].correct = true
  expect([isCorrect(u, [0]), isCorrect(u, [1]), isCorrect(m, [2, 1]), isCorrect(m, [1]), isCorrect(m, [0, 1, 2]), isCorrect(o, [0, 1, 2]), isCorrect(o, [1, 0, 2])]).toEqual([true, false, true, false, false, true, false])
  const t = { ...newAttempt(3), answers: { 0: [0], 1: [1], 2: [0, 1, 2] } }
  expect([score([u, m, o], t), isFinished(t), isFinished(newAttempt(3))]).toEqual([2, true, false])
})
test('the initial order is never already solved', () => { for (let n = 3; n <= 6; n++) for (let s = 0; s < 10; s++) { const b = shuffle(n, s); expect([...b].sort()).toEqual(Array.from({ length: n }, (_, i) => i)); expect(b.every((v, i) => v === i)).toBe(false) } })

const withProgress = (best, done = {}) => sanitize({ courses: { c: { done, quiz: { a: { best, total: 4, attempts: 1 } } } } })
test('exporting and importing returns the same progress', () => { const e = withProgress(3, { a: '2026-01-01T00:00:00.000Z' }); expect(parseFile(toFile(e)).courses).toEqual(e.courses) })
test('importing merges without losing the best score or finished lessons', () => {
  const r = merge(withProgress(4, { a: '2026-01-01' }), withProgress(2, { b: '2026-01-02' })).courses.c
  expect(r.quiz.a.best).toBe(4); expect(Object.keys(r.done).sort()).toEqual(['a', 'b'])
  expect(merge(withProgress(1), withProgress(3)).courses.c.quiz.a.best).toBe(3)
})
test('rejects strange files and cleans broken data', () => {
  expect(() => parseFile('{')).toThrow('json'); expect(() => parseFile('{"a":1}')).toThrow('format')
  const r = sanitize({ theme: 7, recent: 'x', last: { course: '<b>' }, courses: { c: { done: { a: 1 }, quiz: { a: { best: 9, total: 4 } } }, __proto__: null, 'A B': {} } })
  expect(r).toMatchObject({ theme: 'light', recent: [], last: null, courses: { c: { done: {}, quiz: {} } } }); expect(Object.keys(r.courses)).toEqual(['c'])
})
test('addresses', () => {
  expect(parseRoute(lessonUrl('c', 'a', 2))).toEqual({ view: 'lesson', course: 'c', lesson: 'a', step: 2 })
  expect(parseRoute(lessonUrl('c', 'a', 'quiz')).step).toBe('quiz')
  expect(parseRoute('#/c/a/junk').step).toBe(0); expect(parseRoute('#/c/sources').view).toBe('sources'); expect(parseRoute('#/%E0%A4%A').view).toBe('lesson')
})

test('on small stages the label of a link goes away when it would cover an element', () => {
  const el = (id, x) => ({ id, shape: 'block', at: [x, 50], label: id })
  const scene = { elements: [el('a', 20), el('b', 55)], links: [{ id: 'l', from: 'a', to: 'b', label: 'a longish label' }] }
  expect(fittingLabels(scene, 1)).toHaveLength(1)
  expect(fittingLabels(scene, 3)).toHaveLength(0)
})

test('on a short stage the card goes to the side and covers no element', () => {
  const els = [{ id: 'a', shape: 'block', at: [20, 50] }, { id: 'b', shape: 'block', at: [55, 50] }]
  const card = { w: 232, h: 162 }, area = { x: 28, y: 60, w: 534, h: 167 }
  const { cam, corner } = arrange(els, area, card)
  for (const e of els) { const b = box(e, cam.k); expect(b.x2 * cam.s + cam.x).toBeLessThanOrEqual(corner.x) }
})

test('lists under a step only the glossary terms that appear in it, in order', () => {
  const g = (term, ...aliases) => ({ term, definition: 'd', aliases })
  const glossary = [g('ATP', 'ATP'), g('Stroma', 'stroma'), g('DNA', 'DNA')]
  const p = { title: 'T', text: ['In the **Stroma**, atp.', { list: ['dna', 'DNAse'] }], card: { title: 'C', table: [{ label: 'x', value: 'ATP = 3' }] } }
  expect(termsInStep(glossary, p).map((x) => x.term)).toEqual(['Stroma', 'ATP'])
})
