// Checks the structure of the skill: required files, SKILL.md front matter and relative links in Markdown files.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const erros = []
const ler = (f) => readFileSync(f, 'utf8')

for (const f of ['SKILL.md', 'references/schema.md', 'references/pedagogy.md', 'template/package.json', 'template/package-lock.json', 'template/schema/curso.js', 'template/cursos/.gitkeep']) if (!existsSync(f)) erros.push(`${f} is missing`)

const cabecalho = ler('SKILL.md').match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? ''
const campo = (nome) => cabecalho.match(new RegExp(`^${nome}: (.+)$`, 'm'))?.[1] ?? ''
if (campo('name') !== 'criar-curso') erros.push('SKILL.md: name must be "criar-curso"')
if (!campo('description') || campo('description').length > 1024) erros.push('SKILL.md: description is required, up to 1024 characters')

const exemplos = readdirSync('examples')
if (!exemplos.length) erros.push('there are no examples')
for (const e of exemplos) if (!existsSync(join('examples', e, 'curso.json'))) erros.push(`examples/${e}: curso.json is missing`)

const markdown = readdirSync('.', { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.md') && !/(^|\/)node_modules\//.test(f))
for (const f of markdown) {
  const texto = ler(f).replace(/```[\s\S]*?```|`[^`\n]*`/g, '')
  for (const [, a, b] of texto.matchAll(/\]\(([^)\s]+)\)|(?:src|href)="([^"]+)"/g)) {
    const alvo = (a ?? b).split('#')[0]
    if (alvo && !/^[a-z]+:/i.test(alvo) && !existsSync(join(dirname(f), alvo))) erros.push(`${f}: broken link to ${alvo}`)
  }
}

if (erros.length) { console.error(erros.map((e) => `error  ${e}`).join('\n')); process.exit(1) }
console.log(`Structure is right: ${exemplos.length} examples, ${markdown.length} Markdown files.`)
