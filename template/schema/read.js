import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { validateCourse, coursesFolder } from './course.js'

// Reads and validates every folder in courses/. Each folder has course.json and one JSON file per lesson.
export function readCourses(folder = coursesFolder) {
  if (!existsSync(folder)) return []
  return readdirSync(folder, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => {
    const dir = join(folder, d.name), bad = []
    const json = (f) => { try { return JSON.parse(readFileSync(join(dir, f), 'utf8')) } catch (e) { bad.push(`${f}: ${e.code === 'ENOENT' ? 'missing file' : 'invalid JSON, ' + e.message}`) } }
    const course = json('course.json'), lessons = {}
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'course.json')) { const a = json(f); if (a) lessons[f.slice(0, -5)] = a }
    if (bad.length) return { folder: d.name, errors: bad, warnings: [] }
    const r = validateCourse({ course, lessons })
    if (r.course && r.course.id !== d.name) r.errors.push(`course.json › id: is "${r.course.id}" but the folder is called "${d.name}"`)
    return { folder: d.name, ...r }
  })
}
