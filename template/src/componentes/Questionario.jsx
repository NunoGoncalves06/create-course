import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Check, X, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { acabou, acertou, baralhar, doCurso, guardarTentativa, novaTentativa, pontos, responder, tentativaAtual, useEstado } from '@/lib/estado'
import { useT } from '@/lib/textos'
import { Azulejo } from './Azulejo'
import { Rico } from './Texto'

const Marca = ({ certo }) => {
  const t = useT(), I = certo ? Check : X
  return <span role="img" aria-label={certo ? t.certo : t.errado} className={`grid size-6 shrink-0 place-items-center rounded-full text-white ${certo ? 'bg-[#2c7a43]' : 'bg-[#b3372f]'}`}><I size={15} strokeWidth={3.2} aria-hidden="true" /></span>
}

function Ordenar({ q, ordem, setOrdem }) {
  const t = useT()
  const trocar = (i, d) => { const o = [...ordem]; [o[i], o[i + d]] = [o[i + d], o[i]]; setOrdem(o) }
  const botao = 'grid size-11 shrink-0 place-items-center rounded-md border border-linha hover:bg-accent disabled:opacity-30'
  return (
    <ol className="space-y-2">{ordem.map((k, i) => (
      <li key={k} data-item={k} className="flex items-center gap-2 rounded-lg border border-suave bg-cartao p-2 pl-4">
        <span className="mr-1 font-titulo font-bold tabular-nums">{i + 1}</span><span className="flex-1"><Rico>{q.itens[k].texto}</Rico></span>
        <button type="button" className={botao} disabled={i === 0} aria-label={t.subir(q.itens[k].texto)} onClick={() => trocar(i, -1)}><ArrowUp size={18} aria-hidden="true" /></button>
        <button type="button" className={botao} disabled={i === ordem.length - 1} aria-label={t.descer(q.itens[k].texto)} onClick={() => trocar(i, 1)}><ArrowDown size={18} aria-hidden="true" /></button>
      </li>
    ))}</ol>
  )
}

function Corrigida({ q, r }) {
  const t = useT()
  if (q.tipo === 'ordenar') return (
    <div>
      <p className="mb-2 font-semibold">{t.ordemCerta}</p>
      <ol className="space-y-2">{q.itens.map((x, i) => {
        const ok = r[i] === i
        return <li key={i} data-estado={ok ? 'certa' : 'errada'} className={`tom-${ok ? 'verde' : 'vermelho'} flex gap-3 rounded-lg bg-[var(--tf)] p-3`}><Marca certo={ok} /><span><strong>{i + 1}. <Rico>{x.texto}</Rico></strong><span className="block text-[14.5px]"><Rico>{x.porque}</Rico></span></span></li>
      })}</ol>
    </div>
  )
  return (
    <ul className="space-y-2">{q.opcoes.map((o, i) => {
      const minha = r.includes(i), tom = o.certa ? 'verde' : minha ? 'vermelho' : 'cinza'
      return (
        <li key={i} data-estado={o.certa ? 'certa' : minha ? 'errada' : 'neutra'} className={`tom-${tom} flex gap-3 rounded-lg border p-3 ${tom === 'cinza' ? 'border-linha' : 'border-transparent bg-[var(--tf)]'}`}>
          {tom === 'cinza' ? <span className="size-6 shrink-0" /> : <Marca certo={o.certa} />}
          <span className="min-w-0">
            <strong className="font-semibold"><Rico>{o.texto}</Rico></strong>
            {(o.certa || minha) && <span className="tom-texto ml-2 text-[13px] font-semibold">{[o.certa && t.respostaCerta, minha && t.tuaResposta].filter(Boolean).join(', ')}</span>}
            <span className="mt-0.5 block text-[14.5px] leading-[1.5]"><Rico>{o.porque}</Rico></span>
          </span>
        </li>
      )
    })}</ul>
  )
}

function Pergunta({ q, i, resposta, aoResponder, aoSeguir, ultima, posicao, total }) {
  const t = useT(), tit = useRef(null)
  const [escolha, setEscolha] = useState(() => (q.tipo === 'ordenar' ? baralhar(q.itens.length, i) : []))
  const feita = !!resposta, ok = feita && acertou(q, resposta)
  useEffect(() => { tit.current?.focus({ preventScroll: true }) }, [])
  const opcao = 'flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-suave bg-cartao px-4 py-2.5 hover:bg-accent has-data-[state=checked]:border-[var(--azul-3)] has-data-[state=checked]:bg-[var(--azul-f)]'
  return (
    <form className="mx-auto w-full max-w-[680px]" onSubmit={(e) => { e.preventDefault(); if (feita) aoSeguir(); else aoResponder(escolha) }}>
      <p className="text-[14px] text-suave">{t.pergunta(posicao, total)}</p>
      <h2 ref={tit} tabIndex={-1} id="pergunta" className="mt-1 text-[22px] leading-[1.25] font-bold"><Rico>{q.pergunta}</Rico></h2>
      <div aria-live="polite" className="mt-1 mb-4 min-h-7">
        {feita
          ? <p data-testid="veredito" className={`tom-${ok ? 'verde' : 'vermelho'} tom-texto flex items-center gap-2 text-[17px] font-bold`}><Marca certo={ok} />{ok ? t.certo : t.errado}</p>
          : <p className="text-suave">{t[{ unica: 'escolheUma', multipla: 'escolheVarias', ordenar: 'ordena' }[q.tipo]]}</p>}
      </div>
      {feita && <Corrigida q={q} r={resposta} />}
      {!feita && q.tipo === 'ordenar' && <Ordenar q={q} ordem={escolha} setOrdem={setEscolha} />}
      {!feita && q.tipo === 'unica' && (
        <RadioGroup aria-labelledby="pergunta" value={escolha.length ? String(escolha[0]) : ''} onValueChange={(v) => setEscolha([Number(v)])} className="gap-2">
          {q.opcoes.map((o, k) => <label key={k} className={opcao}><RadioGroupItem value={String(k)} className="size-5" /><span><Rico>{o.texto}</Rico></span></label>)}
        </RadioGroup>
      )}
      {!feita && q.tipo === 'multipla' && (
        <div role="group" aria-labelledby="pergunta" className="grid gap-2">
          {q.opcoes.map((o, k) => <label key={k} className={opcao}><Checkbox checked={escolha.includes(k)} onCheckedChange={(v) => setEscolha(v ? [...escolha, k] : escolha.filter((x) => x !== k))} className="size-5" /><span><Rico>{o.texto}</Rico></span></label>)}
        </div>
      )}
      <Button type="submit" disabled={!escolha.length && !feita} className="mt-5 h-11 px-6 text-[15px] hover:bg-[var(--primario-forte)]">{!feita ? t.verificar : ultima ? t.verResultado : t.perguntaSeguinte}</Button>
    </form>
  )
}

