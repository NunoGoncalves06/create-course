// Saves one image per step to screenshots/<course>/.
// Usage: npm run screenshots            every course
//        npm run screenshots -- <id>    one course
import { rmSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { build, preview } from 'vite'
import { lerCursos } from '../schema/ler.js'

const cursos = lerCursos().filter((c) => !process.argv[2] || c.pasta === process.argv[2])
if (!cursos.length) { console.error('That course is not in cursos/.'); process.exit(1) }
await build({ logLevel: 'error' })
const servidor = await preview({ preview: { port: 4189 } })
const browser = await chromium.launch({ channel: (process.env.PW_CHANNEL ?? 'chrome') || undefined })
let total = 0
try {
  for (const { curso, aulas } of cursos) {
    const p = await browser.newPage({ locale: curso.idioma, viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    rmSync(`screenshots/${curso.id}`, { recursive: true, force: true })
    for (const a of curso.modulos.flatMap((m) => m.aulas)) for (let i = 1; i <= aulas[a].passos.length; i++) {
      await p.goto(`${servidor.resolvedUrls.local[0]}#/${curso.id}/${a}/${i}`)
      await p.locator(`[aria-current=step][aria-label^="${i}. "]`).waitFor()
      await p.waitForTimeout(250)
      await p.screenshot({ path: `screenshots/${curso.id}/${a}-${String(i).padStart(2, '0')}.png` })
      total++
    }
  }
} finally { await browser.close(); await servidor.close() }
console.log(`${total} images in screenshots/`)
