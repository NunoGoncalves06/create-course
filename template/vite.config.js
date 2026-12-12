import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { readCourses } from './schema/read.js'
import { usedIcons, coursesFolder } from './schema/course.js'

// Turns courses/<id>/*.json into modules: a light index and one file per course, loaded only when it is opened.
function courses() {
  const PRE = 'virtual:course'
  return {
    name: 'courses',
    // Without this, Vite finds the icons late and reloads the page halfway through the first start.
    config: () => ({ optimizeDeps: { include: usedIcons(readCourses()).map((n) => `lucide-react/icons/${n}`) } }),
    resolveId: (id) => (id.startsWith(PRE) ? '\0' + id : null),
    load(id) {
      if (!id.startsWith('\0' + PRE)) return
      const loaded = readCourses()
      const errors = loaded.flatMap((c) => c.errors.map((e) => `courses/${c.folder}/${e}`))
      if (errors.length) this.error(`Some courses have errors:\n${errors.join('\n')}`)
      if (id === `\0${PRE}s`) {
        const metas = loaded.map(({ course, lessons }) => ({ ...course, lessonSummaries: Object.fromEntries(Object.values(lessons).map((a) => [a.id, { title: a.title, minutes: a.minutes, questions: a.quiz.length }])) }))
        const icons = usedIcons(loaded)
        return `${icons.map((n, i) => `import I${i} from 'lucide-react/icons/${n}'`).join('\n')}
export const icons = { ${icons.map((n, i) => `'${n}': I${i}`).join(', ')} }
export const courses = ${JSON.stringify(metas)}
export const loaders = { ${loaded.map((c) => `'${c.folder}': () => import('${PRE}/${c.folder}')`).join(', ')} }`
      }
      return `export default ${JSON.stringify(loaded.find((c) => id === `\0${PRE}/${c.folder}`).lessons)}`
    },
    configureServer(server) {
      server.watcher.add(coursesFolder)
      server.watcher.on('all', (_, f) => {
        if (!f.startsWith(coursesFolder.replace(/[\\/]$/, '')) || !f.endsWith('.json')) return
        for (const [id, m] of server.moduleGraph.idToModuleMap) if (id.startsWith('\0' + PRE)) server.moduleGraph.invalidateModule(m)
        server.ws.send({ type: 'full-reload' })
      })
    },
  }
}

export default defineConfig({
  plugins: [courses(), react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { chunkSizeWarningLimit: 700 }, // the whole app is ~170 kB compressed; each course is already split out
  test: { include: ['tests/*.test.js'] },
})
