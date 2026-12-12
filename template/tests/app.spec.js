// Tests the app with whatever courses are in courses/.
import { readFileSync } from 'node:fs'
import { expect, test as base } from '@playwright/test'
import { readCourses } from '../schema/read.js'
import { termsInStep } from '../src/lib/glossary.js'

const courses = readCourses().map(({ course, lessons }) => ({ ...course, lessons, order: course.modules.flatMap((m) => m.lessons) }))
if (!courses.length) throw new Error('There are no courses in courses/ to test.')
const C = courses[0], A = C.lessons[C.order[0]], N = A.steps.length
const lessonUrl = (c, a, p = 1) => `/#/${c.id}/${a.id}/${p}`
const plain = (s) => s.replace(/[*`]/g, '')

// Every test fails if an error or warning shows up in the console.
const test = base.extend({
  page: async ({ page }, use) => {
    const errors = []
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(m.text()))
    page.on('pageerror', (e) => errors.push(e.message))
    await use(page)
    expect(errors).toEqual([])
  },
})

const guide = (p) => p.locator('main section.panel').first()
const title = (p) => guide(p).getByRole('heading', { level: 2 }).first()
const next = (p) => p.getByRole('button', { name: /^(Next|Finish course)/ })
const previous = (p) => p.getByRole('button', { name: 'Back' })
const onStep = (p, a, i) => expect(title(p)).toHaveText(plain(a.steps[i].title))
const stored = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('sebenta:v2')))

async function submitAnswer(page, q, correct) {
  const form = page.locator('form')
  await expect(form.getByRole('heading')).toHaveText(plain(q.question))
  if (q.type === 'order') {
    // The initial order is never already solved: leaving it alone is a wrong answer.
    if (correct) for (let target = 0; target < q.items.length; target++) {
      const order = () => form.locator('[data-item]').evaluateAll((l) => l.map((x) => Number(x.dataset.item)))
      for (let i = (await order()).indexOf(target); i > target; i--) await form.locator(`[data-item="${target}"] button`).first().click()
    }
  } else {
    const correctOnes = q.options.flatMap((o, i) => (o.correct ? [i] : [])), wrong = q.options.flatMap((o, i) => (o.correct ? [] : [i]))
    for (const i of correct ? correctOnes : wrong.length ? wrong.slice(0, 1) : correctOnes.slice(0, 1)) await form.getByRole(q.type === 'single' ? 'radio' : 'checkbox').nth(i).click()
  }
  await form.getByRole('button', { name: 'Check' }).click()
  await expect(page.getByTestId('verdict')).toContainText(correct ? 'Correct' : 'Not yet')
}
const nextQuestion = (p) => p.getByRole('button', { name: /Next question|See result/ }).click()
async function takeQuiz(page, lesson, wrong = []) {
  for (const [i, q] of lesson.quiz.entries()) { await submitAnswer(page, q, !wrong.includes(i)); await nextQuestion(page) }
}

test.describe('desktop', () => {
  for (const c of courses) test(`walks through every lesson and step: ${c.id}`, async ({ page }) => {
    test.setTimeout(30_000 + c.order.length * 15_000)
    await page.goto(lessonUrl(c, c.lessons[c.order[0]]))
    for (const [k, id] of c.order.entries()) {
      const a = c.lessons[id]
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(a.title)
      await expect(previous(page)).toBeDisabled()
      for (const [i, p] of a.steps.entries()) {
        await onStep(page, a, i)
        await expect(guide(page).locator('[data-type]')).toHaveAttribute('data-type', p.type)
        await expect(page.getByTestId('card')).toHaveCount(p.card ? 1 : 0)
        await next(page).click()
      }
      await expect(page).toHaveURL(new RegExp(`${id}/quiz$`))
      if (k === c.order.length - 1) await expect(next(page)).toHaveText('Finish course')
      await next(page).click()
    }
    await expect(page).toHaveURL(/#\/courses$/)
    await expect(page.locator(`[data-course="${c.id}"]`)).toContainText(`${c.order.length}/${c.order.length}`)
  })

  test('navigates with the buttons, the timeline and the arrow keys, without leaving the lesson', async ({ page }) => {
    await page.goto(lessonUrl(C, A)); await onStep(page, A, 0)
    await page.keyboard.press('ArrowLeft'); await onStep(page, A, 0)
    await page.keyboard.press('ArrowRight'); await onStep(page, A, 1)
    await previous(page).click(); await onStep(page, A, 0)
    const timeline = page.getByRole('navigation', { name: 'In this lesson' })
    await timeline.getByRole('button').nth(3).click(); await onStep(page, A, 3)
    await expect(timeline.locator('[aria-current=step]')).toHaveAttribute('aria-label', `4. ${A.steps[3].short}`)
    await page.goBack(); await onStep(page, A, 0)
    await timeline.getByRole('button').last().click(); await expect(page.locator('form')).toBeVisible()
    await page.keyboard.press('ArrowRight'); await expect(page).toHaveURL(/quiz$/)
    await page.keyboard.press('ArrowLeft'); await onStep(page, A, N - 1)
  })

  test('objectives are ticked when their step is reached', async ({ page }) => {
    const doneCount = (n) => A.objectives.filter((o) => o.step <= n).length, marks = page.locator('li[data-done=true]')
    await page.goto(lessonUrl(C, A)); await expect(marks).toHaveCount(doneCount(1))
    await page.goto(lessonUrl(C, A, N)); await expect(marks).toHaveCount(doneCount(N))
  })

  test('sidebar: collapses, expands, shows the current lesson and the finished ones', async ({ page }) => {
    await page.goto(lessonUrl(C, A))
    const side = page.getByRole('navigation', { name: C.title }), modules = side.getByRole('button')
    await expect(modules).toHaveCount(C.modules.length)
    await expect(modules.first()).toHaveAttribute('aria-expanded', 'true')
    await expect(side.locator('[aria-current=page]')).toContainText(A.title)
    if (C.modules.length > 1) { // only one module open at a time
      await modules.nth(1).click(); await expect(modules.nth(1)).toHaveAttribute('aria-expanded', 'true'); await expect(modules.first()).toHaveAttribute('aria-expanded', 'false')
      const other = C.lessons[C.modules[1].lessons[0]]
      await side.getByRole('link', { name: other.title }).click(); await expect(page.getByRole('heading', { level: 1 })).toHaveText(other.title)
      await modules.first().click()
    }
    await modules.first().click(); await expect(modules.first()).toHaveAttribute('aria-expanded', 'false')
    await page.goto(lessonUrl(C, A, N)); await modules.first().click({ trial: true })
    await expect(side.getByRole('link', { name: A.title }).getByRole('img', { name: 'done' })).toBeVisible()
    await expect(modules.first()).toContainText(`1/${C.modules[0].lessons.length}`)
  })

  test('progress panel opens, counts and remembers it was left open', async ({ page }) => {
    await page.goto(lessonUrl(C, A, N))
    const b = page.getByRole('button', { name: /^Progress/ })
    await expect(b).toContainText(`1 / ${C.order.length}`)
    await b.click(); await expect(page.getByRole('progressbar', { name: 'Progress' })).toBeVisible()
    await page.reload(); await expect(page.getByRole('progressbar', { name: 'Progress' })).toBeVisible()
  })

  test('the top tabs and the logo open each view', async ({ page }) => {
    await page.goto(lessonUrl(C, A, 2)); await onStep(page, A, 1)
    const tabs = page.getByRole('navigation', { name: 'Sections' })
    for (const name of ['Quizzes', 'Glossary', 'Courses', 'Sources']) {
      await tabs.getByRole('link', { name }).click()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
      await expect(tabs.locator('[aria-current=page]')).toHaveText(name)
    }
    for (const f of C.sources) if (f.url) await expect(page.getByRole('link', { name: f.title })).toHaveAttribute('href', f.url)
    await tabs.getByRole('link', { name: 'Learn' }).click(); await onStep(page, A, 1)
    await tabs.getByRole('link', { name: 'Courses' }).click()
    await page.getByRole('link', { name: 'Create Course, back to the last lesson' }).click(); await onStep(page, A, 1)
  })

  test('glossary terms show under the step and in the glossary view', async ({ page }) => {
    for (const c of courses.filter((c) => c.glossary.length)) {
      const found = c.order.flatMap((id) => c.lessons[id].steps.map((p, i) => ({ a: c.lessons[id], i, terms: termsInStep(c.glossary, p) }))).find((x) => x.terms.length)
      await page.goto(lessonUrl(c, found.a, found.i + 1))
      await expect(page.locator('[data-terms] dt')).toHaveText(found.terms.map((g) => `${g.term}:`))
      await page.goto(`/#/${c.id}/glossary`)
      await expect(page.getByRole('heading', { level: 2 })).toHaveCount(c.glossary.length)
    }
  })

  test('theme and language change and are remembered', async ({ page }) => {
    await page.goto(lessonUrl(C, A))
    const theme = () => page.evaluate(() => document.documentElement.dataset.theme)
    await page.getByRole('button', { name: 'Switch to dark theme' }).click(); expect(await theme()).toBe('dark')
    await page.reload(); await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible(); expect(await theme()).toBe('dark')
    await page.getByRole('button', { name: /Interface language/ }).click(); await page.getByRole('menuitemradio', { name: 'Português' }).click()
    await expect(page.getByRole('button', { name: 'Anterior' })).toBeVisible()
    await page.reload(); await expect(page.getByRole('button', { name: 'Anterior' })).toBeVisible(); await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT')
  })

  for (const [locale, button, level] of [['pt-BR', 'Anterior', { beginner: 'Iniciante', intermediate: 'Intermédio', advanced: 'Avançado' }[A.level]], ['en-US', 'Back', { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' }[A.level]], ['fr-FR', 'Back']])
    test(`with no saved choice, the interface follows the browser language: ${locale}`, async ({ browser, baseURL }) => {
      const p = await browser.newPage({ locale, baseURL }); await p.goto(lessonUrl(C, A))
      await expect(p.getByRole('button', { name: button })).toBeVisible(); if (level) await expect(p.locator('header').getByText(level, { exact: true })).toBeVisible(); await expect(p.locator('h1')).toHaveAttribute('lang', C.language); await expect(p.locator('main [role=region] p span[lang]').first()).toHaveAttribute('lang', C.language); await p.close()
    })

  test('search: button, shortcuts, results, recent and no matches', async ({ page }) => {
    await page.goto(lessonUrl(C, A, 3)); await onStep(page, A, 2)
    const field = page.getByRole('combobox')
    await page.getByRole('button', { name: 'Search the course' }).click(); await expect(field).toBeFocused()
    await expect(page.getByRole('option').first()).toContainText('Continue at step 3')
    await page.keyboard.press('Escape'); await expect(field).toBeHidden()
    await page.keyboard.press('/'); await expect(field).toBeFocused(); await page.keyboard.press('Escape')
    await page.keyboard.press('Control+k'); await expect(field).toBeFocused()
    // without accents and in capitals it must still match
    const target = A.steps[1]
    await field.fill(plain(target.title).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase())
    const r = page.getByRole('option').filter({ hasText: plain(target.title) }).first()
    await expect(r.locator('mark').first()).toBeVisible()
    await page.keyboard.press('Enter'); await expect(field).toBeHidden(); await onStep(page, A, 1)
    await page.keyboard.press('Control+k'); await field.fill('zzqxw'); await expect(page.getByText('Nothing matches “zzqxw”')).toBeVisible()
    if (C.searches.length) { await page.getByRole('button', { name: C.searches[0], exact: true }).click(); await expect(page.getByRole('option').first()).toBeVisible() }
  })

  test('every suggested search has results', async ({ page }) => {
    for (const c of courses) {
      await page.goto(lessonUrl(c, c.lessons[c.order[0]])); await page.getByRole('button', { name: 'Search the course' }).click()
      for (const s of c.searches) { await page.getByRole('combobox').fill(s); await expect(page.getByRole('option').first(), s).toBeVisible() }
      await page.keyboard.press('Escape')
    }
  })

  test('stage: replay, pause, zoom, drag and fit', async ({ page }) => {
    const i = A.steps.findIndex((_, n) => n > 0)
    await page.goto(lessonUrl(C, A, i + 1))
    const stage = page.getByTestId('stage'), svg = stage.locator('svg[role=img]'), isPaused = () => svg.evaluate((s) => s.animationsPaused()), time = () => svg.evaluate((s) => s.getCurrentTime())
    await expect(svg.locator('[data-element]').first()).toBeVisible()
    await expect.poll(time).toBeGreaterThan(0.6); const before = await time()
    await stage.getByRole('button', { name: 'Replay' }).click(); expect(await time()).toBeLessThan(before)
    await stage.getByRole('button', { name: 'Pause' }).click(); expect(await isPaused()).toBe(true)
    await page.locator('body').click({ position: { x: 5, y: 400 } }); await page.keyboard.press(' '); await expect.poll(isPaused).toBe(false)
    await page.keyboard.press(' '); await expect.poll(isPaused).toBe(true)
    await page.keyboard.press('r'); expect(await time()).toBeLessThan(0.1)
    const c = await stage.boundingBox(), cam = () => svg.locator('.camera').getAttribute('style')
    const initial = await cam()
    await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await page.mouse.wheel(0, -300); expect(await cam()).toBe(initial) // without Ctrl it does not zoom
    await page.keyboard.down('Control'); await page.mouse.wheel(0, -300); await page.keyboard.up('Control')
    const fit = stage.getByRole('button', { name: 'Fit' }); await expect(fit).toBeVisible()
    const zoomedIn = await cam(); await page.mouse.down(); await page.mouse.move(c.x + 100, c.y + 200, { steps: 4 }); await page.mouse.up(); expect(await cam()).not.toBe(zoomedIn)
    await fit.click(); await expect(fit).toBeHidden(); expect(await cam()).toBe(initial)
  })

  for (const type of ['single', 'multiple', 'order']) test(`"${type}" question: right and wrong, with every answer explained`, async ({ page }) => {
    const where = courses.flatMap((c) => c.order.flatMap((a) => c.lessons[a].quiz.map((q, i) => ({ c, a: c.lessons[a], q, i })))).find((x) => x.q.type === type)
    test.skip(!where, `no course has questions of type ${type}`)
    const { c, a, q, i } = where
    for (const correct of [true, false]) {
      await page.goto(lessonUrl(c, a, 'quiz'))
      for (const before of a.quiz.slice(0, i)) { await submitAnswer(page, before, true); await nextQuestion(page) }
      await submitAnswer(page, q, correct)
      for (const x of q.options ?? q.items) await expect(page.locator('form')).toContainText(plain(x.why))
      await (correct ? expect(page.locator('form [data-result=wrong]')) : expect(page.locator('form [data-result=wrong]')).not).toHaveCount(0)
      await page.evaluate(() => localStorage.clear()); await page.reload()
    }
  })

  test('score, retry the wrong ones and retry all', async ({ page }) => {
    const t = A.quiz.length
    await page.goto(lessonUrl(C, A, 'quiz'))
    await takeQuiz(page, A, [0])
    await expect(page.getByTestId('score')).toHaveText(`${t - 1} of ${t} correct`)
    await expect(page.getByText(`Best score: ${t - 1} of ${t} (1 attempt)`)).toBeVisible()
    await page.getByRole('button', { name: 'Retry the wrong ones' }).click()
    await submitAnswer(page, A.quiz[0], true); await nextQuestion(page)
    await expect(page.getByTestId('score')).toHaveText('1 of 1 correct')
    expect((await stored(page)).courses[C.id].quiz[A.id]).toMatchObject({ best: t - 1, attempts: 1 }) // practice does not count
    await page.getByRole('button', { name: 'Retry all' }).click()
    await takeQuiz(page, A)
    await expect(page.getByTestId('score')).toHaveText(`${t} of ${t} correct`)
    await expect(page.getByRole('button', { name: 'Retry the wrong ones' })).toHaveCount(0)
    await expect(page.getByText(`Best score: ${t} of ${t} (2 attempts)`)).toBeVisible()
    await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Quizzes' }).click()
    await expect(page.locator(`[data-lesson="${A.id}"]`)).toContainText(`Best score: ${t} of ${t}`)
  })

  test('quiz with the keyboard only, and reviewing answers', async ({ page }) => {
    const where = courses.flatMap((c) => c.order.map((a) => ({ c, a: c.lessons[a] }))).find((x) => x.a.quiz[0].type === 'single')
    test.skip(!where, 'no lesson starts with a single-choice question')
    await page.goto(lessonUrl(where.c, where.a, 'quiz'))
    await expect(page.locator('#question')).toBeFocused()
    await page.keyboard.press('Tab'); await page.keyboard.press(' '); await page.keyboard.press('ArrowDown', { delay: 80 })
    await expect(page.getByRole('radio').nth(1)).toBeChecked(); await expect(page).toHaveURL(/quiz$/)
    await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await expect(page.getByTestId('verdict')).toBeVisible()
    await page.keyboard.press('Enter'); await expect(page.locator('#question')).toHaveText(plain(where.a.quiz[1].question))
    await guide(page).getByRole('button', { name: plain(where.a.quiz[0].question) }).click(); await expect(page.getByTestId('verdict')).toBeVisible()
  })

  test('progress survives a reload, even halfway through a quiz', async ({ page }) => {
    await page.goto(lessonUrl(C, A, N)); await onStep(page, A, N - 1)
    await page.goto(lessonUrl(C, A, 'quiz')); await submitAnswer(page, A.quiz[0], true); await nextQuestion(page)
    await page.reload(); await expect(page.locator('form').getByRole('heading')).toHaveText(plain(A.quiz[1].question))
    await page.goto('/'); await onStep(page, A, N - 1) // back to the last step seen
    await expect(page.getByRole('navigation', { name: C.title }).getByRole('img', { name: 'done' })).toHaveCount(1)
  })

  test('exports, resets and imports progress; rejects wrong files', async ({ page }) => {
    await page.goto(lessonUrl(C, A, N)); await onStep(page, A, N - 1); await page.goto('/#/courses')
    const courseCard = page.locator(`[data-course="${C.id}"]`), done = `1/${C.order.length}`
    await expect(courseCard).toContainText(done)
    const download = page.waitForEvent('download'); await page.getByRole('button', { name: 'Export progress' }).click()
    const file = await (await download).path(); expect(JSON.parse(readFileSync(file, 'utf8')).format).toBe('sebenta-progress')
    await courseCard.getByRole('button', { name: /^Start over/ }).click(); await page.getByRole('button', { name: 'Cancel' }).click(); await expect(courseCard).toContainText(done)
    await courseCard.getByRole('button', { name: /^Start over/ }).click(); await page.getByRole('button', { name: 'Delete progress' }).click(); await expect(courseCard).toContainText(`0/${C.order.length}`)
    const input = page.locator('input[type=file]'), bad = (buffer) => input.setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(buffer) })
    await bad('{'); await expect(page.getByText('That file is not valid JSON')).toBeVisible()
    await bad('{"a":1}'); await expect(page.getByText('That file is not Create Course progress')).toBeVisible()
    await input.setInputFiles({ name: 'p.json', mimeType: 'application/json', buffer: readFileSync(file) }); await expect(courseCard).toContainText(done)
    await page.reload(); await expect(courseCard).toContainText(done)
  })

  test('each course opens its first lesson', async ({ page }) => {
    for (const c of courses) {
      await page.goto('/#/courses'); await page.locator(`[data-course="${c.id}"]`).getByRole('button', { name: /^(Start(?! over)|Continue)/ }).click()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(c.lessons[c.order[0]].title)
      await expect(page.getByRole('navigation', { name: c.title })).toBeVisible()
    }
  })

  test('invalid addresses and broken data do not break the app', async ({ page }) => {
    for (const h of ['#/does-not/exist/9', `#/${C.id}/does-not-exist`, '#/%E0%A4%A']) { await page.goto('/' + h); await expect(page.getByRole('heading', { level: 1 })).toHaveText(A.title) }
    await page.goto(lessonUrl(C, A, 999)); await onStep(page, A, N - 1)
    for (const junk of ['{', '[]', '{"courses":{"x":5},"recent":{},"last":1}']) {
      await page.goto('/'); await page.evaluate((v) => localStorage.setItem('sebenta:v2', v), junk); await page.reload()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(A.title)
    }
  })

  test('the "Skip to content" link works with the keyboard', async ({ page }) => {
    await page.goto(lessonUrl(C, A)); await onStep(page, A, 0)
    await page.keyboard.press('Tab'); await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
    await page.keyboard.press('Enter'); await expect(page.locator('#content')).toBeFocused()
  })
})

