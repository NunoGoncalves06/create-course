import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { RotateCcw, Pause, Play, ScanSearch } from 'lucide-react'
import { sceneAt, arrange, box, showsIcon, fittingLabels, linkPath, textWidth } from '@/lib/scene'
import { useT } from '@/lib/strings'
import { Shape } from './Shapes'
import { Icon } from './Icon'

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function Card({ card: c, className = '', ...p }) {
  const max = c.bars && Math.max(...c.bars.map((b) => b.value), 1)
  return (
    <figure {...p} className={`rounded-lg border-2 border-[var(--blue-3)] bg-surface p-2.5 text-[12.5px] ${className}`}>
      <figcaption className="mb-1.5 flex items-center gap-2 border-b border-line pb-1 font-title text-[13.5px] font-semibold"><Icon name={c.icon} size={15} />{c.title}</figcaption>
      {c.lines && <ul className="space-y-0.5">{c.lines.map((l, i) => <li key={i} className={l.tone ? `tone-${l.tone} tone-fill rounded px-1.5 font-semibold` : 'px-1.5'}>{l.text}</li>)}</ul>}
      {c.table && <table className="w-full"><tbody>{c.table.map((l, i) => <tr key={i} className="border-line not-first:border-t"><th scope="row" className="py-1 pr-4 text-left font-normal"><span className="flex items-center gap-2"><Icon name={l.icon} size={14} className="shrink-0" />{l.label}</span></th><td className={`tone-${l.tone} py-1 text-right`}><span className="tone-fill inline-block rounded px-2 font-semibold whitespace-nowrap">{l.value}</span></td></tr>)}</tbody></table>}
      {c.bars && <ul className="grid grid-cols-[auto_1fr_auto] gap-x-2 gap-y-1">{c.bars.map((b, i) => <li key={i} className={`tone-${b.tone ?? 'blue'} col-span-3 grid grid-cols-subgrid items-center`}><span>{b.label}</span><span className="h-3 rounded-sm bg-secondary"><span className="block h-full rounded-sm bg-[var(--t3)]" style={{ width: `${(b.value / max) * 100}%` }} /></span><span className="min-w-8 text-right font-semibold tabular-nums">{b.text ?? b.value}</span></li>)}</ul>}
    </figure>
  )
}

function Pill({ text, icon: requested, k = 1, tone, y = 0 }) {
  const icon = showsIcon(k) && requested
  const w = textWidth(text, icon)
  return (
    <g transform={`scale(${k}) translate(0 ${y})`} className={tone && `tone-${tone}`}>
      <rect x={-w / 2} y="0" width={w} height="26" rx="7" fill={tone ? 'var(--tf)' : 'var(--surface)'} stroke={tone ? 'var(--tc)' : 'var(--soft)'} strokeWidth="1.2" />
      {icon && <Icon name={icon} x={-w / 2 + 9} y={5.5} width={15} height={15} strokeWidth={2.4} color={tone ? 'var(--tc)' : 'var(--ink)'} />}
      <text x={icon ? 10 : 0} y="13.5" textAnchor="middle" dominantBaseline="central" fontSize="14" fontWeight="600" fill={tone ? 'var(--tc)' : 'var(--ink)'}>{text}</text>
    </g>
  )
}

