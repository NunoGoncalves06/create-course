// Testa a aplicação com os cursos que estiverem em cursos/, sejam quais forem.
import { readFileSync } from 'node:fs'
import { expect, test as base } from '@playwright/test'
import { lerCursos } from '../schema/ler.js'

const cursos = lerCursos().map(({ curso, aulas }) => ({ ...curso, aulas, ordem: curso.modulos.flatMap((m) => m.aulas) }))
if (!cursos.length) throw new Error('There are no courses in cursos/ to test.')
const C = cursos[0], A = C.aulas[C.ordem[0]], N = A.passos.length
const aulaUrl = (c, a, p = 1) => `/#/${c.id}/${a.id}/${p}`
const simples = (s) => s.replace(/[*`]/g, '')

// Todos os testes falham se aparecer um erro ou aviso na consola.
const test = base.extend({
  page: async ({ page }, usar) => {
    const erros = []
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && erros.push(m.text()))
    page.on('pageerror', (e) => erros.push(e.message))
    await usar(page)
    expect(erros).toEqual([])
  },
})

const guia = (p) => p.locator('main section.cartao').first()
const titulo = (p) => guia(p).getByRole('heading', { level: 2 }).first()
const seguinte = (p) => p.getByRole('button', { name: /^(Seguinte|Próxima aula|Terminar curso)/ })
const anterior = (p) => p.getByRole('button', { name: 'Anterior' })
const noPasso = (p, a, i) => expect(titulo(p)).toHaveText(simples(a.passos[i].titulo))
const guardado = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('sebenta:v1')))

async function responder(page, q, certa) {
  const form = page.locator('form')
  await expect(form.getByRole('heading')).toHaveText(simples(q.pergunta))
  if (q.tipo === 'ordenar') {
    // A ordem inicial nunca vem resolvida: para errar basta não mexer.
    if (certa) for (let alvo = 0; alvo < q.itens.length; alvo++) {
      const ordem = () => form.locator('[data-item]').evaluateAll((l) => l.map((x) => Number(x.dataset.item)))
      for (let i = (await ordem()).indexOf(alvo); i > alvo; i--) await form.locator(`[data-item="${alvo}"] button`).first().click()
    }
  } else {
    const certas = q.opcoes.flatMap((o, i) => (o.certa ? [i] : [])), erradas = q.opcoes.flatMap((o, i) => (o.certa ? [] : [i]))
    for (const i of certa ? certas : erradas.length ? erradas.slice(0, 1) : certas.slice(0, 1)) await form.getByRole(q.tipo === 'unica' ? 'radio' : 'checkbox').nth(i).click()
  }
  await form.getByRole('button', { name: 'Verificar' }).click()
  await expect(page.getByTestId('veredito')).toContainText(certa ? 'Certo' : 'Ainda não')
}
const continuar = (p) => p.getByRole('button', { name: /Pergunta seguinte|Ver resultado/ }).click()
async function fazerQuiz(page, aula, erradas = []) {
  for (const [i, q] of aula.questionario.entries()) { await responder(page, q, !erradas.includes(i)); await continuar(page) }
}

test.describe('computador', () => {
  for (const c of cursos) test(`percorre todas as aulas e passos: ${c.id}`, async ({ page }) => {
    test.setTimeout(30_000 + c.ordem.length * 15_000)
    await page.goto(aulaUrl(c, c.aulas[c.ordem[0]]))
    for (const [k, id] of c.ordem.entries()) {
      const a = c.aulas[id]
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(a.titulo)
      await expect(anterior(page)).toBeDisabled()
      for (const [i, p] of a.passos.entries()) {
        await noPasso(page, a, i)
        await expect(guia(page).locator('[data-tipo]')).toHaveAttribute('data-tipo', p.tipo)
        await expect(page.getByTestId('cartao')).toHaveCount(p.cartao ? 1 : 0)
        await seguinte(page).click()
      }
      await expect(page).toHaveURL(new RegExp(`${id}/questionario$`))
      if (k === c.ordem.length - 1) await expect(seguinte(page)).toHaveText('Terminar curso')
      await seguinte(page).click()
    }
    await expect(page).toHaveURL(/#\/cursos$/)
    await expect(page.locator(`[data-curso="${c.id}"]`)).toContainText(`${c.ordem.length}/${c.ordem.length}`)
  })

  test('navega com os botões, a linha e as setas, sem sair da aula', async ({ page }) => {
    await page.goto(aulaUrl(C, A)); await noPasso(page, A, 0)
    await page.keyboard.press('ArrowLeft'); await noPasso(page, A, 0)
    await page.keyboard.press('ArrowRight'); await noPasso(page, A, 1)
    await anterior(page).click(); await noPasso(page, A, 0)
    const linha = page.getByRole('navigation', { name: 'Nesta aula' })
    await linha.getByRole('button').nth(3).click(); await noPasso(page, A, 3)
    await expect(linha.locator('[aria-current=step]')).toHaveAttribute('aria-label', `4. ${A.passos[3].curto}`)
    await page.goBack(); await noPasso(page, A, 0)
    await linha.getByRole('button').last().click(); await expect(page.locator('form')).toBeVisible()
    await page.keyboard.press('ArrowRight'); await expect(page).toHaveURL(/questionario$/)
    await page.keyboard.press('ArrowLeft'); await noPasso(page, A, N - 1)
  })

  test('os objetivos ficam marcados quando se chega ao passo', async ({ page }) => {
    const feitos = (n) => A.objetivos.filter((o) => o.passo <= n).length, marcas = page.locator('li[data-feito=true]')
    await page.goto(aulaUrl(C, A)); await expect(marcas).toHaveCount(feitos(1))
    await page.goto(aulaUrl(C, A, N)); await expect(marcas).toHaveCount(feitos(N))
  })

  test('painel lateral: recolhe, expande, mostra a aula ativa e as concluídas', async ({ page }) => {
    await page.goto(aulaUrl(C, A))
    const lado = page.getByRole('navigation', { name: C.titulo }), modulos = lado.getByRole('button')
    await expect(modulos).toHaveCount(C.modulos.length)
    await expect(modulos.first()).toHaveAttribute('aria-expanded', 'true')
    await expect(lado.locator('[aria-current=page]')).toContainText(A.titulo)
    if (C.modulos.length > 1) { // só um módulo aberto de cada vez
      await modulos.nth(1).click(); await expect(modulos.nth(1)).toHaveAttribute('aria-expanded', 'true'); await expect(modulos.first()).toHaveAttribute('aria-expanded', 'false')
      const outra = C.aulas[C.modulos[1].aulas[0]]
      await lado.getByRole('link', { name: outra.titulo }).click(); await expect(page.getByRole('heading', { level: 1 })).toHaveText(outra.titulo)
      await modulos.first().click()
    }
    await modulos.first().click(); await expect(modulos.first()).toHaveAttribute('aria-expanded', 'false')
    await page.goto(aulaUrl(C, A, N)); await modulos.first().click({ trial: true })
    await expect(lado.getByRole('link', { name: A.titulo }).getByRole('img', { name: 'concluída' })).toBeVisible()
    await expect(modulos.first()).toContainText(`1/${C.modulos[0].aulas.length}`)
  })

  test('painel de progresso abre, conta e lembra-se de que ficou aberto', async ({ page }) => {
    await page.goto(aulaUrl(C, A, N))
    const b = page.getByRole('button', { name: /^Progresso/ })
    await expect(b).toContainText(`1 / ${C.ordem.length}`)
    await b.click(); await expect(page.getByRole('progressbar', { name: 'Progresso' })).toBeVisible()
    await page.reload(); await expect(page.getByRole('progressbar', { name: 'Progresso' })).toBeVisible()
  })

  test('os separadores do topo e o logótipo abrem cada vista', async ({ page }) => {
    await page.goto(aulaUrl(C, A, 2)); await noPasso(page, A, 1)
    const topo = page.getByRole('navigation', { name: 'Secções' })
    for (const nome of ['Questionários', 'Cursos', 'Fontes']) {
      await topo.getByRole('link', { name: nome }).click()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(nome)
      await expect(topo.locator('[aria-current=page]')).toHaveText(nome)
    }
    for (const f of C.fontes) if (f.url) await expect(page.getByRole('link', { name: f.titulo })).toHaveAttribute('href', f.url)
    await topo.getByRole('link', { name: 'Aprender' }).click(); await noPasso(page, A, 1)
    await topo.getByRole('link', { name: 'Cursos' }).click()
    await page.getByRole('link', { name: 'Sebenta, voltar à última aula' }).click(); await noPasso(page, A, 1)
  })

  test('tema e idioma mudam e ficam guardados', async ({ page }) => {
    await page.goto(aulaUrl(C, A))
    const tema = () => page.evaluate(() => document.documentElement.dataset.tema)
    await page.getByRole('button', { name: 'Mudar para o tema escuro' }).click(); expect(await tema()).toBe('escuro')
    await page.reload(); await expect(page.getByRole('button', { name: 'Mudar para o tema claro' })).toBeVisible(); expect(await tema()).toBe('escuro')
    await page.getByRole('button', { name: /Idioma da interface/ }).click(); await page.getByRole('menuitemradio', { name: 'English' }).click()
    await expect(page.getByRole('button', { name: 'Back' })).toBeVisible()
    await page.reload(); await expect(page.getByRole('button', { name: 'Back' })).toBeVisible(); await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })

  for (const [locale, botao, nivel] of [['pt-BR', 'Anterior', A.nivel], ['en-US', 'Back', { Iniciante: 'Beginner', Intermédio: 'Intermediate', Avançado: 'Advanced' }[A.nivel]], ['fr-FR', 'Back']])
    test(`sem escolha guardada, a interface segue a língua do browser: ${locale}`, async ({ browser, baseURL }) => {
      const p = await browser.newPage({ locale, baseURL }); await p.goto(aulaUrl(C, A))
      await expect(p.getByRole('button', { name: botao })).toBeVisible(); if (nivel) await expect(p.locator('header').getByText(nivel, { exact: true })).toBeVisible(); await expect(p.locator('h1')).toHaveAttribute('lang', C.idioma); await expect(p.locator('main [role=region] p span[lang]').first()).toHaveAttribute('lang', C.idioma); await p.close()
    })

  test('pesquisa: botão, atalhos, resultados, recentes e sem resultados', async ({ page }) => {
    await page.goto(aulaUrl(C, A, 3)); await noPasso(page, A, 2)
    const campo = page.getByRole('combobox')
    await page.getByRole('button', { name: 'Pesquisar no curso' }).click(); await expect(campo).toBeFocused()
    await expect(page.getByRole('option').first()).toContainText('Continuar no passo 3')
    await page.keyboard.press('Escape'); await expect(campo).toBeHidden()
    await page.keyboard.press('/'); await expect(campo).toBeFocused(); await page.keyboard.press('Escape')
    await page.keyboard.press('Control+k'); await expect(campo).toBeFocused()
    // sem acentos e em maiúsculas tem de encontrar na mesma
    const alvo = A.passos[1]
    await campo.fill(simples(alvo.titulo).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase())
    const r = page.getByRole('option').filter({ hasText: simples(alvo.titulo) }).first()
    await expect(r.locator('mark').first()).toBeVisible()
    await page.keyboard.press('Enter'); await expect(campo).toBeHidden(); await noPasso(page, A, 1)
    await page.keyboard.press('Control+k'); await campo.fill('zzqxw'); await expect(page.getByText('Nada encontrado para “zzqxw”')).toBeVisible()
    if (C.pesquisas.length) { await page.getByRole('button', { name: C.pesquisas[0], exact: true }).click(); await expect(page.getByRole('option').first()).toBeVisible() }
  })

  test('todas as sugestões de pesquisa dão resultados', async ({ page }) => {
    for (const c of cursos) {
      await page.goto(aulaUrl(c, c.aulas[c.ordem[0]])); await page.getByRole('button', { name: 'Pesquisar no curso' }).click()
      for (const s of c.pesquisas) { await page.getByRole('combobox').fill(s); await expect(page.getByRole('option').first(), s).toBeVisible() }
      await page.keyboard.press('Escape')
    }
  })

  test('palco: repetir, pausar, aproximar, arrastar e ajustar', async ({ page }) => {
    const i = A.passos.findIndex((_, n) => n > 0)
    await page.goto(aulaUrl(C, A, i + 1))
    const palco = page.getByTestId('palco'), svg = palco.locator('svg[role=img]'), parado = () => svg.evaluate((s) => s.animationsPaused()), tempo = () => svg.evaluate((s) => s.getCurrentTime())
    await expect(svg.locator('[data-elemento]').first()).toBeVisible()
    await expect.poll(tempo).toBeGreaterThan(0.6); const antes = await tempo()
    await palco.getByRole('button', { name: 'Repetir' }).click(); expect(await tempo()).toBeLessThan(antes)
    await palco.getByRole('button', { name: 'Pausar' }).click(); expect(await parado()).toBe(true)
    await page.locator('body').click({ position: { x: 5, y: 400 } }); await page.keyboard.press(' '); await expect.poll(parado).toBe(false)
    await page.keyboard.press(' '); await expect.poll(parado).toBe(true)
    await page.keyboard.press('r'); expect(await tempo()).toBeLessThan(0.1)
    const c = await palco.boundingBox(), cam = () => svg.locator('.camara').getAttribute('style')
    const inicio = await cam()
    await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await page.mouse.wheel(0, -300); expect(await cam()).toBe(inicio) // sem Ctrl não aproxima
    await page.keyboard.down('Control'); await page.mouse.wheel(0, -300); await page.keyboard.up('Control')
    const ajustar = palco.getByRole('button', { name: 'Ajustar' }); await expect(ajustar).toBeVisible()
    const perto = await cam(); await page.mouse.down(); await page.mouse.move(c.x + 100, c.y + 200, { steps: 4 }); await page.mouse.up(); expect(await cam()).not.toBe(perto)
    await ajustar.click(); await expect(ajustar).toBeHidden(); expect(await cam()).toBe(inicio)
  })

  for (const tipo of ['unica', 'multipla', 'ordenar']) test(`pergunta "${tipo}": certa e errada, com explicação de cada resposta`, async ({ page }) => {
    const onde = cursos.flatMap((c) => c.ordem.flatMap((a) => c.aulas[a].questionario.map((q, i) => ({ c, a: c.aulas[a], q, i })))).find((x) => x.q.tipo === tipo)
    test.skip(!onde, `nenhum curso tem perguntas do tipo ${tipo}`)
    const { c, a, q, i } = onde
    for (const certa of [true, false]) {
      await page.goto(aulaUrl(c, a, 'questionario'))
      for (const antes of a.questionario.slice(0, i)) { await responder(page, antes, true); await continuar(page) }
      await responder(page, q, certa)
      for (const x of q.opcoes ?? q.itens) await expect(page.locator('form')).toContainText(simples(x.porque))
      await (certa ? expect(page.locator('form [data-estado=errada]')) : expect(page.locator('form [data-estado=errada]')).not).toHaveCount(0)
      await page.evaluate(() => localStorage.clear()); await page.reload()
    }
  })

  test('pontuação, repetir as erradas e repetir tudo', async ({ page }) => {
    const t = A.questionario.length
    await page.goto(aulaUrl(C, A, 'questionario'))
    await fazerQuiz(page, A, [0])
    await expect(page.getByTestId('nota')).toHaveText(`${t - 1} de ${t} certas`)
    await expect(page.getByText(`Melhor nota: ${t - 1} de ${t} (1 tentativa)`)).toBeVisible()
    await page.getByRole('button', { name: 'Repetir as erradas' }).click()
    await responder(page, A.questionario[0], true); await continuar(page)
    await expect(page.getByTestId('nota')).toHaveText('1 de 1 certas')
    expect((await guardado(page)).cursos[C.id].quiz[A.id]).toMatchObject({ melhor: t - 1, tentativas: 1 }) // treino não conta
    await page.getByRole('button', { name: 'Repetir tudo' }).click()
    await fazerQuiz(page, A)
    await expect(page.getByTestId('nota')).toHaveText(`${t} de ${t} certas`)
    await expect(page.getByRole('button', { name: 'Repetir as erradas' })).toHaveCount(0)
    await expect(page.getByText(`Melhor nota: ${t} de ${t} (2 tentativas)`)).toBeVisible()
    await page.getByRole('navigation', { name: 'Secções' }).getByRole('link', { name: 'Questionários' }).click()
    await expect(page.locator(`[data-aula="${A.id}"]`)).toContainText(`Melhor nota: ${t} de ${t}`)
  })

  test('questionário só com o teclado, e rever respostas', async ({ page }) => {
    const onde = cursos.flatMap((c) => c.ordem.map((a) => ({ c, a: c.aulas[a] }))).find((x) => x.a.questionario[0].tipo === 'unica')
    test.skip(!onde, 'nenhuma aula começa com uma pergunta de escolha única')
    await page.goto(aulaUrl(onde.c, onde.a, 'questionario'))
    await expect(page.locator('#pergunta')).toBeFocused()
    await page.keyboard.press('Tab'); await page.keyboard.press(' '); await page.keyboard.press('ArrowDown', { delay: 80 })
    await expect(page.getByRole('radio').nth(1)).toBeChecked(); await expect(page).toHaveURL(/questionario$/)
    await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await expect(page.getByTestId('veredito')).toBeVisible()
    await page.keyboard.press('Enter'); await expect(page.locator('#pergunta')).toHaveText(simples(onde.a.questionario[1].pergunta))
    await guia(page).getByRole('button', { name: simples(onde.a.questionario[0].pergunta) }).click(); await expect(page.getByTestId('veredito')).toBeVisible()
  })

  test('o progresso sobrevive a recarregar, mesmo a meio de um questionário', async ({ page }) => {
    await page.goto(aulaUrl(C, A, N)); await noPasso(page, A, N - 1)
    await page.goto(aulaUrl(C, A, 'questionario')); await responder(page, A.questionario[0], true); await continuar(page)
    await page.reload(); await expect(page.locator('form').getByRole('heading')).toHaveText(simples(A.questionario[1].pergunta))
    await page.goto('/'); await noPasso(page, A, N - 1) // volta ao último passo visto
    await expect(page.getByRole('navigation', { name: C.titulo }).getByRole('img', { name: 'concluída' })).toHaveCount(1)
  })

  test('exporta, recomeça e importa o progresso; recusa ficheiros errados', async ({ page }) => {
    await page.goto(aulaUrl(C, A, N)); await noPasso(page, A, N - 1); await page.goto('/#/cursos')
    const cartao = page.locator(`[data-curso="${C.id}"]`), feito = `1/${C.ordem.length}`
    await expect(cartao).toContainText(feito)
    const descarga = page.waitForEvent('download'); await page.getByRole('button', { name: 'Exportar progresso' }).click()
    const ficheiro = await (await descarga).path(); expect(JSON.parse(readFileSync(ficheiro, 'utf8')).formato).toBe('sebenta-progresso')
    await cartao.getByRole('button', { name: /^Recomeçar/ }).click(); await page.getByRole('button', { name: 'Cancelar' }).click(); await expect(cartao).toContainText(feito)
    await cartao.getByRole('button', { name: /^Recomeçar/ }).click(); await page.getByRole('button', { name: 'Apagar progresso' }).click(); await expect(cartao).toContainText(`0/${C.ordem.length}`)
    const entrada = page.locator('input[type=file]'), mau = (buffer) => entrada.setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(buffer) })
    await mau('{'); await expect(page.getByText('Esse ficheiro não é JSON válido')).toBeVisible()
    await mau('{"a":1}'); await expect(page.getByText('Esse ficheiro não é um progresso da Sebenta')).toBeVisible()
    await entrada.setInputFiles({ name: 'p.json', mimeType: 'application/json', buffer: readFileSync(ficheiro) }); await expect(cartao).toContainText(feito)
    await page.reload(); await expect(cartao).toContainText(feito)
  })

  test('cada curso abre a sua primeira aula', async ({ page }) => {
    for (const c of cursos) {
      await page.goto('/#/cursos'); await page.locator(`[data-curso="${c.id}"]`).getByRole('button', { name: /^(Começar|Continuar)/ }).click()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(c.aulas[c.ordem[0]].titulo)
      await expect(page.getByRole('navigation', { name: c.titulo })).toBeVisible()
    }
  })

  test('endereços inválidos e dados estragados não partem a aplicação', async ({ page }) => {
    for (const h of ['#/nao/existe/9', `#/${C.id}/nao-existe`, '#/%E0%A4%A']) { await page.goto('/' + h); await expect(page.getByRole('heading', { level: 1 })).toHaveText(A.titulo) }
    await page.goto(aulaUrl(C, A, 999)); await noPasso(page, A, N - 1)
    for (const lixo of ['{', '[]', '{"cursos":{"x":5},"recentes":{},"ultimo":1}']) {
      await page.goto('/'); await page.evaluate((v) => localStorage.setItem('sebenta:v1', v), lixo); await page.reload()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(A.titulo)
    }
  })

  test('a ligação "Saltar para o conteúdo" funciona com o teclado', async ({ page }) => {
    await page.goto(aulaUrl(C, A)); await noPasso(page, A, 0)
    await page.keyboard.press('Tab'); await expect(page.getByRole('link', { name: 'Saltar para o conteúdo' })).toBeFocused()
    await page.keyboard.press('Enter'); await expect(page.locator('#conteudo')).toBeFocused()
  })
})

