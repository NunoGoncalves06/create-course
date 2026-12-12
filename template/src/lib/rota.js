import { useSyncExternalStore } from 'react'

// #/<curso>/<aula>/<passo ou "questionario">, #/<curso>/questionarios, #/<curso>/fontes, #/cursos
export function lerRota(hash) {
  const [curso, aula, passo] = hash.replace(/^#\/?/, '').split('/').map((s) => { try { return decodeURIComponent(s) } catch { return '' } })
  if (curso === 'cursos') return { vista: 'cursos' }
  if (aula === 'questionarios' || aula === 'fontes') return { vista: aula, curso }
  return { vista: 'aula', curso, aula, passo: passo === 'questionario' ? passo : Number(passo) - 1 || 0 }
}
export const ligacao = (curso, aula, passo = 0) => `#/${curso}/${aula}/${passo === 'questionario' ? passo : passo + 1}`
export const ir = (h) => { location.hash = h }
export const useHash = () => useSyncExternalStore((f) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, () => location.hash)
