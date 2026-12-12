// Progresso e preferências, guardados só neste browser (localStorage). Sem contas nem servidor.
import { useSyncExternalStore } from 'react'

const CHAVE = 'sebenta:v1'
// Sem escolha guardada, a interface segue a língua do browser: português ou, para todas as outras, inglês.
const idiomaDoBrowser = () => (/^pt\b/i.test(globalThis.navigator?.language ?? '') ? 'pt' : 'en')
const vazio = () => ({ tema: 'claro', idioma: idiomaDoBrowser(), progressoAberto: false, ultimo: null, recentes: [], cursos: {} })

const eObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const int = (v, max = 1000) => (Number.isInteger(v) && v >= 0 && v <= max ? v : null)
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/
const entradas = (o, f) => Object.fromEntries((eObj(o) ? Object.entries(o) : []).filter(([k]) => ID.test(k)).map(([k, v]) => [k, f(v)]).filter(([, v]) => v !== null))
const lugar = (v) => (eObj(v) && ID.test(v.curso) && ID.test(v.aula) && int(v.passo) !== null ? { curso: v.curso, aula: v.aula, passo: v.passo } : null)
const listaInt = (v) => (Array.isArray(v) && v.length <= 20 && v.every((n) => int(n) !== null) ? v : null)

function tentativa(t) {
  if (!eObj(t) || !int(t.total)) return null
  const lista = listaInt(t.lista)
  if (!lista) return null
  const respostas = {}
  for (const [k, v] of Object.entries(eObj(t.respostas) ? t.respostas : {})) { const l = listaInt(v); if (/^\d{1,2}$/.test(k) && l) respostas[k] = l }
  return { total: t.total, lista, treino: t.treino === true, respostas }
}
const umCurso = (c) => (eObj(c) ? {
  feitas: entradas(c.feitas, (d) => (typeof d === 'string' && !Number.isNaN(Date.parse(d)) ? d : null)),
  quiz: entradas(c.quiz, (q) => {
    if (!eObj(q)) return null
    const total = int(q.total), melhor = int(q.melhor)
    const nota = total && melhor !== null && melhor <= total ? { melhor, total, tentativas: int(q.tentativas, 1e6) || 1 } : {}
    const atual = tentativa(q.atual)
    return nota.total || atual ? { ...nota, ...(atual && { atual }) } : null
  }),
} : null)

// Aceita qualquer coisa e devolve só o que reconhece: serve para o localStorage e para ficheiros importados.
export const limpar = (d) => ({
  tema: d?.tema === 'escuro' ? 'escuro' : 'claro', idioma: ['pt', 'en'].includes(d?.idioma) ? d.idioma : idiomaDoBrowser(), progressoAberto: d?.progressoAberto === true,
  ultimo: lugar(d?.ultimo), recentes: (Array.isArray(d?.recentes) ? d.recentes : []).map(lugar).filter(Boolean).slice(0, 5), cursos: entradas(d?.cursos, umCurso),
})

export function lerFicheiro(textoJson) {
  let d
  try { d = JSON.parse(textoJson) } catch { throw new Error('json') }
  if (d?.formato !== 'sebenta-progresso' || d.versao !== 1 || !eObj(d.cursos)) throw new Error('formato')
  return limpar(d)
}
export const paraFicheiro = (e) => JSON.stringify({ formato: 'sebenta-progresso', versao: 1, exportado: new Date().toISOString(), cursos: e.cursos, ultimo: e.ultimo, recentes: e.recentes }, null, 2)

// Junta sem perder nada: aulas feitas de ambos os lados e a melhor nota de cada questionário.
export function juntar(a, b) {
  const cursos = { ...a.cursos }
  for (const [id, novo] of Object.entries(b.cursos)) {
    const velho = cursos[id] ?? { feitas: {}, quiz: {} }, quiz = { ...velho.quiz }
    for (const [aula, q] of Object.entries(novo.quiz)) {
      const v = quiz[aula]
      const ganha = !v?.total || (q.total && q.melhor / q.total > v.melhor / v.total) ? q : v
      quiz[aula] = { ...ganha, ...(v?.total && q.total && { tentativas: Math.max(v.tentativas, q.tentativas) }), ...((v?.atual ?? q.atual) && { atual: v?.atual ?? q.atual }) }
    }
    cursos[id] = { feitas: { ...novo.feitas, ...velho.feitas }, quiz }
  }
  return { ...a, cursos, ultimo: a.ultimo ?? b.ultimo, recentes: a.recentes.length ? a.recentes : b.recentes }
}

