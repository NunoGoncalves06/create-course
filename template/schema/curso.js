// Esquema dos dados de um curso. É a fonte única: o build, `npm run validate` e os testes usam este ficheiro.
import { z } from 'zod'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { FORMAS, TONS, PALCO, caixa, estadoDaCena, larguraTexto, tracado } from '../src/lib/cena.js'

const iconeExiste = (n) => existsSync(new URL('../node_modules/lucide-react/dist/esm/icons/' + n + '.mjs', import.meta.url))
export const pastaCursos = fileURLToPath(new URL('../cursos/', import.meta.url))

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'use only lowercase letters, numbers and hyphens')
const texto = z.string().trim().min(1)
const tom = z.enum(TONS)
const nivel = z.enum(['Iniciante', 'Intermédio', 'Avançado'])
const icone = z.string().refine((n) => /^[a-z0-9-]+$/.test(n) && iconeExiste(n), { error: (i) => `the icon "${i.input}" does not exist in lucide.dev/icons` })
const obj = z.strictObject // um campo mal escrito é um erro, não é ignorado

export const Curso = obj({
  id, titulo: texto.max(60), descricao: texto.max(240), idioma: z.string().default('pt-PT'), nivel, icone, atualizado: z.iso.date(),
  modulos: z.array(obj({ id, titulo: texto.max(40), cor: tom, aulas: z.array(id).min(1) })).min(1),
  fontes: z.array(obj({
    id, titulo: texto, autor: texto, tipo: z.enum(['fornecida', 'verificada']),
    url: z.url({ protocol: /^https?$/ }).optional(), consultada: z.iso.date().optional(),
  }).refine((f) => f.tipo === 'fornecida' || f.url, 'a source of type "verificada" needs a url')).min(1),
  pesquisas: z.array(texto).max(8).default([]),
})

const Etiqueta = obj({ texto: texto.max(28), icone: icone.optional(), tom: tom.default('cinza') })
const Elemento = obj({
  forma: z.enum(Object.keys(FORMAS)), em: z.tuple([z.number().min(0).max(100), z.number().min(0).max(100)]),
  rotulo: texto.max(26).optional(), texto: texto.max(8).optional(), icone: icone.optional(), tom: tom.default('azul'),
  escala: z.number().min(0.6).max(1.8).optional(), etiqueta: Etiqueta.nullable().optional(),
})
const Ligacao = obj({
  de: id, para: id, tom: tom.default('cinza'), tracejada: z.boolean().optional(), ambos: z.boolean().optional(), rotulo: texto.max(22).nullable().optional(),
  fluxo: obj({ icone: icone.optional(), texto: texto.max(4).optional(), tom: tom.default('ocre'), inverso: z.boolean().optional() }).nullable().optional(),
})
// Nas alterações os campos são opcionais e sem valor por omissão, para não apagarem o que já lá estava.
const altera = z.record(id, obj({
  em: Elemento.shape.em.optional(), forma: Elemento.shape.forma.optional(), rotulo: texto.max(26).nullable().optional(), texto: texto.max(8).optional(), icone: icone.optional(),
  tom: tom.optional(), escala: Elemento.shape.escala, etiqueta: Elemento.shape.etiqueta,
  tracejada: z.boolean().optional(), ambos: z.boolean().optional(), fluxo: Ligacao.shape.fluxo,
}))

const Cartao = obj({
  titulo: texto.max(40), icone,
  linhas: z.array(obj({ texto: texto.max(46), tom: tom.optional() })).min(1).max(6).optional(),
  tabela: z.array(obj({ rotulo: texto.max(34), valor: texto.max(18), icone: icone.optional(), tom })).min(1).max(6).optional(),
  barras: z.array(obj({ rotulo: texto.max(20), valor: z.number().min(0), texto: texto.max(12).optional(), tom: tom.optional() })).min(2).max(7).optional(),
}).refine((c) => [c.linhas, c.tabela, c.barras].filter(Boolean).length === 1, 'a card has linhas, tabela or barras (only one of the three)')