// ver: null segue a primeira pergunta por responder, um índice mostra essa pergunta, 'fim' mostra o resultado.
export function Questionario({ curso, aula, ver, setVer }) {
  const t = useT(), nota = doCurso(useEstado(), curso.id).quiz[aula.id]
  const tent = tentativaAtual(curso.id, aula), qs = aula.questionario, completa = acabou(tent)
  const atual = ver ?? tent.lista.find((i) => !tent.respostas[i])
  const comecar = (lista, treino) => { guardarTentativa(curso.id, aula.id, novaTentativa(qs.length, lista, treino)); setVer(null) }
  if (atual !== undefined && atual !== 'fim') {
    const pos = tent.lista.indexOf(atual), seguinte = tent.lista[pos + 1]
    return (
      <Pergunta key={`${atual}-${tent.treino}`} q={qs[atual]} i={atual} resposta={tent.respostas[atual]} posicao={pos + 1} total={tent.lista.length} ultima={completa && seguinte === undefined}
        aoResponder={(r) => { setVer(atual); responder(curso.id, aula, atual, r) }} aoSeguir={() => setVer(completa ? seguinte ?? 'fim' : null)} />
    )
  }
  const erradas = tent.lista.filter((i) => !acertou(qs[i], tent.respostas[i]))
  return (
    <section className="mx-auto w-full max-w-[560px] text-center" aria-label={t.resultado}>
      <div className="mx-auto grid w-fit grid-cols-2 overflow-hidden rounded-md">{[0, 1, 2, 3].map((i) => <Azulejo key={i} id={curso.id} className="size-16" />)}</div>
      <h2 className="mt-4 text-[34px] leading-tight font-bold" data-testid="nota">{t.pontuacao(pontos(qs, tent), tent.lista.length)}</h2>
      <p className="mt-1 text-suave">{tent.treino ? t.treino : nota?.total && `${t.melhor(nota.melhor, nota.total)} (${t.tentativas(nota.tentativas)})`}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {erradas.length > 0 && <Button className="h-11" onClick={() => comecar(erradas, true)}><RotateCcw aria-hidden="true" />{t.soErradas}</Button>}
        <Button variant="outline" className="h-11 border-suave bg-cartao" onClick={() => comecar()}>{t.repetir}</Button>
      </div>
    </section>
  )
}

// Painel da direita no questionário: estado de cada pergunta; as respondidas abrem-se para rever.
export function GuiaQuestionario({ curso, aula, ver, setVer }) {
  const t = useT(), nota = doCurso(useEstado(), curso.id).quiz[aula.id]
  const tent = tentativaAtual(curso.id, aula), feitas = tent.lista.filter((i) => tent.respostas[i]).length
  return (
    <>
      <header className="mb-2 flex items-center justify-between"><span className="text-[14px] text-suave tabular-nums">{feitas} / {tent.lista.length}</span><span className="selo tom-azul">{t.questionario}</span></header>
      <div className="rolar min-h-0 flex-1">
        <h2 className="mb-2 text-[21px] leading-[1.2] font-bold">{acabou(tent) ? t.rever : t.questionario}</h2>
        <p className="leading-[1.6]">{t.quizTexto}</p>
        {nota?.total && <p className="mt-2 font-semibold">{t.melhor(nota.melhor, nota.total)}</p>}
        <ol className="mt-3 space-y-1">{tent.lista.map((i, k) => {
          const r = tent.respostas[i]
          return (
            <li key={i}>
              <button type="button" disabled={!r} aria-current={ver === i ? 'true' : undefined} onClick={() => setVer(i)} className="flex min-h-11 w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left leading-snug enabled:hover:bg-accent disabled:text-suave aria-[current=true]:bg-accent">
                {r ? <Marca certo={acertou(aula.questionario[i], r)} /> : <span className="grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] border-suave text-[13px] font-semibold">{k + 1}</span>}
                <span className="line-clamp-2 text-[14.5px]"><Rico>{aula.questionario[i].pergunta}</Rico></span>
              </button>
            </li>
          )
        })}</ol>
      </div>
    </>
  )
}