function SceneLink({ l, els, k }) {
  const t = linkPath(els[l.from], els[l.to])
  if (!t) return null
  const forward = `M${t.x1} ${t.y1}L${t.x2} ${t.y2}`, backward = `M${t.x2} ${t.y2}L${t.x1} ${t.y1}`, dur = Math.max(1.8, Math.hypot(t.x2 - t.x1, t.y2 - t.y1) / 90)
  const arrowhead = (x, y, dx, dy) => { const a = (Math.atan2(dy, dx) * 180) / Math.PI; return <path d="M0 0L-12 -6V6Z" transform={`translate(${x} ${y}) rotate(${a})`} fill="var(--link)" /> }
  const active = Boolean(l.fresh || els[l.from]?.fresh || els[l.to]?.fresh)
  const flowColor = l.tone === 'gray' ? 'var(--blue-3)' : 'var(--t2)'
  const pulse = (path, delay, r, fill) => (
    <circle r={r} fill={fill} stroke="var(--outline)" strokeWidth="1.2" opacity={active ? 0.95 : 0.72}>
      <animateMotion dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" path={path} />
    </circle>
  )
  return (
    <g data-link={l.id} data-new={l.fresh || undefined} className={`pop-in-line tone-${l.tone}`} style={{ '--link': l.tone === 'gray' ? 'var(--soft)' : 'var(--t3)' }}>
      <path d={forward} stroke="var(--link)" strokeWidth={active ? 3.2 : 2.4} strokeDasharray={l.dashed ? '7 6' : undefined} opacity={l.dashed ? 0.9 : 0.8} fill="none" />
      {/* a dashed link gets no running overlay: it would hide the dashes, and the pulses already show direction */}
      {!l.dashed && <path d={forward} className={`flow-current${l.flow?.reverse ? ' flow-reverse' : ''}`} stroke={flowColor} strokeWidth={active ? 2 : 1.4} strokeDasharray="6 16" strokeLinecap="round" opacity={active ? 1 : 0.8} fill="none" />}
      {arrowhead(t.x2, t.y2, t.x2 - t.x1, t.y2 - t.y1)}{l.both && arrowhead(t.x1, t.y1, t.x1 - t.x2, t.y1 - t.y2)}
      {!l.flow && (
        <g data-flow-comm>
          {pulse(forward, 0, active ? 4.4 : 3.2, active ? 'var(--ochre-2)' : flowColor)}
          {active && !l.both && pulse(forward, -dur * 0.5, 3.4, flowColor)}
          {l.both && pulse(backward, -dur * 0.5, active ? 4.2 : 3.2, flowColor)}
        </g>
      )}
      {l.flow && [0, 0.5].map((f) => (
        <g key={f} className={`tone-${l.flow.tone}`} data-flow>
          <animateMotion dur={`${dur}s`} begin={`${-f * dur}s`} repeatCount="indefinite" path={l.flow.reverse ? backward : forward} />
          <g transform={`scale(${Math.min(k, 1.7)})`}>
            <circle r="13" fill="var(--t2)" stroke="var(--outline)" strokeWidth="1.8" />
            {l.flow.icon && <Icon name={l.flow.icon} x={-8} y={-8} width={16} height={16} strokeWidth={2.4} color="var(--outline)" />}
            {l.flow.text && <text textAnchor="middle" dominantBaseline="central" fontSize={l.flow.text.length > 2 ? 9.5 : 12} fontWeight="700" fill="var(--outline)">{l.flow.text}</text>}
          </g>
        </g>
      ))}
    </g>
  )
}

const Tool = ({ icon: I, children, ...p }) => (
  <button type="button" title={children} {...p} className="flex h-8 items-center justify-center gap-1 rounded-md border border-soft bg-surface px-2 text-[12.5px] font-semibold hover:bg-accent">
    <I size={15} aria-hidden="true" /><span className="sr-only @min-[620px]:not-sr-only">{children}</span>
  </button>
)