test.describe('narrower window', () => {
  test.use({ viewport: { width: 1024, height: 700 } })
  test('menu: opens, navigates and closes', async ({ page }) => {
    await page.goto(lessonUrl(C, A)); await onStep(page, A, 0)
    const menu = page.getByRole('dialog', { name: 'Course menu' }), open = () => page.getByRole('button', { name: 'Open the course menu' }).click()
    await open(); await expect(menu.getByRole('navigation', { name: C.title })).toBeVisible(); await menu.getByRole('button', { name: 'Close the course menu' }).click(); await expect(menu).toBeHidden()
    await open(); await page.keyboard.press('Escape'); await expect(menu).toBeHidden()
    const other = C.lessons[C.modules[0].lessons.at(-1)]
    await open(); await menu.getByRole('link', { name: other.title }).click(); await expect(menu).toBeHidden(); await expect(page.getByRole('heading', { level: 1 })).toHaveText(other.title)
    await open(); await menu.getByRole('link', { name: 'Quizzes' }).click(); await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quizzes')
  })

  test('no view needs sideways scrolling', async ({ page }) => {
    const views = ['/#/courses', ...courses.flatMap((c) => [`/#/${c.id}/quizzes`, `/#/${c.id}/glossary`, `/#/${c.id}/sources`, ...c.order.flatMap((a) => [1, 'quiz'].map((p) => lessonUrl(c, c.lessons[a], p)))])]
    for (const v of views) { await page.goto(v); await expect(page.getByRole('heading', { level: 1 })).toBeVisible(); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), v).toBeLessThanOrEqual(0) }
  })
})
