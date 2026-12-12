import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { RotateCcw, Pause, Play, ScanSearch } from 'lucide-react'
import { estadoDaCena, arrumar, caixa, comIcone, rotulosQueCabem, tracado, larguraTexto } from '@/lib/cena'
import { useT } from '@/lib/textos'
import { Forma } from './Formas'
import { Icone } from './Icone'

const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function Cartao({ cartao: c, className = '', ...p }) {
  const max = c.barras && Math.max(...c.barras.map((b) => b.valor), 1)
  return (
    <figure {...p} className={`rounded-lg border-2 border-[var(--azul-3)] bg-cartao p-3 text-[13.5px] ${className}`}>
      <figcaption className="mb-1.5 flex items-center gap-2 border-b border-linha pb-1.5 font-titulo font-semibold"><Icone nome={c.icone} size={16} />{c.titulo}</figcaption>
      {c.linhas && <ul className="space-y-0.5">{c.linhas.map((l, i) => <li key={i} className={l.tom ? `tom-${l.tom} tom-fundo rounded px-1.5 font-semibold` : 'px-1.5'}>{l.texto}</li>)}</ul>}
      {c.tabela && <table className="w-full"><tbody>{c.tabela.map((l, i) => <tr key={i} className="border-linha not-first:border-t"><th scope="row" className="py-1 pr-4 text-left font-normal"><span className="flex items-center gap-2"><Icone nome={l.icone} size={14} className="shrink-0" />{l.rotulo}</span></th><td className={`tom-${l.tom} py-1 text-right`}><span className="tom-fundo inline-block rounded px-2 font-semibold whitespace-nowrap">{l.valor}</span></td></tr>)}</tbody></table>}
      {c.barras && <ul className="grid grid-cols-[auto_1fr_auto] gap-x-2 gap-y-1">{c.barras.map((b, i) => <li key={i} className={`tom-${b.tom ?? 'azul'} col-span-3 grid grid-cols-subgrid items-center`}><span>{b.rotulo}</span><span className="h-3 rounded-sm bg-secondary"><span className="block h-full rounded-sm bg-[var(--t3)]" style={{ width: `${(b.valor / max) * 100}%` }} /></span><span className="min-w-8 text-right font-semibold tabular-nums">{b.texto ?? b.valor}</span></li>)}</ul>}
    </figure>
  )
}

function Pilula({ texto, icone: pedido, k = 1, tom, y = 0 }) {
  const icone = comIcone(k) && pedido
  const w = larguraTexto(texto, icone)
  return (
    <g transform={`scale(${k}) translate(0 ${y})`} className={tom && `tom-${tom}`}>
      <rect x={-w / 2} y="0" width={w} height="26" rx="7" fill={tom ? 'var(--tf)' : 'var(--cartao)'} stroke={tom ? 'var(--tc)' : 'var(--suave)'} strokeWidth="1.2" />
      {icone && <Icone nome={icone} x={-w / 2 + 9} y={5.5} width={15} height={15} strokeWidth={2.4} color={tom ? 'var(--tc)' : 'var(--tinta)'} />}
      <text x={icone ? 10 : 0} y="13.5" textAnchor="middle" dominantBaseline="central" fontSize="14" fontWeight="600" fill={tom ? 'var(--tc)' : 'var(--tinta)'}>{texto}</text>
    </g>
  )
}

