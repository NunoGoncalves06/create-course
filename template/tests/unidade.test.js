import { expect, test } from 'vitest'
import { iconesUsados, validarCurso } from '../schema/curso.js'
import { lerCursos } from '../schema/ler.js'
import { FORMAS, arrumar, caixa, camara, estadoDaCena, rotulosQueCabem, tracado } from '../src/lib/cena.js'
import { acabou, acertou, baralhar, juntar, lerFicheiro, limpar, novaTentativa, paraFicheiro, pontos } from '../src/lib/estado.js'
import { lerRota, ligacao } from '../src/lib/rota.js'
import { FORMAS_DESENHADAS } from '../src/componentes/Formas.jsx'

const passo = (tipo, mais) => ({ curto: 'Passo', tipo, titulo: 'Um título', texto: ['Texto.'], fontes: ['f'], ...mais })
const opcoes = (certa) => [0, 1, 2].map((i) => ({ texto: `Opção ${i}`, certa: i === certa, porque: 'Porque sim.' }))
const bom = () => ({
  curso: { id: 'teste', titulo: 'Teste', descricao: 'Um curso.', nivel: 'Iniciante', icone: 'leaf', atualizado: '2026-01-01', modulos: [{ id: 'm', titulo: 'M', cor: 'azul', aulas: ['a'] }], fontes: [{ id: 'f', titulo: 'F', autor: 'Eu', tipo: 'fornecida' }] },
  aulas: { a: {
    id: 'a', titulo: 'A', resumo: 'R', minutos: 5, nivel: 'Iniciante', objetivos: [1, 2, 3].map((passo) => ({ texto: 'O', passo })), indicadores: [{ id: 'i', rotulo: 'I', icone: 'sun' }],
    cena: { elementos: { x: { forma: 'bloco', em: [20, 60] }, y: { forma: 'casa', em: [80, 60], rotulo: 'casa' } }, ligacoes: { l: { de: 'x', para: 'y' } } },
    passos: [passo('contexto', { cena: { mostra: ['x'] }, indicadores: { i: { valor: '1' } } }), passo('exemplo', { cena: { mostra: ['y', 'l'] } }), passo('ideia', { cena: { altera: { x: { tom: 'verde' } } } }), passo('ideia', { cena: { esconde: ['y'] } }), passo('resumo')],
    questionario: [{ tipo: 'unica', pergunta: '?', opcoes: opcoes(0) }, { tipo: 'multipla', pergunta: '?', opcoes: opcoes(1) }, { tipo: 'ordenar', pergunta: '?', itens: [0, 1, 2].map((i) => ({ texto: `${i}`, porque: 'P' })) }],
  } },
})

test('os cursos desta pasta são válidos', () => { for (const c of lerCursos()) expect(c.erros, c.pasta).toEqual([]) })
test('um curso bem feito passa sem erros nem avisos', () => { const r = validarCurso(bom()); expect(r.erros).toEqual([]); expect(r.avisos).toEqual([]) })

