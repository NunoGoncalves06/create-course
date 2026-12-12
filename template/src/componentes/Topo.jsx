import { BookOpen, ListChecks, LibraryBig, Quote, Search, Languages, ChevronDown, Moon, Sun, Menu } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { mudar, useEstado } from '@/lib/estado'
import { IDIOMAS, useT } from '@/lib/textos'
import { Azulejo } from './Azulejo'

export function Separadores({ vista, cursoId, aoEscolher, className = '' }) {
  const t = useT(), lista = [['aula', t.aprender, BookOpen, '#/'], ['questionarios', t.questionarios, ListChecks, `#/${cursoId}/questionarios`], ['cursos', t.cursos, LibraryBig, '#/cursos'], ['fontes', t.fontes, Quote, `#/${cursoId}/fontes`]]
  return <nav aria-label={t.seccoes} className={className}>{lista.map(([id, nome, I, h]) => <a key={id} href={h} onClick={aoEscolher} aria-current={vista === id ? 'page' : undefined} className={`flex h-10 items-center gap-2 rounded-md px-3.5 font-semibold ${vista === id ? 'bg-ativo text-ativo-tinta' : 'hover:bg-accent'}`}><I size={17} className="shrink-0" aria-hidden="true" />{nome}</a>)}</nav>
}

function MenuIdioma() {
  const t = useT(), { idioma } = useEstado()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={`${t.idioma}: ${IDIOMAS.find((i) => i.id === idioma).nome}`} className="flex h-10 items-center gap-1.5 rounded-md border border-linha bg-cartao px-2.5 font-semibold hover:bg-accent"><Languages size={17} aria-hidden="true" />{idioma.toUpperCase()}<ChevronDown size={14} aria-hidden="true" /></DropdownMenuTrigger>
      <DropdownMenuContent align="end"><DropdownMenuRadioGroup value={idioma} onValueChange={(v) => mudar(() => ({ idioma: v }))}>{IDIOMAS.map((i) => <DropdownMenuRadioItem key={i.id} value={i.id} lang={i.lang} className="min-h-10 text-[15px]">{i.nome}</DropdownMenuRadioItem>)}</DropdownMenuRadioGroup></DropdownMenuContent>
    </DropdownMenu>
  )
}

export function Topo({ vista, cursoId, abrirMenu, abrirPesquisa }) {
  const t = useT(), { tema } = useEstado(), escuro = tema === 'escuro', quadrado = 'grid size-10 shrink-0 place-items-center rounded-md border border-linha bg-cartao hover:bg-accent'
  return (
    <header className="sticky top-0 z-30 bg-fundo">
      <div className="flex h-[58px] items-center gap-2.5 px-3 secretaria:px-5">
        <button type="button" aria-label={t.abrirMenu} onClick={abrirMenu} className={`${quadrado} secretaria:hidden`}><Menu size={20} aria-hidden="true" /></button>
        <a href="#/" aria-label={t.inicio} className="flex items-center gap-2.5 rounded-md font-titulo text-[22px] font-bold secretaria:w-[236px]"><Azulejo id="sebenta" className="size-8 rounded-[5px]" />Sebenta</a>
        <Separadores vista={vista} cursoId={cursoId} className="hidden gap-1 secretaria:flex" />
        <button type="button" onClick={abrirPesquisa} disabled={!abrirPesquisa} aria-label={t.pesquisar} className="ml-auto flex h-10 items-center gap-2 rounded-md border border-linha bg-cartao px-2.5 text-suave hover:bg-accent w-[270px]"><Search size={18} aria-hidden="true" className="text-tinta" /><span className="flex-1 truncate text-left">{t.pesquisarCurto}</span><kbd className="tecla">Ctrl K</kbd></button>
        <MenuIdioma />
        <button type="button" onClick={() => mudar((e) => ({ tema: e.tema === 'escuro' ? 'claro' : 'escuro' }))} aria-label={escuro ? t.temaClaro : t.temaEscuro} className={quadrado}>{escuro ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}</button>
      </div>
      <div className="friso" aria-hidden="true" />
    </header>
  )
}
