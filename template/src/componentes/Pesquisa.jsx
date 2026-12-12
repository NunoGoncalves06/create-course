import { useMemo, useState } from 'react'
import { CornerDownLeft, FileText } from 'lucide-react'
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { doCurso, useEstado } from '@/lib/estado'
import { ir, ligacao } from '@/lib/rota'
import { useT } from '@/lib/textos'
import { TOM_TIPO } from './Guia'
import { simples, textoDoPasso } from './Texto'

const MAX = 25
// Letra a letra, para as posições coincidirem com as do texto original.
export const normal = (s) => Array.from(s, (c) => c.normalize('NFD')[0].toLowerCase()[0]).join('')

export function procurar(curso, aulas, q) {
  const termos = normal(q).split(/\s+/).filter(Boolean)
  if (!termos.length) return { aulas: [], passos: [], totalPassos: 0 }
  const nota = (titulo, corpo) => { const a = normal(titulo), b = a + ' ' + normal(corpo); return termos.every((t) => b.includes(t)) ? 1 + termos.filter((t) => a.includes(t)).length : 0 }
  const la = [], lp = []
  for (const id of curso.modulos.flatMap((m) => m.aulas)) {
    const a = aulas[id], n = nota(a.titulo, a.resumo)
    if (n) la.push({ n, a })
    a.passos.forEach((p, i) => { const corpo = textoDoPasso(p), k = nota(p.titulo, corpo); if (k) lp.push({ n: k, a, p, i, corpo }) })
  }
  const por = (x, y) => y.n - x.n
  return { termos, aulas: la.sort(por), passos: lp.sort(por).slice(0, MAX), totalPassos: lp.length }
}

function Marcado({ texto, termos = [], corta }) {
  let t = [...texto].join('')
  if (corta) { const pos = Math.min(...termos.map((x) => normal(t).indexOf(x)).filter((i) => i >= 0), Infinity); if (pos !== Infinity && pos > 60) t = '…' + t.slice(t.indexOf(' ', pos - 45) + 1) }
  const n = normal(t), partes = []
  let i = 0
  while (i < t.length) {
    const prox = termos.map((x) => [n.indexOf(x, i), x.length]).filter(([p]) => p >= 0).sort((a, b) => a[0] - b[0] || b[1] - a[1])[0]
    if (!prox) { partes.push(t.slice(i)); break }
    partes.push(t.slice(i, prox[0]), <mark key={prox[0]} className="rounded-sm bg-ativo text-ativo-tinta">{t.slice(prox[0], prox[0] + prox[1])}</mark>); i = prox[0] + prox[1]
  }
  return partes
}