test.each([
  ['campo desconhecido', (d) => { d.aulas.a.titlo = 'x' }, /titlo/],
  ['campo em falta', (d) => { delete d.curso.titulo }, /titulo/],
  ['ícone inventado', (d) => { d.curso.icone = 'nao-existe-mesmo' }, /nao-existe-mesmo/],
  ['ícone com caminho', (d) => { d.curso.icone = '../../vite' }, /ícone/],
  ['duas respostas certas', (d) => { d.aulas.a.questionario[0].opcoes[1].certa = true }, /exatamente uma/],
  ['nenhuma resposta certa', (d) => { d.aulas.a.questionario[1].opcoes[1].certa = false }, /pelo menos uma/],
  ['opção sem explicação', (d) => { delete d.aulas.a.questionario[0].opcoes[2].porque }, /opcoes\[2\]\.porque/],
  ['fonte que não existe', (d) => { d.aulas.a.passos[0].fontes = ['g'] }, /"g" não existe/],
  ['fonte verificada sem url', (d) => { d.curso.fontes[0].tipo = 'verificada' }, /precisa de url/],
  ['url perigoso', (d) => { d.curso.fontes[0].url = 'javascript:alert(1)' }, /fontes\[0\]\.url/],
  ['ligação para o vazio', (d) => { d.aulas.a.cena.ligacoes.l.para = 'z' }, /"z" não existe/],
  ['elemento inexistente num passo', (d) => { d.aulas.a.passos[0].cena.mostra = ['z'] }, /"z" não existe na cena/],
  ['objetivo fora da aula', (d) => { d.aulas.a.objetivos[0].passo = 9 }, /só tem 5 passos/],
  ['sem exemplo', (d) => { d.aulas.a.passos[1].tipo = 'ideia' }, /"exemplo"/],
  ['sem resumo no fim', (d) => { d.aulas.a.passos[4].tipo = 'ideia' }, /"resumo"/],
  ['aula sem ficheiro', (d) => { d.curso.modulos[0].aulas.push('b') }, /falta o ficheiro b\.json/],
  ['ficheiro fora dos módulos', (d) => { d.aulas.b = { ...d.aulas.a, id: 'b' } }, /não está em nenhum módulo/],
  ['id reservado', (d) => { d.curso.id = 'cursos' }, /reservado/],
  ['cartão com dois formatos', (d) => { d.aulas.a.passos[0].cartao = { titulo: 'C', icone: 'sun', linhas: [{ texto: 'a' }], barras: [{ rotulo: 'a', valor: 1 }, { rotulo: 'b', valor: 2 }] } }, /só um dos três/],
])('rejeita: %s', (_, estraga, esperado) => { const d = bom(); estraga(d); expect(validarCurso(d).erros.join('\n')).toMatch(esperado) })

test('avisa quando dois elementos se sobrepõem', () => { const d = bom(); d.aulas.a.cena.elementos.y.em = [24, 60]; expect(validarCurso(d).avisos.join()).toMatch(/sobrepõem-se/) })
test('avisa quando o rótulo de uma ligação tapa um elemento', () => { const d = bom(); d.aulas.a.cena.elementos.y.em = [42, 60]; d.aulas.a.cena.ligacoes.l.rotulo = 'um rótulo comprido'; expect(validarCurso(d).avisos.join()).toMatch(/rótulo da ligação "l" tapa/) })
test('ícones usados', () => expect(iconesUsados(bom())).toEqual(['leaf', 'sun']))
test('todas as formas do esquema têm desenho', () => expect([...FORMAS_DESENHADAS].sort()).toEqual(Object.keys(FORMAS).sort()))

test('a cena acumula, altera e esconde', () => {
  const { aulas: { a } } = validarCurso(bom()), ids = (n) => estadoDaCena(a, n).elementos.map((e) => e.id)
  expect([ids(0), ids(1), ids(3)]).toEqual([['x'], ['x', 'y'], ['x']])
  expect(estadoDaCena(a, 2).elementos[0]).toMatchObject({ tom: 'verde', forma: 'bloco' })
  expect(estadoDaCena(a, 1).ligacoes).toHaveLength(1)
  expect(estadoDaCena(a, 3).ligacoes).toHaveLength(0) // sem uma das pontas, a ligação não se desenha
  expect(estadoDaCena(a, 4).indicadores).toEqual({ i: { valor: '1' } })
})
test('a câmara mantém tudo dentro da área e o cartão não tapa nada', () => {
  const els = [{ forma: 'bloco', em: [0, 20], rotulo: 'um' }, { forma: 'edificio', em: [100, 100], rotulo: 'outro' }], area = { x: 10, y: 20, w: 500, h: 300 }
  const cabe = (c, a) => els.map((e) => caixa(e, c.k)).forEach((b) => {
    expect(b.x1 * c.s + c.x).toBeGreaterThanOrEqual(a.x - 0.5); expect(b.x2 * c.s + c.x).toBeLessThanOrEqual(a.x + a.w + 0.5)
    expect(b.y1 * c.s + c.y).toBeGreaterThanOrEqual(a.y - 0.5); expect(b.y2 * c.s + c.y).toBeLessThanOrEqual(a.y + a.h + 0.5)
  })
  cabe(camara(els, area), area)
  const { cam, canto } = arrumar(els, area, { w: 180, h: 100 })
  cabe(cam, area)
  for (const e of els) { const b = caixa(e, cam.k); expect(b.x1 * cam.s + cam.x < canto.x + 180 && b.x2 * cam.s + cam.x > canto.x && b.y1 * cam.s + cam.y < canto.y + 100 && b.y2 * cam.s + cam.y > canto.y).toBe(false) }
})
test('elementos colados não desenham ligação', () => expect(tracado({ forma: 'bloco', em: [50, 50] }, { forma: 'bloco', em: [52, 50] })).toBeNull())

