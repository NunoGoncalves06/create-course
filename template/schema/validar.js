import { lerCursos } from './ler.js'
const cursos = lerCursos(process.argv[2])
if (!cursos.length) { console.error('Não há cursos para validar.'); process.exit(1) }
for (const c of cursos) {
  console.log(`${c.erros.length ? 'ERRO' : 'OK'}  ${c.pasta}  (${c.erros.length} erros, ${c.avisos.length} avisos)`)
  c.erros.forEach((e) => console.log('  erro   ' + e))
  c.avisos.forEach((e) => console.log('  aviso  ' + e))
}
process.exit(cursos.some((c) => c.erros.length) ? 1 : 0)
