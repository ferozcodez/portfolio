import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import activity from '../data/activity.json'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LEVELS = [0, 1, 3, 6, 11] // lower bound of each colour step

const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const monthName = ym => { const [y, m] = ym.split('-'); return `${MONTHS[m - 1]} ${y}` }
const level = n => LEVELS.reduce((l, min, i) => (n >= min ? i : l), 0)
const fmt = n => n.toLocaleString('en-US')

export function isActive(repo) {
  return (parse(activity.generated) - parse(repo.last)) / 86400000 <= 60
}

export function useStats() {
  return useMemo(() => {
    const days = activity.days
    const start = parse(Object.keys(days)[0])
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7)) // back to Monday
    const end = parse(activity.generated)
    const weeks = []
    let streak = 0, best = 0
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const k = key(d), n = days[k] || 0
      if (d.getDay() === 1 || !weeks.length) weeks.push([])
      weeks[weeks.length - 1].push({ k, n, month: d.getMonth(), date: d.getDate() })
      streak = n ? streak + 1 : 0
      best = Math.max(best, streak)
    }
    const months = {}
    for (const [k, n] of Object.entries(days)) months[k.slice(0, 7)] = (months[k.slice(0, 7)] || 0) + n
    const [busiest, busiestN] = Object.entries(months).sort((a, b) => b[1] - a[1])[0]
    return {
      weeks,
      months,
      busiest: monthName(busiest),
      busiestN,
      streak: best,
      activeDays: Object.keys(days).length,
      since: monthName(Object.keys(days)[0].slice(0, 7))
    }
  }, [])
}