test('correção das três perguntas', () => {
  const [u, m, o] = bom().aulas.a.questionario
  m.opcoes[2].certa = true
  expect([acertou(u, [0]), acertou(u, [1]), acertou(m, [2, 1]), acertou(m, [1]), acertou(m, [0, 1, 2]), acertou(o, [0, 1, 2]), acertou(o, [1, 0, 2])]).toEqual([true, false, true, false, false, true, false])
  const t = { ...novaTentativa(3), respostas: { 0: [0], 1: [1], 2: [0, 1, 2] } }
  expect([pontos([u, m, o], t), acabou(t), acabou(novaTentativa(3))]).toEqual([2, true, false])
})
test('a ordem inicial nunca vem resolvida', () => { for (let n = 3; n <= 6; n++) for (let s = 0; s < 10; s++) { const b = baralhar(n, s); expect([...b].sort()).toEqual(Array.from({ length: n }, (_, i) => i)); expect(b.every((v, i) => v === i)).toBe(false) } })

const comProgresso = (melhor, feitas = {}) => limpar({ cursos: { c: { feitas, quiz: { a: { melhor, total: 4, tentativas: 1 } } } } })
test('exportar e importar devolve o mesmo progresso', () => { const e = comProgresso(3, { a: '2026-01-01T00:00:00.000Z' }); expect(lerFicheiro(paraFicheiro(e)).cursos).toEqual(e.cursos) })
test('importar junta sem perder a melhor nota nem aulas feitas', () => {
  const r = juntar(comProgresso(4, { a: '2026-01-01' }), comProgresso(2, { b: '2026-01-02' })).cursos.c
  expect(r.quiz.a.melhor).toBe(4); expect(Object.keys(r.feitas).sort()).toEqual(['a', 'b'])
  expect(juntar(comProgresso(1), comProgresso(3)).cursos.c.quiz.a.melhor).toBe(3)
})
test('recusa ficheiros estranhos e limpa dados estragados', () => {
  expect(() => lerFicheiro('{')).toThrow('json'); expect(() => lerFicheiro('{"a":1}')).toThrow('formato')
  const r = limpar({ tema: 7, recentes: 'x', ultimo: { curso: '<b>' }, cursos: { c: { feitas: { a: 1 }, quiz: { a: { melhor: 9, total: 4 } } }, __proto__: null, 'A B': {} } })
  expect(r).toMatchObject({ tema: 'claro', recentes: [], ultimo: null, cursos: { c: { feitas: {}, quiz: {} } } }); expect(Object.keys(r.cursos)).toEqual(['c'])
})
test('endereços', () => {
  expect(lerRota(ligacao('c', 'a', 2))).toEqual({ vista: 'aula', curso: 'c', aula: 'a', passo: 2 })
  expect(lerRota(ligacao('c', 'a', 'questionario')).passo).toBe('questionario')
  expect(lerRota('#/c/a/lixo').passo).toBe(0); expect(lerRota('#/c/fontes').vista).toBe('fontes'); expect(lerRota('#/%E0%A4%A').vista).toBe('aula')
})

test('em ecrãs pequenos o rótulo de uma ligação sai quando taparia um elemento', () => {
  const el = (id, x) => ({ id, forma: 'bloco', em: [x, 50], rotulo: id })
  const cena = { elementos: [el('a', 20), el('b', 55)], ligacoes: [{ id: 'l', de: 'a', para: 'b', rotulo: 'um rótulo longo' }] }
  expect(rotulosQueCabem(cena, 1)).toHaveLength(1)
  expect(rotulosQueCabem(cena, 3)).toHaveLength(0)
})