function abrir() {
  let cru = null
  try { cru = localStorage.getItem(CHAVE); return limpar(JSON.parse(cru)) } catch {
    try { if (cru) localStorage.setItem(CHAVE + ':ilegivel', cru) } catch { /* sem armazenamento não há nada a salvar */ }
    return vazio()
  }
}

let estado = abrir(), aoFalhar = () => {}
const ouvintes = new Set()
const avisar = () => ouvintes.forEach((f) => f())
globalThis.addEventListener?.('storage', (e) => { if (e.key === CHAVE || e.key === null) { estado = abrir(); avisar() } })

export const obter = () => estado
export const quandoNaoGuardar = (f) => { aoFalhar = f }
export function mudar(f) {
  estado = { ...estado, ...f(estado) }
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)) } catch { aoFalhar() }
  avisar()
}
export const useEstado = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => ouvintes.delete(f) }, obter)

const SEM_PROGRESSO = { feitas: {}, quiz: {} }
export const doCurso = (e, id) => e.cursos[id] ?? SEM_PROGRESSO
const mudarCurso = (id, f) => mudar((e) => ({ cursos: { ...e.cursos, [id]: { ...doCurso(e, id), ...f(doCurso(e, id)) } } }))

export function visitar(curso, aula, passo, ultimoPasso) {
  const l = { curso, aula, passo }
  mudar((e) => ({ ultimo: l, recentes: [l, ...e.recentes.filter((r) => r.curso !== curso || r.aula !== aula)].slice(0, 5) }))
  if (ultimoPasso && !doCurso(estado, curso).feitas[aula]) mudarCurso(curso, (c) => ({ feitas: { ...c.feitas, [aula]: new Date().toISOString() } }))
}
export const recomecarCurso = (id) => mudar((e) => {
  const { [id]: _, ...cursos } = e.cursos
  return { cursos, recentes: e.recentes.filter((r) => r.curso !== id) }
})

// --- questionários ---
// Uma resposta é uma lista de índices: as opções escolhidas ou, em "ordenar", a ordem dada aos itens.
export function acertou(p, r) {
  if (p.tipo === 'ordenar') return r.length === p.itens.length && r.every((v, i) => v === i)
  const certas = p.opcoes.flatMap((o, i) => (o.certa ? [i] : []))
  return certas.length === r.length && certas.every((i) => r.includes(i))
}
export const novaTentativa = (total, lista, treino = false) => ({ total, lista: lista ?? Array.from({ length: total }, (_, i) => i), treino, respostas: {} })
export const pontos = (perguntas, t) => t.lista.filter((i) => t.respostas[i] && acertou(perguntas[i], t.respostas[i])).length
export const acabou = (t) => t.lista.every((i) => t.respostas[i])
// Uma tentativa guardada só serve se o questionário ainda tiver o mesmo número de perguntas.
export const tentativaAtual = (c, aula) => { const t = doCurso(estado, c).quiz[aula.id]?.atual, n = aula.questionario.length; return t?.total === n && t.lista.every((i) => i < n) ? t : novaTentativa(n) }

export const guardarTentativa = (curso, aula, atual) => mudarCurso(curso, (c) => ({ quiz: { ...c.quiz, [aula]: { ...c.quiz[aula], atual } } }))
export function responder(curso, aula, i, resposta) {
  const t = tentativaAtual(curso, aula)
  if (t.respostas[i]) return
  const atual = { ...t, respostas: { ...t.respostas, [i]: resposta } }
  mudarCurso(curso, (c) => {
    const q = { ...c.quiz[aula.id], atual }
    // Só uma tentativa completa conta para a nota; repetir as erradas é treino.
    if (acabou(atual) && !atual.treino) {
      const p = pontos(aula.questionario, atual), melhora = q.total !== atual.total || p > q.melhor
      Object.assign(q, { total: atual.total, melhor: melhora ? p : q.melhor, tentativas: (q.tentativas ?? 0) + 1 })
    }
    return { quiz: { ...c.quiz, [aula.id]: q } }
  })
}
// Ordem inicial de "ordenar": uma rotação estável, por isso nunca aparece já resolvida nem muda ao recarregar.
export const baralhar = (n, semente) => Array.from({ length: n }, (_, i) => (i + 1 + (semente % (n - 1))) % n).reverse()
