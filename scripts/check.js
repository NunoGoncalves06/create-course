// Checks the structure of the skill: required files, SKILL.md front matter and relative links in Markdown files.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const errors = []
const read = (f) => readFileSync(f, 'utf8')

for (const f of ['SKILL.md', 'references/schema.md', 'references/pedagogy.md', 'template/package.json', 'template/package-lock.json', 'template/schema/course.js', 'template/courses/.gitkeep']) if (!existsSync(f)) errors.push(`${f} is missing`)

const header = read('SKILL.md').match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? ''
const field = (name) => header.match(new RegExp(`^${name}: (.+)$`, 'm'))?.[1] ?? ''
if (field('name') !== 'create-course') errors.push('SKILL.md: name must be "create-course"')
if (!field('description') || field('description').length > 1024) errors.push('SKILL.md: description is required, up to 1024 characters')

const examples = readdirSync('examples')
if (!examples.length) errors.push('there are no examples')
for (const e of examples) if (!existsSync(join('examples', e, 'course.json'))) errors.push(`examples/${e}: course.json is missing`)

const markdown = readdirSync('.', { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.md') && !/(^|\/)node_modules\//.test(f))
for (const f of markdown) {
  const text = read(f).replace(/```[\s\S]*?```|`[^`\n]*`/g, '')
  for (const [, a, b] of text.matchAll(/\]\(([^)\s]+)\)|(?:src|href)="([^"]+)"/g)) {
    const target = (a ?? b).split('#')[0]
    if (target && !/^[a-z]+:/i.test(target) && !existsSync(join(dirname(f), target))) errors.push(`${f}: broken link to ${target}`)
  }
}

if (errors.length) { console.error(errors.map((e) => `error  ${e}`).join('\n')); process.exit(1) }
console.log(`Structure is right: ${examples.length} examples, ${markdown.length} Markdown files.`)