export function Pesquisa({ aberta, setAberta, curso, aulas }) {
  const t = useT(), e = useEstado(), [q, setQ] = useState(''), { feitas } = doCurso(e, curso.id)
  const r = useMemo(() => procurar(curso, aulas, q), [curso, aulas, q]), vazia = !q.trim()
  const fechar = (v) => { setAberta(v); if (!v) setQ('') }
  const abrir = (h) => { fechar(false); ir(h) }
  const recentes = e.recentes.filter((x) => x.curso === curso.id && aulas[x.aula]?.passos[x.passo]).slice(0, 3)
  const moduloDe = (id) => curso.modulos.find((m) => m.aulas.includes(id))
  const item = 'items-start gap-3 rounded-md px-3 py-2.5 text-[15px] data-[selected=true]:bg-[var(--azul-f)]'
  const aulaItem = (a, chave, sub, h) => <CommandItem key={chave} value={chave} onSelect={() => abrir(h)} className={item}><span className={`tom-${moduloDe(a.id).cor} mt-0.5`}><FileText className="size-5" style={{ color: 'var(--tc)' }} /></span><span className="min-w-0 flex-1"><strong className="block font-titulo font-semibold"><Marcado texto={a.titulo} termos={r.termos} /></strong><span className="block text-[14px] text-suave">{sub ?? <Marcado texto={a.resumo} termos={r.termos} />}</span></span><span className="text-[13px] whitespace-nowrap text-suave">{t.passos(a.passos.length)}</span></CommandItem>
  const total = r.aulas.length + r.totalPassos
  const cabeca = (x, y) => <span className="flex justify-between text-[13.5px] font-semibold text-suave"><span>{x}</span><span className="font-normal">{y}</span></span>
  return (
    <Dialog open={aberta} onOpenChange={fechar}>
      <DialogContent showCloseButton={false} className="top-[8vh] flex max-h-[min(680px,84dvh)] translate-y-0 flex-col gap-0 overflow-hidden p-0 sm:max-w-[660px]">
        <DialogTitle className="sr-only">{t.pesquisar}</DialogTitle><DialogDescription className="sr-only">{t.pesquisarCurto}</DialogDescription>
        <Command shouldFilter={false} loop vimBindings={false} className="min-h-0 bg-cartao **:data-[slot=command-input-wrapper]:h-14 **:data-[slot=command-input-wrapper]:pr-24">
          <CommandInput value={q} onValueChange={setQ} placeholder={t.pesquisarCurto} className="h-14 text-[16px]" />
          <div className="absolute top-3.5 right-3 flex items-center gap-2">{q && <button type="button" onClick={() => setQ('')} className="h-7 rounded border border-linha px-2 text-[13px] font-semibold hover:bg-accent">{t.limparPesquisa}</button>}<button type="button" aria-label={t.fechar} onClick={() => fechar(false)} className="tecla h-7 px-2">Esc</button></div>
          <CommandList className={`rolar max-h-none min-h-0 flex-1 p-1.5 ${!vazia && !total ? 'hidden' : ''}`}>
            {vazia && recentes.length > 0 && <CommandGroup heading={t.recentes}>{recentes.map((x) => aulaItem(aulas[x.aula], `r-${x.aula}`, t.continuarNo(x.passo + 1, aulas[x.aula].passos[x.passo].titulo), ligacao(curso.id, x.aula, x.passo)))}</CommandGroup>}
            {vazia && curso.modulos.map((m, i) => <CommandGroup key={m.id} heading={cabeca(`${i + 1}. ${m.titulo}`, `${t.feitasDe(m.aulas.filter((a) => feitas[a]).length, m.aulas.length)}`)}>{m.aulas.map((a) => aulaItem(aulas[a], a, null, ligacao(curso.id, a)))}</CommandGroup>)}
            {r.aulas.length > 0 && <CommandGroup heading={cabeca(t.aulasT, r.aulas.length)}>{r.aulas.map(({ a }) => aulaItem(a, a.id, null, ligacao(curso.id, a.id)))}</CommandGroup>}
            {r.passos.length > 0 && <CommandGroup heading={cabeca(t.passosT, r.totalPassos > MAX ? t.primeiros(MAX, r.totalPassos) : r.totalPassos)}>{r.passos.map(({ a, p, i, corpo }) => <CommandItem key={`${a.id}-${i}`} value={`${a.id}-${i}`} onSelect={() => abrir(ligacao(curso.id, a.id, i))} className={item}><span className={`tom-${TOM_TIPO[p.tipo]} tom-fundo mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[13px] font-bold`}>{i + 1}</span><span className="min-w-0 flex-1"><strong className="block font-titulo font-semibold"><Marcado texto={simples(p.titulo)} termos={r.termos} /></strong><span className="block text-[13px] text-suave">{t.passoDe(a.titulo, i + 1, a.passos.length)}</span><span className="line-clamp-2 text-[14px]"><Marcado texto={corpo} termos={r.termos} corta /></span></span><span className={`selo tom-${TOM_TIPO[p.tipo]} max-sm:hidden`}>{t.tipos[p.tipo]}</span></CommandItem>)}</CommandGroup>}
          </CommandList>
          {!vazia && !total && <div className="flex-1 px-4 py-10 text-center"><p className="font-titulo text-[18px] font-semibold">{t.nadaEncontrado(q)}</p><p className="mt-1 text-suave">{t.experimenta}</p><div className="mt-4 flex flex-wrap justify-center gap-2">{curso.pesquisas.map((s) => <button key={s} type="button" onClick={() => setQ(s)} className="min-h-9 rounded-md border border-suave px-3 font-semibold hover:bg-accent">{s}</button>)}</div></div>}
          <div className="flex items-center gap-1.5 border-t border-linha px-3.5 py-2 text-[13px] text-suave"><span className="hidden items-center gap-1.5 sm:flex"><kbd className="tecla">↑</kbd><kbd className="tecla">↓</kbd>{t.mover}<kbd className="tecla ml-2"><CornerDownLeft size={12} /></kbd>{t.abrir}<kbd className="tecla ml-2">Esc</kbd>{t.fechar}</span><span className="ml-auto" role="status">{vazia ? `${t.aulas(Object.keys(aulas).length)}, ${t.passos(Object.values(aulas).reduce((s, a) => s + a.passos.length, 0))}` : t.resultados(total)}</span></div>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
