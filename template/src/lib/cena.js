// Lógica pura da cena (sem React): usada pela aplicação, pelo validador e pelos testes.

// forma: [largura, altura, pé]. A origem do desenho é o centro da base; o pé é quanto o canto da frente desce abaixo dela.
export const FORMAS = {
  azulejo: [104, 112, 0], bloco: [112, 106, 28], laje: [128, 86, 34], cilindro: [104, 104, 25], esfera: [76, 80, 0],
  pessoa: [64, 124, 14], multidao: [128, 116, 21], casa: [120, 124, 27], edificio: [104, 158, 26], monumento: [164, 148, 42],
  fabrica: [148, 166, 35], arvore: [100, 130, 3], planta: [84, 118, 7], folha: [124, 78, 8], flor: [64, 134, 1],
  sol: [112, 112, 0], nuvem: [132, 84, 0], gota: [68, 94, 0], montanha: [152, 118, 11], livro: [116, 86, 29],
  documento: [80, 104, 0], ecra: [120, 106, 2], servidor: [88, 140, 23], frasco: [76, 114, 0], moeda: [84, 74, 19],
  radio: [120, 96, 0], veiculo: [140, 112, 21], blindado: [150, 116, 32], barco: [140, 114, 1], globo: [96, 112, 3], relogio: [92, 112, 2],
}
export const TONS = ['azul', 'ocre', 'verde', 'roxo', 'laranja', 'turquesa', 'rosa', 'vermelho', 'cinza']
export const PALCO = [1000, 600] // x e y dos dados vão de 0 a 100 e são esticados para isto

// Acumula os passos 0..n: o que se mostra fica até ser escondido, o que se altera fica alterado.
export function estadoDaCena(aula, n) {
  const props = { ...aula.cena.elementos, ...aula.cena.ligacoes }
  const visiveis = new Set()
  let novos = new Set()
  const indicadores = {}
  for (const passo of aula.passos.slice(0, n + 1)) {
    const c = passo.cena ?? {}
    novos = new Set()
    for (const id of c.esconde ?? []) visiveis.delete(id)
    for (const id of c.mostra ?? []) { if (!visiveis.has(id)) novos.add(id); visiveis.add(id) }
    for (const [id, p] of Object.entries(c.altera ?? {})) { props[id] = { ...props[id], ...p }; novos.add(id) }
    for (const id of c.foco ?? []) novos.add(id)
    Object.assign(indicadores, passo.indicadores)
  }
  const lista = (grupo) => Object.keys(grupo ?? {}).filter((id) => visiveis.has(id)).map((id) => ({ id, novo: novos.has(id), ...props[id] }))
  const elementos = lista(aula.cena.elementos)
  const existe = new Set(elementos.map((e) => e.id))
  return { elementos, ligacoes: lista(aula.cena.ligacoes).filter((l) => existe.has(l.de) && existe.has(l.para)), indicadores }
}

// Em ecrãs pequenos (k alto) as etiquetas perdem o ícone para caberem.
export const comIcone = (k) => k <= 1.5
export const larguraTexto = (t = '', icone) => t.length * 7.6 + (icone ? 42 : 24)
const larguraRotulo = (texto, icone, k) => larguraTexto(texto, comIcone(k) && icone) * k

// Caixa ocupada por um elemento. k aumenta só as etiquetas, para continuarem legíveis em ecrãs pequenos.
export function caixa(e, k = 1) {
  const [w, h, pe] = FORMAS[e.forma].map((v) => v * (e.escala ?? 1))
  const x = (e.em[0] / 100) * PALCO[0], y = (e.em[1] / 100) * PALCO[1]
  const meia = Math.max(w, e.rotulo ? larguraRotulo(e.rotulo, e.icone, k) : 0, e.etiqueta ? larguraRotulo(e.etiqueta.texto, e.etiqueta.icone, k) : 0) / 2
  return { x, y, w, h, pe, x1: x - meia, x2: x + meia, y1: y - h - (e.etiqueta ? 34 * k : 4), y2: y + 14 + 28 * k }
}

const retangulo = (x, y, w, h) => ({ x1: x - w / 2, x2: x + w / 2, y1: y, y2: y + h })
const tocam = (a, b) => Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1) > 2 && Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1) > 2
const letreiros = (elementos, k) => elementos.flatMap((e) => {
  const c = caixa(e, k)
  return [e.rotulo && retangulo(c.x, c.y + 14, larguraRotulo(e.rotulo, e.icone, k), 26 * k), e.etiqueta && retangulo(c.x, c.y - c.h - 30 * k, larguraRotulo(e.etiqueta.texto, e.etiqueta.icone, k), 26 * k)].filter(Boolean)
})

