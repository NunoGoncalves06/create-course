import { Icone } from './Icone.jsx'

// Desenhos originais, em projeção isométrica. Origem: centro da base. As cores vêm do tom (--t1 claro, --t2 médio, --t3 escuro).
const C = 0.866
const P = (x, y, z = 0) => `${((x - y) * C).toFixed(1)},${((x + y) / 2 - z).toFixed(1)}`
const T = ['var(--t1)', 'var(--t2)', 'var(--t3)']
const CLARO = ['var(--p1)', 'var(--p2)', 'var(--p3)'], ESCURO = ['var(--e1)', 'var(--e2)', 'var(--e3)']
const Poli = ({ pts, f, ...r }) => <polygon points={pts.join(' ')} fill={f} {...r} />

// Caixa com cantos (x0,y0)-(x1,y1), da altura z à altura z+h
function Caixa({ x = 0, y = 0, z = 0, w, d, h, c = T }) {
  const a = x - w / 2, b = x + w / 2, e = y - d / 2, f = y + d / 2, t = z + h
  return <g><Poli f={c[1]} pts={[P(a, f, z), P(b, f, z), P(b, f, t), P(a, f, t)]} /><Poli f={c[2]} pts={[P(b, e, z), P(b, f, z), P(b, f, t), P(b, e, t)]} /><Poli f={c[0]} pts={[P(a, e, t), P(b, e, t), P(b, f, t), P(a, f, t)]} /></g>
}
function Cil({ x = 0, y = 0, z = 0, r, h, c = T }) {
  const cx = (x - y) * C, cy = (x + y) / 2 - z, rx = r * 1.22, ry = r * 0.7
  return <g><path d={`M${cx - rx} ${cy - h}V${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${cy - h}Z`} fill={c[1]} /><path d={`M${cx + rx * 0.35} ${cy + ry * 0.93 - h}V${cy + ry * 0.93}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${cy - h}Z`} fill={c[2]} stroke="none" /><path d={`M${cx - rx} ${cy - h}V${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${cy - h}`} fill="none" /><ellipse cx={cx} cy={cy - h} rx={rx} ry={ry} fill={c[0]} /></g>
}
// Ícone deitado no topo de uma peça à altura z
const NoTopo = ({ nome, z, t = 40 }) => nome ? <g transform={`matrix(${C} .5 ${-C} .5 0 ${-z})`}><Icone nome={nome} x={-t / 2} y={-t / 2} width={t} height={t} strokeWidth={2.4} color="var(--traco)" /></g> : null
const Frente = ({ nome, y, x = 0, t = 34 }) => nome ? <Icone nome={nome} x={x - t / 2} y={y - t / 2} width={t} height={t} strokeWidth={2.2} color="var(--traco)" /> : null
const Escrita = ({ y, t = 22, children, cor = 'var(--traco)' }) => children ? <text y={y} textAnchor="middle" dominantBaseline="central" fontSize={t} fontWeight="700" fill={cor} stroke="none" className="font-titulo">{children}</text> : null
const Boneco = ({ x = 0, y = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-9 -8V-34H-1V-8Z M1 -8V-34H9V-8Z" fill="var(--e2)" />
    <path d="M-19 -36C-20 -62 -12 -70 0 -70S20 -62 19 -36C8 -30 -8 -30 -19 -36Z" fill={T[1]} />
    <path d="M8 -33C18 -35 19 -38 19 -42C19 -62 12 -69 4 -70C14 -60 13 -44 8 -33Z" fill={T[2]} stroke="none" />
    <circle cy="-86" r="16" fill="var(--pele)" /><path d="M-16 -86C-18 -106 18 -106 16 -86C10 -90 4 -95 2 -97C-4 -91 -10 -89 -16 -86Z" fill="var(--e3)" />
  </g>
)
const Folha = ({ t }) => <g transform={t}><path d="M0 0C-26 -14 -26 -44 0 -64C26 -44 26 -14 0 0Z" fill={T[1]} /><path d="M0 0C26 -14 26 -44 0 -64Z" fill={T[2]} stroke="none" /><path d="M0 2V-52M0 -18L-11 -28M0 -18L11 -28M0 -34L-8 -42M0 -34L8 -42" fill="none" strokeWidth="1.6" /></g>

const D = {
  azulejo: ({ icone, texto }) => <><Poli f={T[2]} pts={['44,-4', '52,-9', '52,-105', '44,-100']} /><Poli f={T[0]} pts={['-44,-100', '-36,-106', '52,-106', '44,-100']} /><rect x="-44" y="-100" width="88" height="96" fill={T[1]} /><rect x="-36" y="-92" width="72" height="80" fill="var(--vidrado)" strokeWidth="1.4" />
    {[[-36, -92, 0], [36, -92, 90], [36, -12, 180], [-36, -12, 270]].map(([x, y, r]) => <path key={r} transform={`translate(${x} ${y}) rotate(${r})`} d="M0 0H15A15 15 0 0 1 0 15Z" fill={T[1]} strokeWidth="1.4" />)}
    <Frente nome={icone} y={texto ? -62 : -52} t={texto ? 30 : 40} /><Escrita y={icone ? -32 : -52} t={icone ? 15 : 22}>{texto}</Escrita></>,
  bloco: ({ icone }) => <><Caixa w={62} d={62} h={44} /><NoTopo nome={icone} z={44} /></>,
  laje: ({ icone }) => <><Caixa w={74} d={74} h={12} /><NoTopo nome={icone} z={12} t={46} /></>,
  cilindro: ({ icone }) => <><Cil r={40} h={48} /><NoTopo nome={icone} z={48} t={36} /></>,
  esfera: ({ icone, texto }) => <><circle cy="-38" r="36" fill={T[1]} /><path d="M18 -69A36 36 0 1 1 -30 -18C-2 -8 26 -30 18 -69Z" fill={T[2]} stroke="none" /><circle cy="-38" r="36" fill="none" /><ellipse cx="-13" cy="-55" rx="9" ry="6" fill={T[0]} stroke="none" transform="rotate(-30 -13 -55)" /><Frente nome={texto ? null : icone} y={-38} /><Escrita y={-37} t={texto?.length > 3 ? 17 : 23}>{texto}</Escrita></>,
  pessoa: () => <><Cil r={24} h={8} /><Boneco y={-4} /></>,
  multidao: () => <><ellipse rx="60" ry="24" fill={T[0]} /><Boneco x={-34} y={-4} s={0.86} /><Boneco x={34} y={-4} s={0.86} /><Boneco y={8} s={0.96} /></>,
  casa: () => <><Caixa w={64} d={58} h={42} c={CLARO} /><Poli f={T[1]} pts={[P(-36, 33, 40), P(36, 33, 40), P(36, 0, 74), P(-36, 0, 74)]} /><Poli f="var(--p3)" pts={[P(32, -29, 42), P(32, 29, 42), P(32, 0, 72)]} /><Poli f="var(--e2)" pts={[P(-4, 29, 0), P(12, 29, 0), P(12, 29, 26), P(-4, 29, 26)]} /><Poli f={T[0]} pts={[P(32, 8, 14), P(32, -8, 14), P(32, -8, 30), P(32, 8, 30)]} /></>,
  edificio: () => <><Caixa w={58} d={58} h={100} />{[18, 42, 66].flatMap((z) => [-17, 3].flatMap((a) => [<Poli key={`a${z}${a}`} f="var(--luz)" strokeWidth="1.2" pts={[P(a, 29, z), P(a + 14, 29, z), P(a + 14, 29, z + 15), P(a, 29, z + 15)]} />, <Poli key={`b${z}${a}`} f="var(--luz)" strokeWidth="1.2" pts={[P(29, a, z), P(29, a + 14, z), P(29, a + 14, z + 15), P(29, a, z + 15)]} />]))}</>,
  monumento: ({ icone }) => <><Caixa w={104} d={76} h={8} c={CLARO} /><Caixa w={88} d={60} h={44} z={8} />{[-38, -20, -2, 16, 34].map((x) => <Caixa key={x} x={x} y={32} z={8} w={7} d={5} h={42} c={CLARO} />)}<Caixa w={100} d={72} h={8} z={52} c={CLARO} /><Cil r={24} h={10} z={60} /><path d="M-29 -70C-29 -104 29 -104 29 -70A29 17 0 0 1 -29 -70Z" fill={T[1]} /><path d="M12 -93C24 -88 29 -80 29 -70A29 17 0 0 1 8 -54C16 -66 17 -80 12 -93Z" fill={T[2]} stroke="none" /><path d="M-29 -70C-29 -104 29 -104 29 -70" fill="none" />{icone && <Frente nome={icone} y={-76} t={22} />}</>,
  fabrica: () => <><Cil x={-34} y={-14} r={9} h={96} c={CLARO} /><Caixa w={92} d={60} h={40} />{[-46, -15, 16].map((x) => <g key={x}><Poli f={T[0]} pts={[P(x, 30, 40), P(x, -30, 40), P(x, -30, 60), P(x, 30, 60)]} /><Poli f={T[2]} pts={[P(x, 30, 60), P(x, -30, 60), P(x + 30, -30, 40), P(x + 30, 30, 40)]} /><Poli f={T[1]} pts={[P(x, 30, 40), P(x, 30, 60), P(x + 30, 30, 40)]} /></g>)}{[-34, -8, 18].map((x) => <Poli key={x} f="var(--luz)" strokeWidth="1.2" pts={[P(x, 30, 12), P(x + 14, 30, 12), P(x + 14, 30, 26), P(x, 30, 26)]} />)}</>,
  arvore: () => <><path d="M-7 4V-46H7V4C3 7 -3 7 -7 4Z" fill="var(--madeira)" /><circle cy="-84" r="38" fill={T[1]} /><path d="M18 -117A38 38 0 1 1 -33 -66C-2 -54 28 -78 18 -117Z" fill={T[2]} stroke="none" /><circle cy="-84" r="38" fill="none" /><path d="M-20 -94q6 -8 12 0M4 -104q6 -8 12 0M-4 -76q6 -8 12 0" fill="none" strokeWidth="1.6" /></>,
  planta: () => <><path d="M0 -18V-74" fill="none" strokeWidth="4" /><Folha t="translate(0 -62) scale(.72)" /><Folha t="translate(0 -38) rotate(-62) scale(.62)" /><Folha t="translate(0 -44) rotate(62) scale(.62)" /><path d="M-24 -24L-17 6C-8 11 8 11 17 6L24 -24Z" fill="var(--barro)" /><ellipse cy="-24" rx="24" ry="9" fill="var(--madeira)" /></>,
  folha: () => <g transform="translate(-50 2) rotate(62) scale(1.5 1.75)"><Folha /></g>,
  flor: () => <><path d="M0 4C-3 -20 3 -40 0 -78" fill="none" stroke="var(--verde-3)" strokeWidth="5" /><path d="M0 -20C-18 -22 -26 -34 -28 -46C-12 -44 -2 -36 0 -20ZM0 -34C16 -36 22 -46 24 -56C10 -54 2 -48 0 -34Z" fill="var(--verde-2)" /><path d="M-9 -78L-12 -94H12L9 -78C4 -74 -4 -74 -9 -78Z" fill="var(--verde-2)" /><path d="M-12 -93C-34 -96 -32 -108 -26 -110C-30 -120 -16 -126 -10 -120C-6 -130 8 -130 10 -120C18 -126 30 -120 26 -110C34 -106 32 -96 12 -93C4 -90 -4 -90 -12 -93Z" fill={T[1]} /><path d="M-14 -98C-12 -106 -6 -110 0 -110M14 -98C12 -106 6 -112 -2 -118M0 -94V-104" fill="none" strokeWidth="1.8" /></>,
  sol: () => <><g strokeWidth="5" strokeLinecap="round" stroke={T[2]}>{[0, 45, 90, 135, 180, 225, 270, 315].map((r) => <path key={r} d="M0 -40V-51" transform={`translate(0 -56) rotate(${r})`} />)}</g><circle cy="-56" r="31" fill={T[1]} /><path d="M14 -84A31 31 0 1 1 -27 -41C0 -32 22 -52 14 -84Z" fill={T[0]} stroke="none" opacity=".6" /><circle cy="-56" r="31" fill="none" /></>,
  nuvem: () => <><path d="M-42 -14C-66 -16 -64 -46 -42 -46C-40 -74 -2 -80 8 -58C26 -70 46 -58 42 -42C64 -42 64 -14 42 -14Z" fill={T[0]} /><path d="M-42 -14C-52 -15 -58 -22 -58 -30C-30 -20 20 -22 57 -30C58 -20 52 -14 42 -14Z" fill={T[1]} stroke="none" /><path d="M-42 -14C-66 -16 -64 -46 -42 -46C-40 -74 -2 -80 8 -58C26 -70 46 -58 42 -42C64 -42 64 -14 42 -14Z" fill="none" /></>,
  gota: ({ texto }) => <><path d="M0 -90C14 -64 32 -50 32 -30A32 32 0 0 1 -32 -30C-32 -50 -14 -64 0 -90Z" fill={T[1]} /><path d="M6 -78C18 -58 32 -48 32 -30A32 32 0 0 1 -10 0C20 -8 22 -46 6 -78Z" fill={T[2]} stroke="none" /><path d="M0 -90C14 -64 32 -50 32 -30A32 32 0 0 1 -32 -30C-32 -50 -14 -64 0 -90Z" fill="none" /><Escrita y={-28} t={20}>{texto}</Escrita></>,
  montanha: () => <><Poli f={T[1]} pts={['-74,0', '-18,-104', '16,14']} /><Poli f={T[2]} pts={['-18,-104', '50,-2', '16,14']} /><Poli f="var(--vidrado)" pts={['-18,-104', '-35,-72', '-22,-78', '-12,-66', '-2,-74', '6,-67']} /><Poli f={T[0]} pts={['22,10', '48,-52', '58,4']} /><Poli f={T[2]} pts={['48,-52', '76,-4', '58,4']} /></>,
  livro: ({ icone }) => <><Caixa w={72} d={54} h={5} /><Caixa w={66} d={50} h={11} z={5} c={CLARO} /><Caixa w={72} d={54} h={5} z={16} /><NoTopo nome={icone} z={21} t={32} /></>,
  documento: ({ icone }) => <><path d="M-36 -100H18L36 -82V0H-36Z" fill="var(--vidrado)" /><path d="M18 -100V-82H36Z" fill={T[1]} /><g strokeWidth="2.4" stroke={T[2]}><path d="M-24 -22H24M-24 -34H24M-24 -46H24" /></g><Frente nome={icone} y={-70} x={-10} t={28} /></>,
  ecra: ({ icone }) => <><path d="M-22 0C-22 -8 22 -8 22 0C22 6 -22 6 -22 0Z" fill="var(--e2)" /><path d="M-6 -2V-24H6V-2Z" fill="var(--e2)" /><rect x="-56" y="-98" width="112" height="76" rx="6" fill="var(--e1)" /><rect x="-48" y="-90" width="96" height="60" rx="2" fill={T[0]} /><Frente nome={icone} y={-60} t={38} /></>,
  servidor: () => <><Caixa w={48} d={54} h={88} c={ESCURO} />{[14, 36, 58].map((z) => <g key={z}><Poli f="var(--e1)" strokeWidth="1.2" pts={[P(-19, 27, z), P(19, 27, z), P(19, 27, z + 15), P(-19, 27, z + 15)]} /><circle cx={(-12 - 27) * C} cy={(-12 + 27) / 2 - z - 8} r="3" fill={T[1]} stroke="none" /></g>)}</>,
  frasco: ({ texto }) => <><path d="M-12 -104V-66L-34 -14C-38 -4 -32 2 -24 2H24C32 2 38 -4 34 -14L12 -66V-104Z" fill="var(--vidrado)" /><path d="M-22 -42L-34 -14C-38 -4 -32 2 -24 2H24C32 2 38 -4 34 -14L22 -42C8 -36 -8 -48 -22 -42Z" fill={T[1]} /><rect x="-17" y="-110" width="34" height="9" rx="3" fill={T[2]} /><circle cx="-8" cy="-20" r="4" fill={T[0]} strokeWidth="1.4" /><circle cx="10" cy="-28" r="3" fill={T[0]} strokeWidth="1.4" /><Escrita y={-14} t={16}>{texto}</Escrita></>,
  moeda: ({ texto }) => <>{[0, 10, 20].map((z) => <Cil key={z} r={32} h={9} z={z} />)}<g transform="matrix(1 0 0 .58 0 -29)"><Escrita y={0} t={30}>{texto ?? '€'}</Escrita></g></>,
  radio: () => <><path d="M30 -70L48 -92" strokeWidth="3" /><rect x="-58" y="-72" width="116" height="72" rx="12" fill={T[1]} /><path d="M46 -72C54 -72 58 -67 58 -60V-12C58 -4 54 0 46 0H-46C-52 0 -56 -3 -57 -8H36C43 -8 46 -12 46 -18Z" fill={T[2]} stroke="none" /><rect x="-58" y="-72" width="116" height="72" rx="12" fill="none" /><circle cx="-26" cy="-36" r="22" fill="var(--vidrado)" /><path d="M-40 -42H-12M-42 -36H-10M-40 -30H-12" strokeWidth="1.6" /><rect x="8" y="-58" width="38" height="18" rx="3" fill="var(--luz)" /><circle cx="17" cy="-22" r="7" fill="var(--e2)" /><circle cx="38" cy="-22" r="7" fill="var(--e2)" /></>,
  veiculo: () => <><Caixa x={-8} w={78} d={46} h={26} z={10} /><Caixa x={-14} w={44} d={42} h={22} z={36} c={CLARO} /><Poli f="var(--e1)" strokeWidth="1.2" pts={[P(-30, 21, 39), P(4, 21, 39), P(4, 21, 54), P(-30, 21, 54)]} />{[-30, 16].map((x) => <ellipse key={x} cx={(x - 23) * C} cy={(x + 23) / 2 - 8} rx="11" ry="13" fill="var(--e3)" />)}</>,
  blindado: () => <><Caixa w={98} d={54} h={26} z={12} /><Caixa x={-6} w={48} d={36} h={18} z={38} /><path d={`M${P(18, 0, 48)}L${P(70, 0, 52)}`} strokeWidth="9" /><path d={`M${P(18, 0, 48)}L${P(70, 0, 52)}`} strokeWidth="4.5" stroke={T[1]} />{[-38, -13, 12, 37].map((x) => <ellipse key={x} cx={(x - 27) * C} cy={(x + 27) / 2 - 9} rx="10" ry="12" fill="var(--e3)" />)}</>,
  barco: () => <><path d="M-2 -20V-108" strokeWidth="4" /><path d="M4 -104C34 -88 44 -56 40 -32H4Z" fill="var(--vidrado)" /><path d="M-8 -94C-30 -78 -40 -54 -40 -34H-8Z" fill={T[0]} /><path d="M-66 -24H64C58 -6 44 4 30 4H-34C-50 4 -62 -8 -66 -24Z" fill={T[1]} /><path d="M-58 -10H58C50 0 40 4 30 4H-34C-44 4 -52 -2 -58 -10Z" fill={T[2]} stroke="none" /><path d="M-66 -24H64C58 -6 44 4 30 4H-34C-50 4 -62 -8 -66 -24Z" fill="none" /></>,
  globo: () => <><path d="M-22 2C-22 -8 22 -8 22 2C22 8 -22 8 -22 2Z" fill="var(--madeira)" /><path d="M0 -4V-18" strokeWidth="5" /><circle cy="-62" r="42" fill={T[0]} /><path d="M-30 -90C-14 -96 0 -88 -6 -76C-12 -66 -28 -72 -38 -60C-42 -70 -38 -82 -30 -90ZM8 -64C22 -74 36 -66 38 -50C30 -34 18 -30 12 -40C8 -48 -2 -54 8 -64Z" fill={T[2]} strokeWidth="1.4" /><circle cy="-62" r="42" fill="none" /></>,
  relogio: ({ texto }) => <><path d="M-26 -14L-34 2M26 -14L34 2" strokeWidth="6" /><circle cy="-54" r="42" fill={T[1]} /><circle cy="-54" r="33" fill="var(--vidrado)" />{texto ? <Escrita y={-54} t={18}>{texto}</Escrita> : <path d="M0 -54V-76M0 -54L15 -46" strokeWidth="4" strokeLinecap="round" />}</>,
}

export const Forma = ({ forma, icone, texto }) => {
  const F = D[forma]
  return <g stroke="var(--traco)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">{F({ icone, texto })}</g>
}
export const FORMAS_DESENHADAS = Object.keys(D)