function Ligacao({ l, els, k }) {
  const t = tracado(els[l.de], els[l.para])
  if (!t) return null
  const ida = `M${t.x1} ${t.y1}L${t.x2} ${t.y2}`, volta = `M${t.x2} ${t.y2}L${t.x1} ${t.y1}`, dur = Math.max(1.8, Math.hypot(t.x2 - t.x1, t.y2 - t.y1) / 90)
  const ponta = (x, y, dx, dy) => { const a = (Math.atan2(dy, dx) * 180) / Math.PI; return <path d="M0 0L-12 -6V6Z" transform={`translate(${x} ${y}) rotate(${a})`} fill="var(--lig)" /> }
  return (
    <g data-ligacao={l.id} data-novo={l.novo || undefined} className={`surge-linha tom-${l.tom}`} style={{ '--lig': l.tom === 'cinza' ? 'var(--suave)' : 'var(--t3)' }}>
      <path d={ida} stroke="var(--lig)" strokeWidth={l.novo ? 3.4 : 2.4} strokeDasharray={l.tracejada ? '7 6' : undefined} fill="none" />
      {ponta(t.x2, t.y2, t.x2 - t.x1, t.y2 - t.y1)}{l.ambos && ponta(t.x1, t.y1, t.x1 - t.x2, t.y1 - t.y2)}
      {l.fluxo && [0, 0.5].map((f) => (
        <g key={f} className={`tom-${l.fluxo.tom}`} data-fluxo>
          <animateMotion dur={`${dur}s`} begin={`${-f * dur}s`} repeatCount="indefinite" path={l.fluxo.inverso ? volta : ida} />
          <g transform={`scale(${Math.min(k, 1.7)})`}>
            <circle r="13" fill="var(--t2)" stroke="var(--traco)" strokeWidth="1.8" />
            {l.fluxo.icone && <Icone nome={l.fluxo.icone} x={-8} y={-8} width={16} height={16} strokeWidth={2.4} color="var(--traco)" />}
            {l.fluxo.texto && <text textAnchor="middle" dominantBaseline="central" fontSize={l.fluxo.texto.length > 2 ? 9.5 : 12} fontWeight="700" fill="var(--traco)">{l.fluxo.texto}</text>}
          </g>
        </g>
      ))}
    </g>
  )
}

const Ferramenta = ({ icone: I, children, ...p }) => (
  <button type="button" {...p} className={`flex h-9 items-center justify-center gap-1.5 rounded-md border border-suave bg-cartao px-2.5 text-[13.5px] font-semibold hover:bg-accent`}>
    <I size={16} aria-hidden="true" /><span className="sr-only secretaria:not-sr-only">{children}</span>
  </button>
)

