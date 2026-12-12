import { useEffect, useState } from 'react'
import { ChevronDown, Folder, FolderOpen, FileText, CircleCheck } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Progress } from '@/components/ui/progress'
import { doCurso, mudar, useEstado } from '@/lib/estado'
import { ligacao } from '@/lib/rota'
import { useT } from '@/lib/textos'
import { Azulejo } from './Azulejo'
import { Caixinha } from './Guia'

export const contar = (curso, feitas) => { const aulas = curso.modulos.flatMap((m) => m.aulas); return { total: aulas.length, feitas: aulas.filter((a) => feitas[a]).length } }
const numero = (i) => String(i + 1).padStart(2, '0')

export function Lateral({ curso, aulaId, aoEscolher, fechar }) {
  const t = useT(), e = useEstado(), { feitas, quiz } = doCurso(e, curso.id), soma = contar(curso, feitas)
  const moduloAtual = curso.modulos.find((m) => m.aulas.includes(aulaId))?.id
  const [aberto, setAberto] = useState(moduloAtual ?? curso.modulos[0].id)
  useEffect(() => { if (moduloAtual) setAberto(moduloAtual) }, [moduloAtual, aulaId])
  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex items-center gap-2.5 px-2 pt-1"><Azulejo id={curso.id} className="size-8 shrink-0 rounded" /><div className="min-w-0 flex-1"><p className="truncate font-titulo leading-tight font-semibold">{curso.titulo}</p><p className="text-[13px] text-suave">{t.aulas(soma.total)}</p></div>{fechar}</div>
      <nav aria-label={curso.titulo} className="rolar min-h-0 flex-1 pr-1">
        {curso.modulos.map((m, i) => {
          const dentro = m.aulas.filter((a) => feitas[a]).length, abre = aberto === m.id, P = abre ? FolderOpen : Folder
          return (
            <Collapsible key={m.id} open={abre} onOpenChange={(v) => setAberto(v ? m.id : null)} className={`tom-${m.cor}`}>
              <CollapsibleTrigger className="flex min-h-9 w-full items-center gap-2 rounded-md px-1.5 py-1 text-left font-semibold hover:bg-accent">
                <ChevronDown size={16} aria-hidden="true" className={`shrink-0 transition-transform ${abre ? '' : '-rotate-90'}`} /><P size={19} aria-hidden="true" className="shrink-0" fill="var(--t2)" stroke="var(--tc)" />
                <span className="flex-1 leading-tight">{numero(i)}. {m.titulo}</span><span className="text-[13px] font-normal text-suave tabular-nums">{t.feitasDe(dentro, m.aulas.length)}</span>
              </CollapsibleTrigger>
              <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                <ul className="mb-2 ml-[13px] border-l-2 border-linha py-0.5 pl-2.5">{m.aulas.map((a) => {
                  const q = quiz[a], atual = a === aulaId
                  return <li key={a}><a href={ligacao(curso.id, a)} onClick={aoEscolher} aria-current={atual ? 'page' : undefined} className={`flex min-h-8 items-center gap-2 rounded-md px-2 py-1 leading-tight ${atual ? 'bg-ativo font-semibold text-ativo-tinta' : 'hover:bg-accent'}`}>
                    {feitas[a] ? <CircleCheck size={16} role="img" aria-hidden={false} aria-label={t.concluida} className={`shrink-0 ${atual ? '' : 'text-[var(--verde-c)]'}`} /> : <FileText size={16} aria-hidden="true" className="shrink-0 opacity-60" />}
                    <span className="flex-1">{curso.resumoAulas[a].titulo}</span>{q?.total && <span className="text-[12.5px] tabular-nums" title={t.melhor(q.melhor, q.total)}><span className="sr-only">{t.melhor(q.melhor, q.total)}</span><span aria-hidden="true">{q.melhor}/{q.total}</span></span>}</a></li>
                })}</ul>
              </CollapsibleContent>
            </Collapsible>
          )
        })}
      </nav>
      <Collapsible open={e.progressoAberto} onOpenChange={(v) => mudar(() => ({ progressoAberto: v }))} className="cartao shrink-0">
        <CollapsibleTrigger className="flex min-h-11 w-full items-center gap-2 px-3.5 py-2"><span className="titulo-menor flex-1 text-left">{t.progresso}</span><span className="tabular-nums">{soma.feitas} / {soma.total}</span><ChevronDown size={16} aria-hidden="true" className={`transition-transform ${e.progressoAberto ? '' : '-rotate-90'}`} /></CollapsibleTrigger>
        <CollapsibleContent className="px-3.5 pb-3"><Progress value={(soma.feitas / soma.total) * 100} aria-label={t.progresso} className="mb-2.5 h-2.5" />
          <ul className="rolar max-h-56 space-y-1 text-[14px]">{curso.modulos.map((m) => { const f = m.aulas.filter((a) => feitas[a]).length; return <li key={m.id} className="flex gap-2"><Caixinha ok={f === m.aulas.length} /><span className="flex-1">{m.titulo}</span><span className="text-suave tabular-nums">{t.feitasDe(f, m.aulas.length)}</span></li> })}</ul>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
