import activity from '../data/activity.json'

// Every month from the first commit to today, so all project strips share one time axis.
export const AXIS = (() => {
  let [y, m] = Object.keys(activity.days)[0].split('-').map(Number)
  const [ey, em] = activity.generated.split('-').map(Number)
  const out = []
  while (y < ey || (y === ey && m <= em)) {
    out.push(`${y}-${String(m).padStart(2, '0')}`)
    if (++m > 12) { m = 1; y++ }
  }
  return out
})()
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const axisLabel = ym => `${MONTH[Number(ym.slice(5)) - 1]} ${ym.slice(0, 4)}`
export const REPOS = Object.fromEntries(activity.repos.map(r => [r.name, r]))

// A project's commits per month on the shared axis.
export default function Strip({ months }) {
  const max = Math.max(...AXIS.map(m => months[m] || 0))
  return (
    <div>
      <div className="flex items-end gap-[3px] h-10" aria-hidden>
        {AXIS.map(m => {
          const n = months[m] || 0
          return <span key={m} title={`${axisLabel(m)}: ${n}`} className={`flex-1 rounded-[2px] ${n ? 'bg-white/75' : 'bg-white/10'}`}
            style={{ height: n ? `${Math.max(10, (n / max) * 100)}%` : '2px' }} />
        })}
      </div>
      <div className="flex justify-between text-[13px] text-mute mt-1.5"><span>{axisLabel(AXIS[0])}</span><span>{axisLabel(AXIS[AXIS.length - 1])}</span></div>
    </div>
  )
}
