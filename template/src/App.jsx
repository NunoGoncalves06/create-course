import { useEffect, useRef, useState } from 'react'
import { X, Clock, ChartNoAxesColumnIncreasing, ListOrdered } from 'lucide-react'
import { toast } from 'sonner'
import { carregar, cursos } from 'virtual:cursos'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Toaster } from '@/components/ui/sonner'
import { obter, quandoNaoGuardar, useEstado, visitar } from '@/lib/estado'
import { ir, lerRota, ligacao, useHash } from '@/lib/rota'
import { ContextoIdiomaCurso, ContextoTextos, IDIOMAS, TEXTOS, useT } from '@/lib/textos'
import { Atalhos, Guia, Navegacao, Objetivos } from '@/componentes/Guia'
import { Lateral } from '@/componentes/Lateral'
import { Linha } from '@/componentes/Linha'
import { Palco } from '@/componentes/Palco'
import { Pesquisa } from '@/componentes/Pesquisa'
import { GuiaQuestionario, Questionario } from '@/componentes/Questionario'
import { Separadores, Topo } from '@/componentes/Topo'
import { Cursos, Fontes, Questionarios } from '@/componentes/Vistas'

function useCurso(id) {
  const [dados, setDados] = useState({})
  useEffect(() => {
    if (!carregar[id] || dados[id]) return
    const por = (v) => setDados((d) => ({ ...d, [id]: v }))
    carregar[id]().then((m) => por(m.default), () => por('erro'))
  }, [id, dados])
  return dados[id]
}

function Aula({ curso, aulas, aula, passo, comandos }) {
  const t = useT(), n = aula.passos.length, quiz = passo === 'questionario', pos = quiz ? n : passo, p = aula.passos[passo]
  const [ver, setVer] = useState(null)
  const ordem = curso.modulos.flatMap((m) => m.aulas), modulo = curso.modulos.find((m) => m.aulas.includes(aula.id)), seguinte = aulas[ordem[ordem.indexOf(aula.id) + 1]]
  const irPara = (i) => ir(ligacao(curso.id, aula.id, i >= n ? 'questionario' : i))
  const mover = (d) => { const i = pos + d; if (i >= 0 && i <= n) irPara(i) }
  const avancar = () => {
    if (!quiz) mover(1)
    else if (seguinte) ir(ligacao(curso.id, seguinte.id))
    else { toast.success(t.cursoTerminado); ir('#/cursos') }
  }
  comandos.mover = mover
  const rotulo = quiz ? (seguinte ? [t.aulaSeguinte, seguinte.titulo] : [null, t.terminar]) : [t.seguinte, pos === n - 1 ? t.questionario : aula.passos[pos + 1].curto]
  const anterior = pos > 0 ? () => mover(-1) : null
  return (
    <>
      <div className="flex min-w-0 flex-col gap-3 min-h-0">
        <header className="px-1.5">
          <p className="text-[14px] text-suave">{modulo.titulo}<span aria-hidden="true" className="px-2">/</span>{t.aulaDe(modulo.aulas.indexOf(aula.id) + 1, modulo.aulas.length)}</p>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h1 lang={curso.idioma} className="text-[30px] leading-[1.15] font-bold">{aula.titulo}</h1>
            <p className="flex gap-1.5"><span className="selo tom-ocre"><Clock size={14} aria-hidden="true" />{t.min(aula.minutos)}</span><span className="selo tom-verde"><ChartNoAxesColumnIncreasing size={14} aria-hidden="true" />{t.niveis[aula.nivel]}</span><span className="selo tom-roxo"><ListOrdered size={14} aria-hidden="true" />{t.passos(n)}</span></p>
          </div>
          <p lang={curso.idioma} className="mt-1 text-suave truncate" title={aula.resumo}>{aula.resumo}</p>
        </header>
        {quiz && <div className="cartao rolar min-h-0 flex-1 p-7"><Questionario curso={curso} aula={aula} ver={ver} setVer={setVer} /></div>}
        {!quiz && <div className="cartao min-h-0 flex-1 overflow-hidden bg-palco"><Palco aula={aula} passo={passo} comandos={comandos} /></div>}
        <Linha aula={aula} pos={pos} ir={irPara} />
      </div>
      <div className="flex min-w-0 flex-col gap-3 min-h-0">
        <section className="cartao flex flex-col p-4 min-h-0 flex-1" aria-label={quiz ? t.questionario : t.passo(pos + 1, n)}>
          {quiz ? <GuiaQuestionario curso={curso} aula={aula} ver={ver} setVer={setVer} /> : <Guia curso={curso} p={p} n={passo} total={n} />}
          <Navegacao anterior={anterior} seguinte={avancar} rotulo={rotulo} fim={quiz && !seguinte} className="mt-3" />
          <Atalhos />
        </section>
        <Objetivos curso={curso} aula={aula} passo={pos} />
      </div>
      <p className="sr-only" role="status">{quiz ? t.questionario : `${t.passo(pos + 1, n)}: ${p.titulo}`}</p>
    </>
  )
}

