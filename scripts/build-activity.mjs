// Builds src/data/activity.json from local git history.
// Only dates and per-project commit counts are written: no messages, hashes or file names,
// because most of these repositories are private client work.
//
// Usage:
//   node scripts/build-activity.mjs "Latch=../ZentelAI/latch" "GiftEase Web=../ZentelAI/gifteaseweb" ...
// The author defaults to `git config user.email`; override with AUTHOR_EMAIL.
// Projects with fewer than MIN_COMMITS commits (default 10) are left out entirely.
import { execFileSync } from 'node:child_process'
import { writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const author = process.env.AUTHOR_EMAIL || execFileSync('git', ['config', 'user.email'], { encoding: 'utf8' }).trim()
const specs = process.argv.slice(2)
const minCommits = Number(process.env.MIN_COMMITS || 10)
if (!specs.length || !author) {
  console.error('Pass one or more "Display name=path/to/repo" arguments, and set a git user.email.')
  process.exit(1)
}

const days = {}
const repos = []
for (const spec of specs) {
  const i = spec.indexOf('=')
  const name = spec.slice(0, i)
  const dir = path.resolve(spec.slice(i + 1))
  const out = execFileSync('git', ['-C', dir, 'log', '--all', '--no-merges', `--author=${author}`,
    '--date=format:%Y-%m-%d', '--format=%ad%x09%aI%x09%s'], { encoding: 'utf8', maxBuffer: 64 << 20 })
  // A rebased or cherry-picked commit keeps its author date and subject, so that pair dedupes copies across branches.
  const seen = new Set()
  const months = {}, repoDays = {}
  let commits = 0, first = null, last = null
  for (const line of out.split('\n')) {
    if (!line) continue
    const [day, stamp, subject] = line.split('\t')
    const key = stamp + subject
    if (seen.has(key)) continue
    seen.add(key)
    commits++
    repoDays[day] = (repoDays[day] || 0) + 1
    months[day.slice(0, 7)] = (months[day.slice(0, 7)] || 0) + 1
    if (!first || day < first) first = day
    if (!last || day > last) last = day
  }
  if (commits < minCommits) { console.log(`  skipped ${name}: ${commits} commits`); continue }
  for (const [d, n] of Object.entries(repoDays)) days[d] = (days[d] || 0) + n
  repos.push({ name, commits, first, last, months })
}

repos.sort((a, b) => b.commits - a.commits)
const total = repos.reduce((s, r) => s + r.commits, 0)
const sortedDays = Object.fromEntries(Object.entries(days).sort(([a], [b]) => a.localeCompare(b)))
const today = new Date()
const generated = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

mkdirSync(path.join(root, 'src/data'), { recursive: true })
writeFileSync(path.join(root, 'src/data/activity.json'),
  JSON.stringify({ generated, total, repos, days: sortedDays }, null, 2) + '\n')
console.log(`${total} commits across ${repos.length} repositories`)
for (const r of repos) console.log(`  ${String(r.commits).padStart(4)}  ${r.name}  (${r.first} to ${r.last})`)
