// Grava uma imagem de cada passo em fotos/<curso>/.
// Uso: npm run fotos            todos os cursos
//      npm run fotos -- <id>    só um curso
import { rmSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { build, preview } from 'vite'
import { lerCursos } from '../schema/ler.js'

const cursos = lerCursos().filter((c) => !process.argv[2] || c.pasta === process.argv[2])
if (!cursos.length) { console.error('Não encontrei esse curso em cursos/.'); process.exit(1) }
await build({ logLevel: 'error' })
const servidor = await preview({ preview: { port: 4189 } })
const browser = await chromium.launch({ channel: (process.env.PW_CHANNEL ?? 'chrome') || undefined })
let total = 0
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  for (const { curso, aulas } of cursos) {
    rmSync(`fotos/${curso.id}`, { recursive: true, force: true })
    for (const a of curso.modulos.flatMap((m) => m.aulas)) for (let i = 1; i <= aulas[a].passos.length; i++) {
      await p.goto(`${servidor.resolvedUrls.local[0]}#/${curso.id}/${a}/${i}`)
      await p.locator(`[aria-current=step][aria-label^="${i}. "]`).waitFor()
      await p.waitForTimeout(250)
      await p.screenshot({ path: `fotos/${curso.id}/${a}-${String(i).padStart(2, '0')}.png` })
      total++
    }
  }
} finally { await browser.close(); await servidor.close() }
console.log(`${total} imagens em fotos/`)
