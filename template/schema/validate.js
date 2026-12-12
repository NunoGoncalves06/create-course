import { readCourses } from './read.js'
const courses = readCourses(process.argv[2])
if (!courses.length) { console.error('There are no courses to validate.'); process.exit(1) }
for (const c of courses) {
  console.log(`${c.errors.length ? 'ERROR' : 'OK'}  ${c.folder}  (${c.errors.length} errors, ${c.warnings.length} warnings)`)
  c.errors.forEach((e) => console.log('  error    ' + e))
  c.warnings.forEach((e) => console.log('  warning  ' + e))
}
process.exit(courses.some((c) => c.errors.length) ? 1 : 0)