export const TIPOS = ['contexto', 'ideia', 'problema', 'tecnica', 'exemplo', 'resultado', 'resumo']
const Passo = obj({
  curto: texto.max(16), tipo: z.enum(TIPOS), titulo: texto.max(60),
  texto: z.array(z.union([texto.max(520), obj({ lista: z.array(texto.max(200)).min(2).max(6) })])).min(1).max(4),
  nota: obj({ tipo: z.enum(['aviso', 'saber', 'ideia', 'seguinte']), texto: texto.max(420) }).optional(),
  incerto: texto.max(420).optional(), fontes: z.array(id).default([]),
  mudancas: z.array(obj({ op: z.enum(['+', '~', '-']), texto: texto.max(60) })).max(5).optional(),
  cena: obj({ mostra: z.array(id).optional(), esconde: z.array(id).optional(), altera: altera.optional(), foco: z.array(id).optional() }).optional(),
  indicadores: z.record(id, obj({ valor: texto.max(18), tom: tom.optional() })).optional(),
  cartao: Cartao.optional(),
})

const opcoes = z.array(obj({ texto: texto.max(220), certa: z.boolean().default(false), porque: texto.max(420) })).min(2).max(6)
const pergunta = { pergunta: texto.max(320), fontes: z.array(id).default([]) }
const Pergunta = z.discriminatedUnion('tipo', [
  obj({ tipo: z.literal('unica'), ...pergunta, opcoes: opcoes.refine((o) => o.filter((x) => x.certa).length === 1, 'there must be exactly one correct option') }),
  obj({ tipo: z.literal('multipla'), ...pergunta, opcoes: opcoes.refine((o) => o.filter((x) => x.certa).length >= 1, 'there must be at least one correct option') }),
  obj({ tipo: z.literal('ordenar'), ...pergunta, itens: z.array(obj({ texto: texto.max(160), porque: texto.max(320) })).min(3).max(6) }),
])

export const Aula = obj({
  id: id.refine((v) => !['questionarios', 'fontes'].includes(v), 'this id is reserved'), titulo: texto.max(48), resumo: texto.max(170), minutos: z.int().min(1).max(60), nivel,
  objetivos: z.array(obj({ texto: texto.max(70), passo: z.int().min(1) })).min(3).max(5),
  indicadores: z.array(obj({ id, rotulo: texto.max(22), icone })).max(3).default([]),
  legenda: z.array(obj({ texto: texto.max(24), icone: icone.optional(), tom })).max(5).default([]),
  cena: obj({ elementos: z.record(id, Elemento), ligacoes: z.record(id, Ligacao).default({}) }),
  passos: z.array(Passo).min(5).max(14),
  questionario: z.array(Pergunta).min(3).max(10),
})

const caminho = (p) => p.map((s, i) => (typeof s === 'number' ? `[${s}]` : (i ? '.' : '') + s)).join('')

