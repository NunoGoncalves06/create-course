import { BookOpen, ListChecks, LibraryBig, Quote, Search, Languages, ChevronDown, Moon, Sun, Menu, BookA } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { update, useAppState } from '@/lib/state'
import { LANGUAGES, useT } from '@/lib/strings'
import { Logo } from './Logo'

export function Tabs({ view, courseId, onPick, className = '' }) {
  const t = useT(), list = [['lesson', t.learn, BookOpen, '#/'], ['quizzes', t.quizzes, ListChecks, `#/${courseId}/quizzes`], ['glossary', t.glossary, BookA, `#/${courseId}/glossary`], ['courses', t.courses, LibraryBig, '#/courses'], ['sources', t.sources, Quote, `#/${courseId}/sources`]]
  return <nav aria-label={t.sections} className={className}>{list.map(([id, name, I, h]) => <a key={id} href={h} onClick={onPick} aria-current={view === id ? 'page' : undefined} className={`flex h-10 items-center gap-2 rounded-md px-3.5 font-semibold desktop:max-[1420px]:gap-1.5 desktop:max-[1420px]:px-2 ${view === id ? 'bg-active text-active-ink' : 'hover:bg-accent'}`}><I size={17} className="shrink-0" aria-hidden="true" />{name}</a>)}</nav>
}

function LanguageMenu() {
  const t = useT(), { language } = useAppState()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={`${t.language}: ${LANGUAGES.find((i) => i.id === language).name}`} className="flex h-10 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 font-semibold hover:bg-accent"><Languages size={17} aria-hidden="true" />{language.toUpperCase()}<ChevronDown size={14} aria-hidden="true" /></DropdownMenuTrigger>
      <DropdownMenuContent align="end"><DropdownMenuRadioGroup value={language} onValueChange={(v) => update(() => ({ language: v }))}>{LANGUAGES.map((i) => <DropdownMenuRadioItem key={i.id} value={i.id} lang={i.lang} className="min-h-10 text-[15px]">{i.name}</DropdownMenuRadioItem>)}</DropdownMenuRadioGroup></DropdownMenuContent>
    </DropdownMenu>
  )
}

export function TopBar({ view, courseId, openMenu, openSearch }) {
  const t = useT(), { theme } = useAppState(), isDark = theme === 'dark', square = 'grid size-10 shrink-0 place-items-center rounded-md border border-line bg-surface hover:bg-accent'
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ground">
      <div className="flex h-[58px] items-center gap-2.5 px-3 desktop:px-5">
        <button type="button" aria-label={t.openMenu} onClick={openMenu} className={`${square} desktop:hidden`}><Menu size={20} aria-hidden="true" /></button>
        <a href="#/" aria-label={t.home} className="flex items-center gap-2.5 rounded-md font-title text-[22px] font-bold min-[1420px]:w-[236px]"><Logo id="create-course" className="size-8 rounded-[5px]" /><span className="whitespace-nowrap">Create Course</span></a>
        <Tabs view={view} courseId={courseId} className="hidden gap-1 desktop:flex" />
        <button type="button" onClick={openSearch} disabled={!openSearch} aria-label={t.searchCourse} className="ml-auto flex h-10 min-w-10 items-center gap-2 rounded-md border border-line bg-surface px-2.5 text-soft hover:bg-accent w-[270px]"><Search size={18} aria-hidden="true" className="text-ink" /><span className="flex-1 truncate text-left">{t.searchPlaceholder}</span><kbd className="keycap">Ctrl K</kbd></button>
        <LanguageMenu />
        <button type="button" onClick={() => update((e) => ({ theme: e.theme === 'dark' ? 'light' : 'dark' }))} aria-label={isDark ? t.toLight : t.toDark} className={square}>{isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}</button>
      </div>
    </header>
  )
}
