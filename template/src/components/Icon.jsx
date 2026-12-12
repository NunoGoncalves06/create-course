import { icons } from 'virtual:courses'
export function Icon({ name, ...p }) {
  const I = icons[name]
  return I ? <I aria-hidden="true" {...p} /> : null
}