// commands: receives { replay, pause } for the keyboard shortcuts
export function Stage({ lesson, step, commands }) {
  const t = useT(), boxRef = useRef(null), svgRef = useRef(null), cardRef = useRef(null), drag = useRef(null)
  const [size, setSize] = useState(null), [cardSize, setCardSize] = useState(null)
  const [paused, setPaused] = useState(reducedMotion), [zoom, setZoom] = useState({ k: 1, x: 0, y: 0 }), [dragging, setDragging] = useState(false)
  const p = lesson.steps[step], scene = useMemo(() => sceneAt(lesson, step), [lesson, step])
  const card = p.card

  useLayoutEffect(() => {
    const o = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    o.observe(boxRef.current)
    return () => o.disconnect()
  }, [])
  useLayoutEffect(() => { setCardSize(card ? { w: cardRef.current.offsetWidth, h: cardRef.current.offsetHeight } : null) }, [card, size])
  useEffect(() => { const s = svgRef.current; if (paused) s.pauseAnimations(); else s.unpauseAnimations() }, [paused])

  const replay = () => {
    svgRef.current.setCurrentTime(0)
    if (!reducedMotion()) for (const el of svgRef.current.querySelectorAll('[data-new]')) el.animate([{ opacity: 0, translate: '0 -14px' }, { opacity: 1, translate: '0 0' }], { duration: 600, easing: 'cubic-bezier(.2,.9,.3,1.15)' })
  }
  useEffect(() => { commands.stage = { replay, pause: () => setPaused((v) => !v) }; return () => { commands.stage = null } })

  // Ctrl + wheel zooms in at the pointer. It has to be a non-passive listener to stop the page from zooming.
  useEffect(() => {
    const el = boxRef.current
    const f = (e) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const r = el.getBoundingClientRect(), mx = e.clientX - r.x, my = e.clientY - r.y
      setZoom((z) => { const k = Math.min(4, Math.max(1, z.k * Math.exp(-e.deltaY / 400))); return k === 1 ? { k: 1, x: 0, y: 0 } : { k, x: mx - ((mx - z.x) * k) / z.k, y: my - ((my - z.y) * k) / z.k } })
    }
    el.addEventListener('wheel', f, { passive: false })
    return () => el.removeEventListener('wheel', f)
  }, [])

  const onDown = (e) => { if (e.button || zoom.k === 1 || e.target.closest('button')) return; drag.current = { x: e.clientX, y: e.clientY, z: zoom }; e.currentTarget.setPointerCapture(e.pointerId); setDragging(true) }
  const move = (e) => { const i = drag.current; if (i) setZoom({ ...i.z, x: i.z.x + e.clientX - i.x, y: i.z.y + e.clientY - i.y }) }
  const onUp = () => { drag.current = null; setDragging(false) }

  const indicators = lesson.indicators, top = indicators.length ? 70 : 52
  const area = size && { x: 28, y: top + 8, w: size.w - 56, h: size.h - top - 62 }
  const { cam, corner } = area ? arrange(scene.elements, area, card && cardSize) : {}
  const trans = cam && `translate(${cam.x * zoom.k + zoom.x}px, ${cam.y * zoom.k + zoom.y}px) scale(${cam.s * zoom.k})`
  const els = Object.fromEntries(scene.elements.map((e) => [e.id, e]))
  const byDepth = [...scene.elements].sort((a, b) => a.at[1] - b.at[1])
  const pos = (e) => { const c = box(e); return { transform: `translate(${c.x}px, ${c.y}px)` } }

  const tools = (
    <>
      {zoom.k > 1 && <Tool icon={ScanSearch} onClick={() => setZoom({ k: 1, x: 0, y: 0 })}>{t.fit}</Tool>}
      <Tool icon={RotateCcw} onClick={replay}>{t.replay}</Tool>
      <Tool icon={paused ? Play : Pause} onClick={() => setPaused(!paused)}>{paused ? t.play : t.pause}</Tool>
    </>
  )

  return (
    <div ref={boxRef} data-testid="stage" data-paused={paused ? 'true' : undefined} className={`@container relative h-full min-h-0 overflow-hidden ${dragging ? 'dragging cursor-grabbing' : zoom.k > 1 ? 'cursor-grab' : ''}`} onPointerDown={onDown} onPointerMove={move} onPointerUp={onUp} onPointerCancel={onUp}>
      {cam && (
        <svg className="floor absolute inset-0 size-full" aria-hidden="true">
          <defs><pattern id="floor-tiles" width="104" height="60" patternUnits="userSpaceOnUse"><path d="M52 0L104 30L52 60L0 30Z" fill="none" stroke="var(--line)" strokeWidth="1.2" /><path d="M52 22L66 30L52 38L38 30Z" fill="var(--blue-f)" /><path d="M0 -8L14 0L0 8L-14 0ZM104 -8L118 0L104 8L90 0ZM0 52L14 60L0 68L-14 60ZM104 52L118 60L104 68L90 60Z" fill="var(--blue-f)" /></pattern></defs>
          <g className="camera" style={{ transform: trans }}><rect x="-4000" y="-3000" width="9000" height="7000" fill="url(#floor-tiles)" /></g>
        </svg>
      )}
      <svg ref={svgRef} className="absolute inset-0 size-full select-none" role="img" aria-label={`${t.diagram}: ${scene.elements.map((e) => [e.label ?? e.text, e.tag?.text].filter(Boolean).join(', ')).filter(Boolean).join('; ')}`}>
        {cam && (
          <g className="camera" style={{ transform: trans }}>
            {byDepth.map((e) => { const c = box(e), r = c.w / 2 + 12; return <g key={e.id} className="glide" style={pos(e)}><g transform={`translate(0 ${-c.foot})`}><ellipse cx="6" cy="4" rx={c.w / 2 + 2} ry={c.w / 5} fill="var(--ink)" opacity=".1" />{e.fresh && <path d={`M0 ${-r * 0.5}L${r} 0L0 ${r * 0.5}L${-r} 0Z`} fill="none" stroke="var(--ochre-3)" strokeWidth="3" strokeLinejoin="round" strokeDasharray="2 7" strokeLinecap="round" />}</g></g> })}
            {scene.links.map((l) => <SceneLink key={l.id} l={l} els={els} k={cam.k} />)}
            {byDepth.map((e) => <g key={e.id} className="glide" style={pos(e)}><g data-element={e.id} data-new={e.fresh || undefined} className="pop-in"><g className={`tone-${e.tone}`} transform={`translate(0 ${-box(e).foot}) scale(${e.scale ?? 1})`}><Shape {...e} /></g></g></g>)}
            {byDepth.map((e) => <g key={e.id} className="glide" style={pos(e)}>{e.label && <g transform="translate(0 14)"><g className="pop-in"><Pill text={e.label} icon={e.icon} k={cam.k} /></g></g>}{e.tag && <g transform={`translate(0 ${-box(e).h})`}><Pill {...e.tag} k={cam.k} y={-30} /></g>}</g>)}
            {fittingLabels(scene, cam.k).map((l) => <g key={l.id} transform={`translate(${l.x} ${l.y})`}><Pill text={l.label} k={cam.k} tone={l.tone} /></g>)}
          </g>
        )}
      </svg>

      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        {indicators.length > 0 && <dl className="scroll-area pointer-events-auto flex min-w-0 gap-1.5 pb-1" tabIndex={0}>{indicators.map((i) => {
          const v = scene.indicators[i.id]
          return <div key={i.id} data-indicator={i.id} className={`shrink-0 rounded-md border border-line bg-surface px-2 py-1 ${v?.tone ? `tone-${v.tone} border-l-4 border-l-[var(--t3)]` : ''}`}><dt className="flex items-center gap-1 text-[11.5px] text-soft"><Icon name={i.icon} size={12} />{i.label}</dt><dd className={`font-title text-[15px] leading-5 font-semibold ${v?.tone ? 'tone-text' : ''}`}>{v?.value ?? '–'}</dd></div>
        })}</dl>}
        <div className="pointer-events-auto ml-auto flex shrink-0 gap-1">{tools}</div>
      </div>
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
        <ul className="scroll-area pointer-events-auto flex min-w-0 flex-wrap gap-x-3 gap-y-1 text-[12.5px] text-soft" aria-label={t.legend} tabIndex={0}>{lesson.legend.map((l) => <li key={l.text} className={`tone-${l.tone} flex shrink-0 items-center gap-1.5`}><span className="grid size-4.5 place-items-center rounded-full border-[1.5px] border-[var(--outline)] bg-[var(--t2)] text-[var(--outline)]">{l.icon && <Icon name={l.icon} size={11} strokeWidth={2.4} />}</span>{l.text}</li>)}</ul>
      </div>
      {card && <Card ref={cardRef} card={card} data-testid="card" className="absolute max-w-[min(255px,52%)] min-w-[185px] animate-in fade-in duration-300" style={corner ? { left: corner.x, top: corner.y } : { visibility: 'hidden' }} />}
    </div>
  )
}
