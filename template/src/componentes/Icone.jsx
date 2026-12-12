import { icones } from 'virtual:cursos'
export function Icone({ nome, ...p }) {
  const I = icones[nome]
  return I ? <I aria-hidden="true" {...p} /> : null
}