// Recebe { curso, aulas: { id: dados } } e devolve { curso, aulas, erros, avisos }, com mensagens em inglês simples.
export function validarCurso({ curso: cru, aulas: cruas }) {
  const erros = [], avisos = []
  const ler = (esquema, dados, onde) => {
    const r = esquema.safeParse(dados)
    if (!r.success) for (const i of r.error.issues) erros.push(`${onde} › ${caminho(i.path) || 'root'}: ${i.message}`)
    return r.data
  }
  const curso = ler(Curso, cru, 'curso.json')
  const aulas = {}
  for (const [nome, dados] of Object.entries(cruas)) {
    const a = ler(Aula, dados, `${nome}.json`)
    if (a) { aulas[nome] = a; if (a.id !== nome) erros.push(`${nome}.json › id: is "${a.id}" but the file is called "${nome}.json"`) }
  }
  if (!curso) return { erros, avisos }
  if (curso.id === 'cursos') erros.push('curso.json › id: "cursos" is reserved')

  const repetidos = (l) => l.filter((v, i) => l.indexOf(v) !== i)
  const ordem = curso.modulos.flatMap((m) => m.aulas)
  for (const r of repetidos(curso.modulos.map((m) => m.id))) erros.push(`curso.json › modulos: repeated id "${r}"`)
  for (const r of repetidos(curso.fontes.map((f) => f.id))) erros.push(`curso.json › fontes: repeated id "${r}"`)
  for (const r of repetidos(ordem)) erros.push(`curso.json › modulos: the lesson "${r}" appears twice`)
  for (const a of ordem) if (!(a in cruas)) erros.push(`curso.json › modulos: the file ${a}.json is missing`)
  for (const a of Object.keys(cruas)) if (!ordem.includes(a)) erros.push(`${a}.json: is not in any module of curso.json`)

  const fontes = new Set(curso.fontes.map((f) => f.id)), usadas = new Set()
  for (const [nome, a] of Object.entries(aulas)) {
    const erro = (onde, m) => erros.push(`${nome}.json › ${onde}: ${m}`), aviso = (onde, m) => avisos.push(`${nome}.json › ${onde}: ${m}`)
    const els = a.cena.elementos, ligs = a.cena.ligacoes
    const citar = (onde, l) => l.forEach((f) => (fontes.has(f) ? usadas.add(f) : erro(onde, `the source "${f}" does not exist in curso.json`)))
    for (const k of Object.keys(ligs)) {
      if (k in els) erro(`cena.ligacoes.${k}`, 'the id is already used by an element')
      for (const p of ['de', 'para']) if (!(ligs[k][p] in els)) erro(`cena.ligacoes.${k}.${p}`, `the element "${ligs[k][p]}" does not exist`)
    }
    a.objetivos.forEach((o, i) => { if (o.passo > a.passos.length) erro(`objetivos[${i}].passo`, `the lesson only has ${a.passos.length} steps`) })
    if (a.passos.at(-1).tipo !== 'resumo') erro('passos', 'the last step must be of type "resumo"')
    if (!a.passos.some((p) => p.tipo === 'exemplo')) erro('passos', 'at least one step of type "exemplo" is needed')
    const declarados = new Set(a.indicadores.map((i) => i.id))
    const vistos = new Set()
    let refsCertas = true
    a.passos.forEach((p, i) => {
      const onde = `passos[${i}]`
      citar(`${onde}.fontes`, p.fontes)
      if (!p.fontes.length && p.tipo !== 'resumo') aviso(onde, `"${p.titulo}" does not cite any source`)
      for (const k of Object.keys(p.indicadores ?? {})) if (!declarados.has(k)) erro(`${onde}.indicadores`, `"${k}" is not declared in indicadores`)
      const c = p.cena ?? {}
      for (const k of [...(c.mostra ?? []), ...(c.esconde ?? []), ...(c.foco ?? []), ...Object.keys(c.altera ?? {})])
        if (!(k in els) && !(k in ligs)) { refsCertas = false; erro(`${onde}.cena`, `"${k}" does not exist in the scene`) }
      c.mostra?.forEach((k) => vistos.add(k))
    })
    for (const k of [...Object.keys(els), ...Object.keys(ligs)]) if (!vistos.has(k)) aviso(`cena`, `"${k}" is never shown`)
    if (refsCertas) a.passos.forEach((_, n) => sobreposicoes(estadoDaCena(a, n)).forEach((m) => aviso(`passos[${n}]`, m)))
    a.questionario.forEach((q, i) => citar(`questionario[${i}].fontes`, q.fontes))
    const certas = a.questionario.filter((q) => q.tipo === 'unica').map((q) => q.opcoes.findIndex((o) => o.certa))
    if (certas.length > 2 && new Set(certas).size === 1) aviso('questionario', 'the correct answer is always in the same position')
  }
  for (const f of fontes) if (!usadas.has(f)) avisos.push(`curso.json › fontes: "${f}" is never cited`)
  return { curso, aulas, erros, avisos: [...new Set(avisos)] }
}

function sobreposicoes({ elementos, ligacoes }) {
  const c = elementos.map((e) => ({ id: e.id, ...caixa(e) })), m = []
  for (const b of c) if (b.x1 < -60 || b.x2 > PALCO[0] + 60) m.push(`"${b.id}" goes off the stage horizontally`)
  for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
    const a = c[i], b = c[j]
    const lx = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1), ly = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1)
    if (lx > 6 && ly > 6) m.push(`"${a.id}" and "${b.id}" overlap in the diagram: move them apart`)
  }
  const els = Object.fromEntries(elementos.map((e) => [e.id, e]))
  for (const l of ligacoes) {
    const r = tracado(els[l.de], els[l.para])
    if (!r) { m.push(`the link "${l.id}" does not fit between "${l.de}" and "${l.para}": move them apart`); continue }
    if (!l.rotulo) continue
    const x = (r.x1 + r.x2) / 2, y = (r.y1 + r.y2) / 2, meia = larguraTexto(l.rotulo) / 2
    for (const b of c) if (Math.min(x + meia, b.x2) - Math.max(x - meia, b.x1) > 10 && Math.min(y + 13, b.y2) - Math.max(y - 13, b.y1) > 10) m.push(`the label of link "${l.id}" covers "${b.id}": shorten it or move the elements apart`)
  }
  return m
}

// Ícones usados nos dados, para o build incluir só esses.
export function iconesUsados(...dados) {
  const s = new Set()
  const ver = (v) => { if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === 'icone' && typeof x === 'string') s.add(x); else ver(x) } }
  dados.forEach(ver)
  return [...s].sort()
}
