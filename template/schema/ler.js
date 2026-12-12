import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { validarCurso, pastaCursos } from './curso.js'

// Lê e valida todas as pastas de cursos/. Cada pasta tem curso.json e um ficheiro JSON por aula.
export function lerCursos(pasta = pastaCursos) {
  if (!existsSync(pasta)) return []
  return readdirSync(pasta, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => {
    const dir = join(pasta, d.name), maus = []
    const json = (f) => { try { return JSON.parse(readFileSync(join(dir, f), 'utf8')) } catch (e) { maus.push(`${f}: ${e.code === 'ENOENT' ? 'ficheiro em falta' : 'JSON inválido, ' + e.message}`) } }
    const curso = json('curso.json'), aulas = {}
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'curso.json')) { const a = json(f); if (a) aulas[f.slice(0, -5)] = a }
    if (maus.length) return { pasta: d.name, erros: maus, avisos: [] }
    const r = validarCurso({ curso, aulas })
    if (r.curso && r.curso.id !== d.name) r.erros.push(`curso.json › id: é "${r.curso.id}" mas a pasta chama-se "${d.name}"`)
    return { pasta: d.name, ...r }
  })
}