test.describe('janela mais estreita', () => {
  test.use({ viewport: { width: 1024, height: 700 } })
  test('menu: abre, navega e fecha', async ({ page }) => {
    await page.goto(aulaUrl(C, A)); await noPasso(page, A, 0)
    const menu = page.getByRole('dialog', { name: 'Menu do curso' }), abrir = () => page.getByRole('button', { name: 'Abrir o menu do curso' }).click()
    await abrir(); await expect(menu.getByRole('navigation', { name: C.titulo })).toBeVisible(); await menu.getByRole('button', { name: 'Fechar o menu do curso' }).click(); await expect(menu).toBeHidden()
    await abrir(); await page.keyboard.press('Escape'); await expect(menu).toBeHidden()
    const outra = C.aulas[C.modulos[0].aulas.at(-1)]
    await abrir(); await menu.getByRole('link', { name: outra.titulo }).click(); await expect(menu).toBeHidden(); await expect(page.getByRole('heading', { level: 1 })).toHaveText(outra.titulo)
    await abrir(); await menu.getByRole('link', { name: 'Questionários' }).click(); await expect(page.getByRole('heading', { level: 1 })).toHaveText('Questionários')
  })

  test('nenhuma vista obriga a deslizar para o lado', async ({ page }) => {
    const vistas = ['/#/cursos', ...cursos.flatMap((c) => [`/#/${c.id}/questionarios`, `/#/${c.id}/fontes`, ...c.ordem.flatMap((a) => [1, 'questionario'].map((p) => aulaUrl(c, c.aulas[a], p)))])]
    for (const v of vistas) { await page.goto(v); await expect(page.getByRole('heading', { level: 1 })).toBeVisible(); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), v).toBeLessThanOrEqual(0) }
  })
})