export function App() {
  const e = useEstado(), rota = lerRota(useHash()), t = TEXTOS[e.idioma]
  const [menu, setMenu] = useState(false), [pesquisa, setPesquisa] = useState(false)
  const comandos = useRef({ mover: () => {}, palco: null }).current
  // Sem curso no endereço, ou com um que não existe, volta-se ao último lugar visitado.
  const curso = cursos.find((c) => c.id === rota.curso) ?? cursos.find((c) => c.id === e.ultimo?.curso) ?? cursos[0]
  const aulas = useCurso(curso?.id), pronto = aulas && aulas !== 'erro'
  const ordem = curso?.modulos.flatMap((m) => m.aulas) ?? []
  const ultimo = e.ultimo?.curso === curso?.id ? e.ultimo : null
  const pedida = rota.vista === 'aula' && rota.curso === curso?.id && ordem.includes(rota.aula)
  const aulaId = pedida ? rota.aula : ordem.includes(ultimo?.aula) ? ultimo.aula : ordem[0]
  const aula = pronto ? aulas[aulaId] : null
  const limitar = (n) => Math.min(Math.max(0, n), aula.passos.length - 1)
  const passo = !aula ? 0 : pedida ? (rota.passo === 'questionario' ? rota.passo : limitar(rota.passo)) : ultimo?.aula === aulaId ? limitar(ultimo.passo) : 0

  useEffect(() => quandoNaoGuardar(() => toast.error(TEXTOS[obter().idioma].naoGuarda, { id: 'guardar' })), [])
  useEffect(() => {
    document.documentElement.dataset.tema = e.tema
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--fundo').trim()
  }, [e.tema])
  useEffect(() => { document.documentElement.lang = IDIOMAS.find((i) => i.id === e.idioma).lang }, [e.idioma])
  useEffect(() => {
    if (!aula || rota.vista !== 'aula') return
    if (!pedida) location.replace(ligacao(curso.id, aulaId, passo))
    else if (passo !== 'questionario') visitar(curso.id, aulaId, passo, passo === aula.passos.length - 1)
  }, [aula, rota.vista, pedida, passo, aulaId, curso])
  const nomeVista = { cursos: t.cursos, questionarios: t.questionarios, fontes: t.fontes }[rota.vista]
  useEffect(() => { document.title = [nomeVista ?? aula?.titulo, 'Sebenta'].filter(Boolean).join(' | ') }, [nomeVista, aula])

  const tecla = useRef(null)
  tecla.current = (ev) => {
    if (ev.defaultPrevented || ev.altKey) return
    const alvo = ev.target, escreve = alvo.matches?.('input:not([type=checkbox]),textarea,select')
    const sobreposto = document.querySelector('[role=dialog][data-state=open],[role=menu][data-state=open]'), ctrl = ev.ctrlKey || ev.metaKey
    if ((ctrl && ev.key.toLowerCase() === 'k') || (ev.key === '/' && !escreve && !sobreposto)) {
      ev.preventDefault()
      if (pronto && (pesquisa || !sobreposto)) setPesquisa(!pesquisa)
      return
    }
    if (ctrl || ev.shiftKey || sobreposto || escreve || rota.vista !== 'aula') return
    if (ev.key === 'ArrowRight') comandos.mover(1)
    else if (ev.key === 'ArrowLeft') comandos.mover(-1)
    else if (ev.key.toLowerCase() === 'r') comandos.palco?.repetir()
    else if (ev.key === ' ' && comandos.palco && !alvo.closest?.('button,a,summary,[role=checkbox]')) { ev.preventDefault(); comandos.palco.pausar() }
  }
  useEffect(() => { const f = (ev) => tecla.current(ev); addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])

  if (!curso) return <p className="p-10 text-center">{t.semCursos}</p>
  const doLado = { curso, aulaId: rota.vista === 'aula' ? aulaId : null }
  let conteudo
  if (rota.vista === 'cursos') conteudo = <Cursos />
  else if (aulas === 'erro') conteudo = <div role="alert" className="cartao p-8"><p>{t.erroCarregar}</p><Button className="mt-4 h-11" onClick={() => location.reload()}>{t.recarregar}</Button></div>
  else if (!pronto) conteudo = <p role="status" className="p-8 text-suave">{t.aCarregar}</p>
  else if (rota.vista === 'questionarios') conteudo = <Questionarios curso={curso} />
  else if (rota.vista === 'fontes') conteudo = <Fontes curso={curso} aulas={aulas} />
  else conteudo = <Aula key={curso.id + aulaId} curso={curso} aulas={aulas} aula={aula} passo={passo} comandos={comandos} />
  return (
    <ContextoTextos.Provider value={t}>
      <div className="flex h-dvh min-h-[600px] min-w-[960px] flex-col overflow-hidden">
        <a href="#conteudo" onClick={(ev) => { ev.preventDefault(); document.getElementById('conteudo').focus() }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-ativo focus:px-4 focus:py-2 focus:text-ativo-tinta">{t.saltar}</a>
        <Topo vista={rota.vista} cursoId={curso.id} abrirMenu={() => setMenu(true)} abrirPesquisa={pronto ? () => setPesquisa(true) : undefined} />
        <div className="grid min-w-0 min-h-0 flex-1 gap-4 p-4 secretaria:grid-cols-[250px_minmax(0,1fr)]">
          <aside className="hidden min-h-0 secretaria:block"><Lateral {...doLado} /></aside>
          <main id="conteudo" tabIndex={-1} className={`min-w-0 min-h-0 ${rota.vista === 'aula' && aula ? 'grid grid-cols-[minmax(0,1fr)_300px] gap-4' : ''}`}><ContextoIdiomaCurso value={curso?.idioma}>{conteudo}</ContextoIdiomaCurso></main>
        </div>
      </div>
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="left" showCloseButton={false} className="w-[340px] gap-3 p-3 sm:max-w-none">
          <SheetTitle className="sr-only">{t.menu}</SheetTitle><SheetDescription className="sr-only">{curso.titulo}</SheetDescription>
          <Separadores vista={rota.vista} cursoId={curso.id} aoEscolher={() => setMenu(false)} className="grid grid-cols-2 gap-1 border-b border-linha pb-3" />
          <div className="min-h-0 flex-1"><Lateral {...doLado} aoEscolher={() => setMenu(false)} fechar={<SheetClose aria-label={t.fecharMenu} className="grid size-11 shrink-0 place-items-center rounded-md border border-linha bg-cartao"><X size={18} aria-hidden="true" /></SheetClose>} /></div>
        </SheetContent>
      </Sheet>
      {pronto && <Pesquisa aberta={pesquisa} setAberta={setPesquisa} curso={curso} aulas={aulas} />}
      <Toaster theme={e.tema === 'escuro' ? 'dark' : 'light'} position="top-center" offset={{ top: 76 }} />
    </ContextoTextos.Provider>
  )
}