// comandos: recebe { repetir, pausar } para os atalhos de teclado
export function Palco({ aula, passo, comandos }) {
  const t = useT(), caixaRef = useRef(null), svgRef = useRef(null), cartaoRef = useRef(null), arrasto = useRef(null)
  const [tam, setTam] = useState(null), [tamCartao, setTamCartao] = useState(null)
  const [pausado, setPausado] = useState(calmo), [zoom, setZoom] = useState({ k: 1, x: 0, y: 0 }), [aArrastar, setAArrastar] = useState(false)
  const p = aula.passos[passo], cena = useMemo(() => estadoDaCena(aula, passo), [aula, passo])
  const cartao = p.cartao

  useLayoutEffect(() => {
    const o = new ResizeObserver(([e]) => setTam({ w: e.contentRect.width, h: e.contentRect.height }))
    o.observe(caixaRef.current)
    return () => o.disconnect()
  }, [])
  useLayoutEffect(() => { setTamCartao(cartao ? { w: cartaoRef.current.offsetWidth, h: cartaoRef.current.offsetHeight } : null) }, [cartao, tam])
  useEffect(() => { const s = svgRef.current; if (pausado) s.pauseAnimations(); else s.unpauseAnimations() }, [pausado])

  const repetir = () => {
    svgRef.current.setCurrentTime(0)
    if (!calmo()) for (const el of svgRef.current.querySelectorAll('[data-novo]')) el.animate([{ opacity: 0, translate: '0 -14px' }, { opacity: 1, translate: '0 0' }], { duration: 600, easing: 'cubic-bezier(.2,.9,.3,1.15)' })
  }
  useEffect(() => { comandos.palco = { repetir, pausar: () => setPausado((v) => !v) }; return () => { comandos.palco = null } })

  // Ctrl + roda aproxima no ponto do rato. Tem de ser um listener não passivo para impedir o zoom da página.
  useEffect(() => {
    const el = caixaRef.current
    const f = (e) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const r = el.getBoundingClientRect(), mx = e.clientX - r.x, my = e.clientY - r.y
      setZoom((z) => { const k = Math.min(4, Math.max(1, z.k * Math.exp(-e.deltaY / 400))); return k === 1 ? { k: 1, x: 0, y: 0 } : { k, x: mx - ((mx - z.x) * k) / z.k, y: my - ((my - z.y) * k) / z.k } })
    }
    el.addEventListener('wheel', f, { passive: false })
    return () => el.removeEventListener('wheel', f)
  }, [])

  const baixo = (e) => { if (e.button || zoom.k === 1 || e.target.closest('button')) return; arrasto.current = { x: e.clientX, y: e.clientY, z: zoom }; e.currentTarget.setPointerCapture(e.pointerId); setAArrastar(true) }
  const move = (e) => { const i = arrasto.current; if (i) setZoom({ ...i.z, x: i.z.x + e.clientX - i.x, y: i.z.y + e.clientY - i.y }) }
  const cima = () => { arrasto.current = null; setAArrastar(false) }

  const inds = aula.indicadores, topo = inds.length ? 74 : 56
  const area = tam && { x: 22, y: topo, w: tam.w - 44, h: tam.h - topo - 52 }
  const { cam, canto } = area ? arrumar(cena.elementos, area, cartao && tamCartao) : {}
  const trans = cam && `translate(${cam.x * zoom.k + zoom.x}px, ${cam.y * zoom.k + zoom.y}px) scale(${cam.s * zoom.k})`
  const els = Object.fromEntries(cena.elementos.map((e) => [e.id, e]))
  const porFundo = [...cena.elementos].sort((a, b) => a.em[1] - b.em[1])
  const pos = (e) => { const c = caixa(e); return { transform: `translate(${c.x}px, ${c.y}px)` } }

  const ferramentas = (
    <>
      {zoom.k > 1 && <Ferramenta icone={ScanSearch} onClick={() => setZoom({ k: 1, x: 0, y: 0 })}>{t.ajustar}</Ferramenta>}
      <Ferramenta icone={RotateCcw} onClick={repetir}>{t.repetirPasso}</Ferramenta>
      <Ferramenta icone={pausado ? Play : Pause} onClick={() => setPausado(!pausado)}>{pausado ? t.retomar : t.pausar}</Ferramenta>
    </>
  )

  return (
    <div ref={caixaRef} data-testid="palco" className={`relative h-full min-h-0 overflow-hidden ${aArrastar ? 'a-arrastar cursor-grabbing' : zoom.k > 1 ? 'cursor-grab' : ''}`} onPointerDown={baixo} onPointerMove={move} onPointerUp={cima} onPointerCancel={cima}>
      {cam && (
        <svg className="chao absolute inset-0 size-full" aria-hidden="true">
          <defs><pattern id="ladrilhos" width="104" height="60" patternUnits="userSpaceOnUse"><path d="M52 0L104 30L52 60L0 30Z" fill="none" stroke="var(--linha)" strokeWidth="1.2" /><path d="M52 22L66 30L52 38L38 30Z" fill="var(--azul-f)" /><path d="M0 -8L14 0L0 8L-14 0ZM104 -8L118 0L104 8L90 0ZM0 52L14 60L0 68L-14 60ZM104 52L118 60L104 68L90 60Z" fill="var(--azul-f)" /></pattern></defs>
          <g className="camara" style={{ transform: trans }}><rect x="-4000" y="-3000" width="9000" height="7000" fill="url(#ladrilhos)" /></g>
        </svg>
      )}
      <svg ref={svgRef} className="absolute inset-0 size-full select-none" role="img" aria-label={`${t.diagrama}: ${cena.elementos.map((e) => [e.rotulo ?? e.texto, e.etiqueta?.texto].filter(Boolean).join(', ')).filter(Boolean).join('; ')}`}>
        {cam && (
          <g className="camara" style={{ transform: trans }}>
            {porFundo.map((e) => { const c = caixa(e), r = c.w / 2 + 12; return <g key={e.id} className="mover" style={pos(e)}><g transform={`translate(0 ${-c.pe})`}><ellipse cx="6" cy="4" rx={c.w / 2 + 2} ry={c.w / 5} fill="var(--tinta)" opacity=".1" />{e.novo && <path d={`M0 ${-r * 0.5}L${r} 0L0 ${r * 0.5}L${-r} 0Z`} fill="none" stroke="var(--ocre-3)" strokeWidth="3" strokeLinejoin="round" strokeDasharray="2 7" strokeLinecap="round" />}</g></g> })}
            {cena.ligacoes.map((l) => <Ligacao key={l.id} l={l} els={els} k={cam.k} />)}
            {porFundo.map((e) => <g key={e.id} className="mover" style={pos(e)}><g data-elemento={e.id} data-novo={e.novo || undefined} className="surge"><g className={`tom-${e.tom}`} transform={`translate(0 ${-caixa(e).pe}) scale(${e.escala ?? 1})`}><Forma {...e} /></g></g></g>)}
            {porFundo.map((e) => <g key={e.id} className="mover" style={pos(e)}>{e.rotulo && <g transform="translate(0 14)"><g className="surge"><Pilula texto={e.rotulo} icone={e.icone} k={cam.k} /></g></g>}{e.etiqueta && <g transform={`translate(0 ${-caixa(e).h})`}><Pilula {...e.etiqueta} k={cam.k} y={-30} /></g>}</g>)}
            {rotulosQueCabem(cena, cam.k).map((l) => <g key={l.id} transform={`translate(${l.x} ${l.y})`}><Pilula texto={l.rotulo} k={cam.k} tom={l.tom} /></g>)}
          </g>
        )}
      </svg>

      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        {inds.length > 0 && <dl className="rolar pointer-events-auto flex min-w-0 gap-2 pb-1" tabIndex={0}>{inds.map((i) => {
          const v = cena.indicadores[i.id]
          return <div key={i.id} data-indicador={i.id} className={`shrink-0 rounded-md border border-linha bg-cartao px-2.5 py-1.5 ${v?.tom ? `tom-${v.tom} border-l-4 border-l-[var(--t3)]` : ''}`}><dt className="flex items-center gap-1.5 text-[12px] text-suave"><Icone nome={i.icone} size={13} />{i.rotulo}</dt><dd className={`font-titulo text-[16px] leading-5 font-semibold ${v?.tom ? 'tom-texto' : ''}`}>{v?.valor ?? '–'}</dd></div>
        })}</dl>}
        <div className="pointer-events-auto ml-auto flex shrink-0 gap-1.5">{ferramentas}</div>
      </div>
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
        <ul className="rolar pointer-events-auto flex min-w-0 gap-4 text-[13px] text-suave" aria-label={t.legenda} tabIndex={0}>{aula.legenda.map((l) => <li key={l.texto} className={`tom-${l.tom} flex shrink-0 items-center gap-1.5`}><span className="grid size-5 place-items-center rounded-full border-[1.5px] border-[var(--traco)] bg-[var(--t2)] text-[var(--traco)]">{l.icone && <Icone nome={l.icone} size={12} strokeWidth={2.4} />}</span>{l.texto}</li>)}</ul>
      </div>
      {cartao && <Cartao ref={cartaoRef} cartao={cartao} data-testid="cartao" className="absolute max-w-[min(340px,60%)] min-w-[230px] animate-in fade-in duration-300" style={canto ? { left: canto.x, top: canto.y } : { visibility: 'hidden' }} />}
    </div>
  )
}
