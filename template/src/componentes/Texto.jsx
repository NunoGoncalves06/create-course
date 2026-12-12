import { useContext } from 'react'
import { ContextoIdiomaCurso } from '@/lib/textos'

// Markdown mínimo: **negrito**, *itálico* e `código`. O resto aparece como texto, nunca como HTML.
export function Rico({ children }) {
  return <span lang={useContext(ContextoIdiomaCurso)}>{children.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g).map((p, i) =>
    p.startsWith('**') && p.length > 4 ? <strong key={i} className="font-bold">{p.slice(2, -2)}</strong>
      : p.startsWith('*') && p.length > 2 && p.endsWith('*') ? <em key={i}>{p.slice(1, -1)}</em>
        : p.startsWith('`') && p.length > 2 ? <code key={i} className="rounded bg-secondary px-1 py-0.5 text-[.92em]">{p.slice(1, -1)}</code> : p)}</span>
}
export const simples = (s) => s.replace(/\*\*|[*`]/g, '')
export const textoDoPasso = (p) => simples([...p.texto.flatMap((t) => (typeof t === 'string' ? t : t.lista)), p.nota?.texto, p.incerto].filter(Boolean).join(' '))
