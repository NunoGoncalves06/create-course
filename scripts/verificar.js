// Verifica a estrutura da skill: ficheiros obrigatórios, cabeçalho do SKILL.md e ligações relativas nos Markdown.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const erros = []
const ler = (f) => readFileSync(f, 'utf8')

for (const f of ['SKILL.md', 'references/esquema.md', 'references/pedagogia.md', 'template/package.json', 'template/package-lock.json', 'template/schema/curso.js', 'template/cursos/.gitkeep']) if (!existsSync(f)) erros.push(`falta ${f}`)

const cabecalho = ler('SKILL.md').match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? ''
const campo = (nome) => cabecalho.match(new RegExp(`^${nome}: (.+)$`, 'm'))?.[1] ?? ''
if (campo('name') !== 'criar-curso') erros.push('SKILL.md: name tem de ser "criar-curso"')
if (!campo('description') || campo('description').length > 1024) erros.push('SKILL.md: description é obrigatória e tem no máximo 1024 carateres')

const exemplos = readdirSync('exemplos')
if (!exemplos.length) erros.push('não há exemplos')
for (const e of exemplos) if (!existsSync(join('exemplos', e, 'curso.json'))) erros.push(`exemplos/${e}: falta curso.json`)

const markdown = readdirSync('.', { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.md') && !/(^|\/)node_modules\//.test(f))
for (const f of markdown) {
  const texto = ler(f).replace(/```[\s\S]*?```|`[^`\n]*`/g, '')
  for (const [, a, b] of texto.matchAll(/\]\(([^)\s]+)\)|(?:src|href)="([^"]+)"/g)) {
    const alvo = (a ?? b).split('#')[0]
    if (alvo && !/^[a-z]+:/i.test(alvo) && !existsSync(join(dirname(f), alvo))) erros.push(`${f}: ligação partida para ${alvo}`)
  }
}

if (erros.length) { console.error(erros.map((e) => `erro  ${e}`).join('\n')); process.exit(1) }
console.log(`Estrutura certa: ${exemplos.length} exemplos, ${markdown.length} ficheiros Markdown.`)
