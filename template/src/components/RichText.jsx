import { useContext } from 'react'
import { CourseLanguageContext } from '@/lib/strings'

// Minimal Markdown: **bold**, *italic* and `code`. Anything else is shown as text, never as HTML.
export function RichText({ children }) {
  return <span lang={useContext(CourseLanguageContext)}>{children.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g).map((p, i) =>
    p.startsWith('**') && p.length > 4 ? <strong key={i} className="font-bold">{p.slice(2, -2)}</strong>
      : p.startsWith('*') && p.length > 2 && p.endsWith('*') ? <em key={i}>{p.slice(1, -1)}</em>
        : p.startsWith('`') && p.length > 2 ? <code key={i} className="rounded bg-secondary px-1 py-0.5 text-[.92em]">{p.slice(1, -1)}</code> : p)}</span>
}
export const plain = (s) => s.replace(/\*\*|[*`]/g, '')
export const stepText = (p) => plain([...p.text.flatMap((t) => (typeof t === 'string' ? t : t.list)), p.note?.text, p.uncertain].filter(Boolean).join(' '))
