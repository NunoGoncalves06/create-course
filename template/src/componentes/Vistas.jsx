import { useRef, useState } from 'react'
import { Download, Upload, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { cursos } from 'virtual:cursos'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { doCurso, juntar, lerFicheiro, mudar, obter, paraFicheiro, recomecarCurso, useEstado } from '@/lib/estado'
import { ir, ligacao } from '@/lib/rota'
import { useT } from '@/lib/textos'
import { Azulejo } from './Azulejo'
import { contar } from './Lateral'
import { Nota } from './Guia'

const Pagina = ({ titulo, intro, children }) => (
  <div className="cartao rolar h-full p-8"><div className="mx-auto max-w-[860px]">
    <h1 className="text-[32px] leading-tight font-bold">{titulo}</h1><p className="mt-1.5 max-w-[65ch] text-suave">{intro}</p>{children}
  </div></div>
)
const neutro = 'h-11 border-suave bg-cartao'
const lista = 'divide-y divide-linha border-y border-linha'

export function Cursos() {
  const t = useT(), e = useEstado(), ficheiro = useRef(null), [apagar, setApagar] = useState(null)
  const exportar = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([paraFicheiro(obter())], { type: 'application/json' }))
    a.download = `sebenta-progresso-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    toast.success(t.exportado)
  }
  const importar = async (ev) => {
    const f = ev.target.files[0]
    if (!f) return
    try { const novo = lerFicheiro(await f.text()); mudar((x) => juntar(x, novo)); toast.success(t.importado) }
    catch (erro) { toast.error(erro.message === 'json' ? t.erroJson : t.erroFormato) }
    ficheiro.current.value = '' // permite voltar a escolher o mesmo ficheiro
  }
  return (
    <Pagina titulo={t.cursos} intro={t.cursosIntro}>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="outline" className={neutro} onClick={exportar}><Download aria-hidden="true" />{t.exportar}</Button>
        <Button variant="outline" className={neutro} onClick={() => ficheiro.current.click()}><Upload aria-hidden="true" />{t.importar}</Button>
        <input ref={ficheiro} type="file" accept="application/json,.json" className="hidden" onChange={importar} />
      </div>
      <ul className={`mt-6 ${lista}`}>{cursos.map((c) => {
        const p = doCurso(e, c.id), s = contar(c, p.feitas), comecado = s.feitas > 0 || Object.keys(p.quiz).length > 0
        const r = e.recentes.find((x) => x.curso === c.id && c.resumoAulas[x.aula])
        return (
          <li key={c.id} data-curso={c.id} className="flex gap-5 py-5">
            <div className="grid size-24 shrink-0 grid-cols-2 overflow-hidden rounded-md">{[0, 1, 2, 3].map((i) => <Azulejo key={i} id={c.id} />)}</div>
            <div className="min-w-0 flex-1">
              <h2 className="text-[21px] leading-tight font-bold">{c.titulo}</h2><p className="mt-1 max-w-[65ch] leading-[1.5]">{c.descricao}</p>
              <p className="mt-2 flex flex-wrap gap-2"><span className="selo tom-verde">{t.niveis[c.nivel]}</span><span className="selo tom-roxo">{t.aulas(s.total)}</span><span className="selo tom-ocre">{t.min(Object.values(c.resumoAulas).reduce((x, a) => x + a.minutos, 0))}</span></p>
              <div className="mt-3 flex max-w-[420px] items-center gap-3"><Progress value={(s.feitas / s.total) * 100} aria-label={`${t.progresso}: ${c.titulo}`} className="h-2.5" /><span className="text-[14px] tabular-nums">{t.feitasDe(s.feitas, s.total)}</span></div>
            </div>
            <div className="flex shrink-0 flex-col gap-2">
              <Button className="h-11" onClick={() => ir(r ? ligacao(c.id, r.aula, r.passo) : ligacao(c.id, c.modulos[0].aulas[0]))}>{r ? t.continuar : t.comecar}<span className="sr-only">: {c.titulo}</span></Button>
              {comecado && <Button variant="outline" className={neutro} onClick={() => setApagar(c)}>{t.recomecar}<span className="sr-only">: {c.titulo}</span></Button>}
            </div>
          </li>
        )
      })}</ul>
      <Dialog open={!!apagar} onOpenChange={(v) => !v && setApagar(null)}>
        <DialogContent showCloseButton={false}>
          <DialogTitle>{apagar && t.recomecarT(apagar.titulo)}</DialogTitle><DialogDescription className="text-[15px]">{t.recomecarD}</DialogDescription>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline" className={neutro}>{t.cancelar}</Button></DialogClose>
            <Button className="h-11 bg-[#b3372f] text-white hover:bg-[#98221b]" onClick={() => { recomecarCurso(apagar.id); setApagar(null) }}>{t.apagar}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Pagina>
  )
}

export function Questionarios({ curso }) {
  const t = useT(), { quiz } = doCurso(useEstado(), curso.id)
  return (
    <Pagina titulo={t.questionarios} intro={t.quizIntro}>
      {curso.modulos.map((m) => (
        <section key={m.id} className={`tom-${m.cor} mt-6`}>
          <h2 className="flex items-center gap-2 text-[18px] font-bold"><span className="size-3.5 rounded-[3px] bg-[var(--t3)]" />{m.titulo}</h2>
          <ul className={`mt-2 ${lista}`}>{m.aulas.map((a) => {
            const q = quiz[a], n = q?.atual ? Object.keys(q.atual.respostas).length : 0, aMeio = n > 0 && n < q.atual.lista.length
            return (
              <li key={a} data-aula={a} className="flex min-h-14 items-center gap-3 py-2">
                <span className="flex-1 font-semibold">{curso.resumoAulas[a].titulo}</span>
                <span className="text-right text-[14px] text-suave">{q?.total ? t.melhor(q.melhor, q.total) : aMeio ? t.aMeio : t.porFazer}</span>
                <Button asChild variant="outline" className={neutro}><a href={ligacao(curso.id, a, 'questionario')}>{aMeio ? t.continuar : q?.total ? t.ver : t.comecar}<span className="sr-only">: {curso.resumoAulas[a].titulo}</span></a></Button>
              </li>
            )
          })}</ul>
        </section>
      ))}
    </Pagina>
  )
}

export function Fontes({ curso, aulas }) {
  const t = useT()
  const passos = curso.modulos.flatMap((m) => m.aulas).flatMap((id) => aulas[id].passos.map((p, i) => ({ a: aulas[id], p, i })))
  const incertos = passos.filter(({ p }) => p.incerto)
  const sitio = ({ a, p, i }) => <a href={ligacao(curso.id, a.id, i)} className="underline underline-offset-2 hover:text-[var(--azul-c)]">{a.titulo}: {p.titulo}</a>
  return (
    <Pagina titulo={t.fontes} intro={t.fontesIntro}>
      <ul className={`mt-6 ${lista}`}>{curso.fontes.map((f) => {
        const onde = passos.filter(({ p }) => p.fontes.includes(f.id))
        return (
          <li key={f.id} className="py-4">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="text-[17px] leading-snug font-semibold">{f.url ? <a href={f.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-[var(--azul-c)]">{f.titulo}<ExternalLink size={14} className="ml-1.5 inline" aria-hidden="true" /><span className="sr-only"> ({t.novaJanela})</span></a> : f.titulo}</h2>
                <p className="text-[14.5px] text-suave">{f.autor}{f.consultada && `, ${t.consultada(f.consultada)}`}</p>
              </div>
              <span className={`selo tom-${f.tipo === 'fornecida' ? 'azul' : 'verde'}`}>{t[f.tipo]}</span>
            </div>
            {onde.length > 0 && <details className="mt-1 text-[14.5px]"><summary className="min-h-8 cursor-pointer py-1 font-semibold">{t.citadaEm(onde.length)}</summary><ul className="space-y-1 pl-4">{onde.map((x) => <li key={x.a.id + x.i}>{sitio(x)}</li>)}</ul></details>}
          </li>
        )
      })}</ul>
      {incertos.length > 0 && <section className="mt-8"><h2 className="text-[21px] font-bold">{t.incertos}</h2>{incertos.map((x) => <div key={x.a.id + x.i} className="mt-3">{sitio(x)}<Nota tipo="incerto" texto={x.p.incerto} /></div>)}</section>}
    </Pagina>
  )
}
