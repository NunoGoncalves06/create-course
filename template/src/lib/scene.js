// Pure scene logic (no React): used by the app, the validator and the tests.

// shape: [width, height, foot]. The origin is the centre of the base; the foot is how far the front corner drops below it.
export const SHAPES = {
  tile: [104, 112, 0], block: [112, 106, 28], slab: [128, 86, 34], cylinder: [104, 104, 25], sphere: [76, 80, 0],
  person: [64, 124, 14], crowd: [128, 116, 21], house: [120, 124, 27], building: [104, 158, 26], monument: [164, 148, 42],
  factory: [148, 166, 35], tree: [100, 130, 3], plant: [84, 118, 7], leaf: [124, 78, 8], flower: [64, 134, 1],
  sun: [112, 112, 0], cloud: [132, 84, 0], drop: [68, 94, 0], mountain: [152, 118, 11], book: [116, 86, 29],
  document: [80, 104, 0], screen: [120, 106, 2], server: [88, 140, 23], flask: [76, 114, 0], coin: [84, 74, 19],
  radio: [120, 96, 0], vehicle: [140, 112, 21], armored: [150, 116, 32], boat: [140, 114, 1], globe: [96, 112, 3], clock: [92, 112, 2],
}
export const TONES = ['blue', 'ochre', 'green', 'purple', 'orange', 'turquoise', 'pink', 'red', 'gray']
export const STAGE = [1000, 600] // x and y in the data go from 0 to 100 and are stretched to this

// Accumulates steps 0..n: what is shown stays until hidden, what is updated stays updated.
export function sceneAt(lesson, n) {
  const props = { ...lesson.scene.elements, ...lesson.scene.links }
  const visible = new Set()
  let freshIds = new Set()
  const indicators = {}
  for (const step of lesson.steps.slice(0, n + 1)) {
    const c = step.scene ?? {}
    freshIds = new Set()
    for (const id of c.hide ?? []) visible.delete(id)
    for (const id of c.show ?? []) { if (!visible.has(id)) freshIds.add(id); visible.add(id) }
    for (const [id, p] of Object.entries(c.update ?? {})) { props[id] = { ...props[id], ...p }; freshIds.add(id) }
    for (const id of c.focus ?? []) freshIds.add(id)
    Object.assign(indicators, step.indicators)
  }
  const list = (group) => Object.keys(group ?? {}).filter((id) => visible.has(id)).map((id) => ({ id, fresh: freshIds.has(id), ...props[id] }))
  const elements = list(lesson.scene.elements)
  const present = new Set(elements.map((e) => e.id))
  return { elements, links: list(lesson.scene.links).filter((l) => present.has(l.from) && present.has(l.to)), indicators }
}

// On small stages (high k) labels lose their icon so they fit.
export const showsIcon = (k) => k <= 1.7
export const textWidth = (t = '', icon) => t.length * 7.6 + (icon ? 42 : 24)
const labelWidth = (text, icon, k) => textWidth(text, showsIcon(k) && icon) * k

// Box taken up by an element. k only enlarges the labels, so they stay readable on small stages.
export function box(e, k = 1) {
  const [w, h, foot] = SHAPES[e.shape].map((v) => v * (e.scale ?? 1))
  const x = (e.at[0] / 100) * STAGE[0], y = (e.at[1] / 100) * STAGE[1]
  const half = Math.max(w, e.label ? labelWidth(e.label, e.icon, k) : 0, e.tag ? labelWidth(e.tag.text, e.tag.icon, k) : 0) / 2
  return { x, y, w, h, foot, x1: x - half, x2: x + half, y1: y - h - (e.tag ? 34 * k : 4), y2: y + 14 + 28 * k }
}

const rectangle = (x, y, w, h) => ({ x1: x - w / 2, x2: x + w / 2, y1: y, y2: y + h })
const overlap = (a, b) => Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1) > 2 && Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1) > 2
const labelBoxes = (elements, k) => elements.flatMap((e) => {
  const c = box(e, k)
  return [e.label && rectangle(c.x, c.y + 14, labelWidth(e.label, e.icon, k), 26 * k), e.tag && rectangle(c.x, c.y - c.h - 30 * k, labelWidth(e.tag.text, e.tag.icon, k), 26 * k)].filter(Boolean)
})

