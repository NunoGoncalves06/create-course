import { useSyncExternalStore } from 'react'

// #/<course>/<lesson>/<step or "quiz">, #/<course>/quizzes, #/<course>/glossary, #/<course>/sources, #/courses
export function parseRoute(hash) {
  const [course, lesson, step] = hash.replace(/^#\/?/, '').split('/').map((s) => { try { return decodeURIComponent(s) } catch { return '' } })
  if (course === 'courses') return { view: 'courses' }
  if (lesson === 'quizzes' || lesson === 'glossary' || lesson === 'sources') return { view: lesson, course }
  return { view: 'lesson', course, lesson, step: step === 'quiz' ? step : Number(step) - 1 || 0 }
}
export const lessonUrl = (course, lesson, step = 0) => `#/${course}/${lesson}/${step === 'quiz' ? step : step + 1}`
export const go = (h) => { location.hash = h }
export const useHash = () => useSyncExternalStore((f) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, () => location.hash)
