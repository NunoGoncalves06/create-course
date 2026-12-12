// Saves one image per step to screenshots/<course>/.
// Usage: npm run screenshots            every course
//        npm run screenshots -- <id>    one course
import { rmSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { build, preview } from 'vite'
import { readCourses } from '../schema/read.js'

const courses = readCourses().filter((c) => !process.argv[2] || c.folder === process.argv[2])
if (!courses.length) { console.error('That course is not in courses/.'); process.exit(1) }
await build({ logLevel: 'error' })
const server = await preview({ preview: { port: 4189 } })
const browser = await chromium.launch({ channel: (process.env.PW_CHANNEL ?? 'chrome') || undefined })
let total = 0
try {
  for (const { course, lessons } of courses) {
    const p = await browser.newPage({ locale: course.language, viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    rmSync(`screenshots/${course.id}`, { recursive: true, force: true })
    for (const a of course.modules.flatMap((m) => m.lessons)) for (let i = 1; i <= lessons[a].steps.length; i++) {
      await p.goto(`${server.resolvedUrls.local[0]}#/${course.id}/${a}/${i}`)
      await p.locator(`[aria-current=step][aria-label^="${i}. "]`).waitFor()
      await p.waitForTimeout(250)
      await p.screenshot({ path: `screenshots/${course.id}/${a}-${String(i).padStart(2, '0')}.png` })
      total++
    }
  }
} finally { await browser.close(); await server.close() }
console.log(`${total} images in screenshots/`)