// Links whose label fits without covering anything. With k = 1 they all fit: the validator already warned about those that do not.
export function fittingLabels({ elements, links }, k) {
  const els = Object.fromEntries(elements.map((e) => [e.id, e])), taken = labelBoxes(elements, k)
  for (const e of elements) { const c = box(e); taken.push(rectangle(c.x, c.y - c.h * 0.9, c.w * 0.8, c.h * 0.8)) }
  return links.flatMap((l) => {
    const r = l.label && linkPath(els[l.from], els[l.to])
    if (!r) return []
    const x = (r.x1 + r.x2) / 2, y = (r.y1 + r.y2) / 2 - 13 * k, b = rectangle(x, y, labelWidth(l.label, null, k), 26 * k)
    if (k > 1 && taken.some((o) => overlap(o, b))) return []
    taken.push(b)
    return [{ ...l, x, y }]
  })
}

const bounds = (elements, k) => elements.map((e) => box(e, k)).reduce(
  (a, c) => ({ x1: Math.min(a.x1, c.x1), y1: Math.min(a.y1, c.y1), x2: Math.max(a.x2, c.x2), y2: Math.max(a.y2, c.y2) }),
  { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity })

// Frames the elements in the free area {x, y, w, h} (in pixels).
export function camera(elements, area) {
  if (!elements.length) return { s: 1, k: 1, x: area.x + area.w / 2 - STAGE[0] / 2, y: area.y + area.h / 2 - STAGE[1] / 2 }
  let s, k, b
  for (const target of [0.78, 0.7, 0.62, 0.56]) { // text size on screen: from 11 down to 8 pixels, the largest at which labels do not overlap
    k = 1
    for (let i = 0; i < 7; i++) {
      b = bounds(elements, k)
      s = Math.max(0.05, Math.min(area.w / (b.x2 - b.x1), area.h / (b.y2 - b.y1), 0.95))
      if (i < 6) k = Math.max(1, target / s)
    }
    const l = labelBoxes(elements, k)
    if (k === 1 || !l.some((a, i) => l.slice(i + 1).some((c) => overlap(a, c)))) break
  }
  return { s, k, x: area.x + (area.w - (b.x2 - b.x1) * s) / 2 - b.x1 * s, y: area.y + (area.h - (b.y2 - b.y1) * s) / 2 - b.y1 * s }
}

// Looks for a free corner for the card; if there is none, reserves a strip on the right or bottom (whichever gives better scale).
export function arrange(elements, area, card) {
  const cam = camera(elements, area)
  if (!card) return { cam }
  const corners = [
    { x: area.x + area.w - card.w, y: area.y + area.h - card.h }, { x: area.x + area.w - card.w, y: area.y },
    { x: area.x, y: area.y + area.h - card.h }, { x: area.x, y: area.y },
  ]
  const free = corners.find((c) => !elements.some((e) => {
    const b = box(e, cam.k)
    return b.x1 * cam.s + cam.x < c.x + card.w + 8 && b.x2 * cam.s + cam.x > c.x - 8 && b.y1 * cam.s + cam.y < c.y + card.h + 8 && b.y2 * cam.s + cam.y > c.y - 8
  }))
  if (free) return { cam, corner: free }
  const right = { cam: camera(elements, { ...area, w: Math.max(120, area.w - card.w - 18) }), corner: corners[0] }
  const bottom = { cam: camera(elements, { ...area, h: Math.max(120, area.h - card.h - 18) }), corner: corners[0] }
  // the bottom strip only counts if the diagram really has the 120px the camera assumes
  return area.h - card.h - 18 >= 120 && bottom.cam.s >= right.cam.s ? bottom : right
}

// Start and end points of a link, clipped around both elements.
export function linkPath(a, b) {
  const A = box(a), B = box(b), ay = A.y - A.foot, by = B.y - B.foot, dx = B.x - A.x, dy = by - ay
  const clip = (c) => 1 / Math.sqrt((dx / (c.w / 2 + 12)) ** 2 + (dy / 38) ** 2)
  const ta = clip(A), tb = clip(B)
  if (!(ta + tb < 0.95)) return null
  const oy = -12
  return { x1: A.x + dx * ta, y1: ay + dy * ta + oy, x2: B.x - dx * tb, y2: by - dy * tb + oy }
}
