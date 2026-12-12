// An alias with capitals (ATP, DNA) only counts written that way; an all-lowercase one ignores capitalisation.
const pattern = (a) => new RegExp(`(?<![\\p{L}\\p{N}])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, a === a.toLowerCase() ? 'iu' : 'u')

const visibleText = (p) => {
  const c = p.card
  return [
    p.title, ...p.text.flatMap((t) => (typeof t === 'string' ? t : t.list)), p.note?.text, p.uncertain,
    c?.title, ...(c?.lines ?? []).map((l) => l.text), ...(c?.table ?? c?.bars ?? []).flatMap((l) => [l.label, l.value, l.text]),
    ...(p.changes ?? []).map((m) => m.text),
  ].filter((v) => typeof v === 'string').join(' \n ').replace(/\*\*|[*`]/g, '')
}

// The glossary terms that appear in a step, in order of appearance.
export function termsInStep(glossary, p) {
  const text = visibleText(p)
  return glossary
    .map((g) => ({ g, at: Math.min(...g.aliases.map((a) => pattern(a).exec(text)?.index ?? Infinity)) }))
    .filter((x) => x.at < Infinity)
    .sort((a, b) => a.at - b.at)
    .map((x) => x.g)
}
