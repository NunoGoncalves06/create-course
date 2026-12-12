import { lerCursos } from './ler.js'
const cursos = lerCursos(process.argv[2])
if (!cursos.length) { console.error('There are no courses to validate.'); process.exit(1) }
for (const c of cursos) {
  console.log(`${c.erros.length ? 'ERROR' : 'OK'}  ${c.pasta}  (${c.erros.length} errors, ${c.avisos.length} warnings)`)
  c.erros.forEach((e) => console.log('  error    ' + e))
  c.avisos.forEach((e) => console.log('  warning  ' + e))
}
process.exit(cursos.some((c) => c.erros.length) ? 1 : 0)
