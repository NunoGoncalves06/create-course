import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { lerCursos } from './schema/ler.js'
import { iconesUsados, pastaCursos } from './schema/curso.js'

// Transforma cursos/<id>/*.json em módulos: um índice leve e um ficheiro por curso, carregado só quando é aberto.
function cursos() {
  const PRE = 'virtual:curso'
  return {
    name: 'cursos',
    // Sem isto, o Vite descobre os ícones tarde e recarrega a página a meio do primeiro arranque.
    config: () => ({ optimizeDeps: { include: iconesUsados(lerCursos()).map((n) => `lucide-react/icons/${n}`) } }),
    resolveId: (id) => (id.startsWith(PRE) ? '\0' + id : null),
    load(id) {
      if (!id.startsWith('\0' + PRE)) return
      const lidos = lerCursos()
      const erros = lidos.flatMap((c) => c.erros.map((e) => `cursos/${c.pasta}/${e}`))
      if (erros.length) this.error(`Some courses have errors:\n${erros.join('\n')}`)
      if (id === `\0${PRE}s`) {
        const metas = lidos.map(({ curso, aulas }) => ({ ...curso, resumoAulas: Object.fromEntries(Object.values(aulas).map((a) => [a.id, { titulo: a.titulo, minutos: a.minutos, perguntas: a.questionario.length }])) }))
        const icones = iconesUsados(lidos)
        return `${icones.map((n, i) => `import I${i} from 'lucide-react/icons/${n}'`).join('\n')}
export const icones = { ${icones.map((n, i) => `'${n}': I${i}`).join(', ')} }
export const cursos = ${JSON.stringify(metas)}
export const carregar = { ${lidos.map((c) => `'${c.pasta}': () => import('${PRE}/${c.pasta}')`).join(', ')} }`
      }
      return `export default ${JSON.stringify(lidos.find((c) => id === `\0${PRE}/${c.pasta}`).aulas)}`
    },
    configureServer(server) {
      server.watcher.add(pastaCursos)
      server.watcher.on('all', (_, f) => {
        if (!f.startsWith(pastaCursos.replace(/[\\/]$/, '')) || !f.endsWith('.json')) return
        for (const [id, m] of server.moduleGraph.idToModuleMap) if (id.startsWith('\0' + PRE)) server.moduleGraph.invalidateModule(m)
        server.ws.send({ type: 'full-reload' })
      })
    },
  }
}

export default defineConfig({
  plugins: [cursos(), react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { chunkSizeWarningLimit: 700 }, // a aplicação inteira são ~170 kB comprimidos; cada curso já vai à parte
  test: { include: ['tests/*.test.js'] },
})