// Ligações cujo rótulo cabe sem tapar nada. Com k = 1 cabem todas: o validador já avisou das que não cabiam.
export function rotulosQueCabem({ elementos, ligacoes }, k) {
  const els = Object.fromEntries(elementos.map((e) => [e.id, e])), ocupado = letreiros(elementos, k)
  for (const e of elementos) { const c = caixa(e); ocupado.push(retangulo(c.x, c.y - c.h * 0.9, c.w * 0.8, c.h * 0.8)) }
  return ligacoes.flatMap((l) => {
    const r = l.rotulo && tracado(els[l.de], els[l.para])
    if (!r) return []
    const x = (r.x1 + r.x2) / 2, y = (r.y1 + r.y2) / 2 - 13 * k, b = retangulo(x, y, larguraRotulo(l.rotulo, null, k), 26 * k)
    if (k > 1 && ocupado.some((o) => tocam(o, b))) return []
    ocupado.push(b)
    return [{ ...l, x, y }]
  })
}

const contorno = (elementos, k) => elementos.map((e) => caixa(e, k)).reduce(
  (a, c) => ({ x1: Math.min(a.x1, c.x1), y1: Math.min(a.y1, c.y1), x2: Math.max(a.x2, c.x2), y2: Math.max(a.y2, c.y2) }),
  { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity })

// Enquadra os elementos na área livre {x, y, w, h} (em píxeis).
export function camara(elementos, area) {
  if (!elementos.length) return { s: 1, k: 1, x: area.x + area.w / 2 - PALCO[0] / 2, y: area.y + area.h / 2 - PALCO[1] / 2 }
  let s, k, b
  for (const alvo of [0.78, 0.7, 0.62, 0.56]) { // tamanho das letras no ecrã: de 11 a 8 píxeis, o maior em que as etiquetas não se tapam
    k = 1
    for (let i = 0; i < 7; i++) {
      b = contorno(elementos, k)
      s = Math.max(0.05, Math.min(area.w / (b.x2 - b.x1), area.h / (b.y2 - b.y1), 1.3))
      if (i < 6) k = Math.max(1, alvo / s)
    }
    const l = letreiros(elementos, k)
    if (k === 1 || !l.some((a, i) => l.slice(i + 1).some((c) => tocam(a, c)))) break
  }
  return { s, k, x: area.x + (area.w - (b.x2 - b.x1) * s) / 2 - b.x1 * s, y: area.y + (area.h - (b.y2 - b.y1) * s) / 2 - b.y1 * s }
}

// Procura um canto livre para o cartão; se não houver, reserva-lhe uma faixa à direita.
export function arrumar(elementos, area, cartao) {
  const cam = camara(elementos, area)
  if (!cartao) return { cam }
  const cantos = [
    { x: area.x + area.w - cartao.w, y: area.y + area.h - cartao.h }, { x: area.x + area.w - cartao.w, y: area.y },
    { x: area.x, y: area.y + area.h - cartao.h }, { x: area.x, y: area.y },
  ]
  const livre = cantos.find((c) => !elementos.some((e) => {
    const b = caixa(e, cam.k)
    return b.x1 * cam.s + cam.x < c.x + cartao.w + 8 && b.x2 * cam.s + cam.x > c.x - 8 && b.y1 * cam.s + cam.y < c.y + cartao.h + 8 && b.y2 * cam.s + cam.y > c.y - 8
  }))
  if (livre) return { cam, canto: livre }
  return { cam: camara(elementos, { ...area, w: area.w - cartao.w - 20 }), canto: cantos[0] }
}

// Pontos inicial e final de uma ligação, recortados à volta dos dois elementos.
export function tracado(a, b) {
  const A = caixa(a), B = caixa(b), ay = A.y - A.pe, by = B.y - B.pe, dx = B.x - A.x, dy = by - ay
  const recorte = (c) => 1 / Math.sqrt((dx / (c.w / 2 + 12)) ** 2 + (dy / 38) ** 2)
  const ta = recorte(A), tb = recorte(B)
  if (!(ta + tb < 0.95)) return null
  const oy = -12
  return { x1: A.x + dx * ta, y1: ay + dy * ta + oy, x2: B.x - dx * tb, y2: by - dy * tb + oy }
}