function Heatmap({ weeks }) {
  const wrap = useRef(null)
  const [cell, setCell] = useState(14)
  const [tip, setTip] = useState(null)
  const gap = 3, labelW = 30

  useLayoutEffect(() => {
    const el = wrap.current
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth - labelW
      setCell(Math.max(11, Math.min(20, Math.floor(w / weeks.length - gap))))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [weeks.length])

  // On narrow screens the grid scrolls; start at the latest weeks.
  useEffect(() => { wrap.current.scrollLeft = wrap.current.scrollWidth }, [cell])

  const onMove = e => {
    const t = e.target.closest('[data-k]')
    if (!t) return setTip(null)
    const r = t.getBoundingClientRect()
    setTip({ x: r.left + r.width / 2, y: r.top, k: t.dataset.k, n: Number(t.dataset.n) })
  }

  return (
    <div className="relative">
      <div ref={wrap} className="overflow-x-auto pb-2" onPointerMove={onMove} onPointerLeave={() => setTip(null)}>
        <div
          className="grid w-max"
          style={{ gridTemplateColumns: `${labelW}px repeat(${weeks.length}, ${cell}px)`, gridTemplateRows: `18px repeat(7, ${cell}px)`, gap }}
          role="img"
          aria-label="Commits per day, one square per day, darker means fewer commits"
        >
          <span />
          {weeks.map((w, i) => (
            <span key={i} className="text-[13px] text-mute whitespace-nowrap leading-none">
              {w.find(d => d.date === 1) || i === 0 ? MONTHS[(w.find(d => d.date === 1) || w[0]).month] : ''}
            </span>
          ))}
          {[0, 1, 2, 3, 4, 5, 6].map(row => (
            <FragmentRow key={row} row={row} weeks={weeks} />
          ))}
        </div>
      </div>
      {tip && (
        <div
          className="fixed z-50 -translate-x-1/2 -translate-y-full -mt-2 px-2.5 py-1.5 rounded-md bg-ink text-ground text-[13px] font-medium whitespace-nowrap pointer-events-none tabular-nums"
          style={{ left: tip.x, top: tip.y - 6 }}
        >
          {tip.n ? `${tip.n} commit${tip.n === 1 ? '' : 's'}` : 'No commits'} · {parse(tip.k).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      )}
    </div>
  )
}

function FragmentRow({ row, weeks }) {
  return (
    <>
      <span className="text-[13px] text-mute leading-none self-center">{row === 0 ? 'Mon' : row === 2 ? 'Wed' : row === 4 ? 'Fri' : ''}</span>
      {weeks.map((w, i) => {
        const d = w[row] // weeks start on Monday; only the current week can be short
        return d
          ? <span key={i} data-k={d.k} data-n={d.n} className={`heat l${level(d.n)}`} />
          : <span key={i} />
      })}
    </>
  )
}

// The activity content on its own, so the desk screen can show it too. `compact` tightens it for a window.
export function ActivityBody({ compact = false }) {
  const s = useStats()
  const max = activity.repos[0].commits
  const figures = [
    [(activity.total / s.activeDays).toFixed(1), 'commits per active day'],
    [s.activeDays, 'days with a commit'],
    [`${s.streak} days`, 'longest streak'],
    [s.busiest, `busiest month, ${s.busiestN} commits`]
  ]
  return (
    <>
        <h2 className={compact ? 'text-[clamp(22px,2.6vw,32px)] font-semibold tracking-[-0.02em] leading-tight max-w-[26ch]' : 'h2 max-w-[22ch]'}>{fmt(activity.total)} commits across {activity.repos.length} codebases since {s.since}</h2>
        <p className="lede mt-4 max-w-[62ch]">
          Counted from my own git history on {parse(activity.generated).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}. Most of it is private client work, so this shows when I shipped, not what.
        </p>

        <dl className={`grid grid-cols-2 ${compact ? '@[640px]:grid-cols-4 mt-6' : 'lg:grid-cols-4 mt-10'} gap-x-6 gap-y-5 border-t border-line pt-6`}>
          {figures.map(([v, l]) => (
            <div key={l}>
              <dt className="sr-only">{l}</dt>
              <dd className={`${compact ? 'text-[26px]' : 'text-[clamp(26px,3.4vw,40px)]'} font-semibold tracking-[-0.02em] leading-none tabular-nums whitespace-nowrap`}>{v}</dd>
              <dd className="text-mute text-[14px] mt-2">{l}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10">
          <Heatmap weeks={s.weeks} />
          <div className="flex items-center gap-2 mt-3 text-[13px] text-mute">
            Fewer
            {LEVELS.map((_, i) => <span key={i} className={`heat l${i} inline-block w-3 h-3`} />)}
            More
          </div>
        </div>

        <div className={`grid gap-10 ${compact ? 'mt-10' : 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] mt-14'}`}>
          <div>
            <h3 className="h3">By project</h3>
            <p className="text-mute mt-2 max-w-[40ch]">White marks a codebase I committed to in the last 60 days.</p>
          </div>
          <ul className="space-y-2.5">
            {activity.repos.map(r => (
              <li key={r.name} className="grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)_3.5rem] items-center gap-3 text-[15px]">
                <span className="truncate">{r.name}</span>
                <span className="h-2.5 rounded-sm bg-line/60 overflow-hidden">
                  <span className={`block h-full rounded-sm ${isActive(r) ? 'bg-ink' : 'bg-white/25'}`} style={{ width: `${Math.max(1, (r.commits / max) * 100)}%` }} />
                </span>
                <span className="text-right tabular-nums text-mute">{fmt(r.commits)}</span>
              </li>
            ))}
          </ul>
        </div>

        <details className="mt-8 text-[14px] text-mute">
          <summary className="cursor-pointer hover:text-ink">Monthly totals as a table</summary>
          <div className="overflow-x-auto mt-3">
            <table className="tabular-nums">
              <thead><tr><th className="text-left pr-6 font-medium">Month</th><th className="text-right font-medium">Commits</th></tr></thead>
              <tbody>
                {Object.entries(s.months).sort().map(([m, n]) => (
                  <tr key={m}><td className="pr-6">{monthName(m)}</td><td className="text-right">{n}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
    </>
  )
}

export default function Activity() {
  return (
    <section id="activity" data-focus="far" className="relative band scroll-mt-16">
      <div className="pointer-events-auto wrap glass p-6 sm:p-10 lg:p-14">
        <ActivityBody />
      </div>
    </section>
  )
}
