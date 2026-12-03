import { useEffect, useMemo, useRef, useState } from 'react'
import { Activity as ActivityIcon, ArrowLeft, ArrowUpRight, Download, FileText, FolderGit2, Layers, Mail, MapPin, Orbit, Phone, Terminal, User } from 'lucide-react'
import { EXPERIENCE, MORE_PROJECTS, PROFILE, PROJECTS, SKILLS } from '../../data/content.js'
import { ActivityBody } from '../Activity.jsx'
import Strip, { REPOS } from '../Strip.jsx'
import { GithubIcon, LinkedinIcon } from '../icons.jsx'

export const TABS = [
  { id: 'work', label: 'work', icon: FolderGit2 },
  { id: 'activity', label: 'activity', icon: ActivityIcon },
  { id: 'about', label: 'about.md', icon: User },
  { id: 'stack', label: 'stack.json', icon: Layers },
  { id: 'contact', label: 'contact', icon: Mail },
  { id: 'terminal', label: 'terminal', icon: Terminal },
  { id: 'resume', label: 'resume.pdf', icon: FileText }
]

const ALL = [...PROJECTS, ...MORE_PROJECTS]
const BY_ID = Object.fromEntries(ALL.map(p => [p.id, p]))
// The same families as the solar system: a product and the projects that run on it.
const GROUPS = [
  { name: 'Barkley OKRP', ids: ['estimator', 'mission-control'] },
  { name: 'ZentelAI platform', ids: ['latch', 'commons', 'tasker'] },
  { name: 'GiftEase', ids: ['giftease', 'field', 'flows'] }
]
export const findProject = q => {
  const s = q.toLowerCase().trim()
  return ALL.find(p => p.id === s) || ALL.find(p => p.name.toLowerCase().startsWith(s)) || ALL.find(p => p.name.toLowerCase().includes(s))
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 20000); return () => clearInterval(t) }, [])
  return <span className="tabular-nums">{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
}

// ---------- tabs ----------

function Work({ project, setProject }) {
  const p = BY_ID[project] || PROJECTS[0]
  const r = REPOS[p.repo]
  return (
    <div className="h-full grid @[720px]:grid-cols-[230px_minmax(0,1fr)] min-h-0">
      <nav aria-label="Projects" className="border-b @[720px]:border-b-0 @[720px]:border-r border-white/[0.07] p-3 overflow-y-auto" data-lenis-prevent>
        {GROUPS.map(g => (
          <div key={g.name} className="mb-3">
            <p className="px-2 py-1 text-[11.5px] uppercase tracking-[0.12em] text-mute/80">{g.name}</p>
            <ul className="flex flex-wrap @[720px]:block gap-1">
              {g.ids.filter(id => BY_ID[id]).map(id => {
                const q = BY_ID[id], on = id === p.id
                return (
                  <li key={id}>
                    <button type="button" onClick={() => setProject(id)} aria-current={on}
                      className={`w-full flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-lg text-left text-[14px] transition-colors ${on ? 'bg-white/[0.1] text-ink' : 'text-ink/75 hover:bg-white/[0.05] hover:text-ink'}`}>
                      <span className="truncate">{q.name}</span>
                      <span className="font-mono text-[12px] text-mute tabular-nums">{REPOS[q.repo]?.commits}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
      <article key={p.id} className="overflow-y-auto p-6 @[720px]:p-9 desk-fade" data-lenis-prevent>
        <p className="font-mono text-[12.5px] text-mute">~/work/{p.id}</p>
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <p className="text-[14px] text-mute">{p.org}</p>
          <p className="text-[14px] text-mute">{p.period}</p>
        </div>
        <h2 className="mt-1 text-[clamp(28px,3vw,42px)] font-semibold tracking-[-0.03em] leading-[1.05]">{p.name}</h2>
        {r && <p className="mt-2 flex items-baseline gap-2"><span className="font-mono text-[22px] tabular-nums">{r.commits}</span><span className="text-mute text-[14px]">commits</span></p>}
        <p className="mt-5 text-[16px] leading-relaxed text-ink/90 max-w-[68ch]">{p.summary}</p>
        {p.points && (
          <>
            <h3 className="mt-7 text-[12px] uppercase tracking-[0.12em] text-mute">Key features</h3>
            <ul className="mt-3 grid @[900px]:grid-cols-2 gap-x-8 gap-y-2.5 text-[15px] text-ink/80">
              {p.points.map(pt => (
                <li key={pt} className="grid grid-cols-[14px_minmax(0,1fr)] gap-2"><span className="mt-[9px] w-1 h-1 rounded-full bg-[#ffb070]" aria-hidden /><span>{pt}</span></li>
              ))}
            </ul>
          </>
        )}
        {r && <div className="mt-7 max-w-[560px]"><Strip months={r.months} /></div>}
        <div className="flex flex-wrap gap-1.5 mt-6">{p.stack.map(t => <span key={t} className="chip">{t}</span>)}</div>
      </article>
    </div>
  )
}

function About() {
  return (
    <div className="p-6 @[720px]:p-9 grid @[860px]:grid-cols-[260px_minmax(0,1fr)] gap-8">
      <div>
        <div className="relative aspect-[4/5] max-w-[260px] rounded-xl overflow-hidden bg-[#f4f4f3] ring-1 ring-white/10">
          <img src="/profile-photo.jpg" alt="Feroz Khan" className="absolute inset-0 w-full h-full object-cover object-[50%_30%]" />
        </div>
        <dl className="mt-5 space-y-3 text-[14px]">
          <div><dt className="text-mute">Education</dt><dd>B.E. Information Science, NMAM Institute of Technology, Nitte, 2020 to 2023</dd></div>
          <div><dt className="text-mute">Languages</dt><dd>English, Hindi, Kannada, Urdu; conversational Tamil and Malayalam</dd></div>
        </dl>
      </div>
      <div>
        <p className="font-mono text-[12.5px] text-mute"># about.md</p>
        <h2 className="mt-2 text-[clamp(26px,2.8vw,38px)] font-semibold tracking-[-0.025em] leading-[1.1] max-w-[22ch]">Backend and security engineer who also ships the screens</h2>
        <div className="mt-5 space-y-3 text-[16px] leading-relaxed text-mute max-w-[64ch]">
          <p>I work at ZentelAI, where I build the systems that connect platforms, customers and AI: identity, APIs, integrations and the infrastructure that makes products actually work.</p>
          <p>Most of what I ship is TypeScript on Node, NestJS and Next.js, with PostgreSQL underneath. I care about security from the first commit: tenant isolation, signed tokens, verified webhooks and defences against prompt injection.</p>
        </div>
        <div className="mt-8 border-t border-white/[0.08] pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6">
            <h3 className="text-[19px] font-semibold">{EXPERIENCE.role}</h3>
            <p className="text-mute text-[14px]">{EXPERIENCE.period}</p>
          </div>
          <p className="text-[14px] mt-1">{EXPERIENCE.company} <span className="text-mute inline-flex items-center gap-1 ml-2"><MapPin className="w-3.5 h-3.5" />{EXPERIENCE.location}</span></p>
          <ul className="mt-4 space-y-2.5 text-[15px] text-ink/85">
            {EXPERIENCE.points.map(pt => (
              <li key={pt} className="grid grid-cols-[14px_minmax(0,1fr)] gap-2"><span className="mt-[9px] w-1 h-1 rounded-full bg-white/50" aria-hidden /><span>{pt}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function Stack() {
  return (
    <div className="p-6 @[720px]:p-9">
      <p className="font-mono text-[12.5px] text-mute">stack.json</p>
      <h2 className="mt-2 text-[clamp(26px,2.8vw,38px)] font-semibold tracking-[-0.025em]">The tools I reach for</h2>
      <div className="grid @[560px]:grid-cols-2 @[960px]:grid-cols-4 gap-x-8 gap-y-8 mt-8">
        {SKILLS.map(s => (
          <div key={s.group} className="border-t border-white/20 pt-3">
            <h3 className="font-semibold text-[15px]">{s.group}</h3>
            <ul className="mt-2 flex flex-wrap gap-1.5">{s.items.map(i => <li key={i} className="chip">{i}</li>)}</ul>
          </div>
        ))}
      </div>
    </div>
  )
}

function Contact() {
  const rows = [
    { icon: Mail, label: PROFILE.email, href: `mailto:${PROFILE.email}` },
    { icon: Phone, label: PROFILE.phone, href: `tel:${PROFILE.phone.replace(/\s/g, '')}` },
    { icon: GithubIcon, label: 'github.com/ferozcodez', href: PROFILE.github },
    { icon: LinkedinIcon, label: 'linkedin.com/in/ferozcodez', href: PROFILE.linkedin },
    { icon: MapPin, label: PROFILE.location }
  ]
  return (
    <div className="p-6 @[720px]:p-9 h-full flex flex-col justify-center">
      <h2 className="text-[clamp(30px,4vw,56px)] font-semibold leading-[1] tracking-[-0.035em] max-w-[16ch]">Building something that has to be secure? Let’s talk.</h2>
      <ul className="mt-8 max-w-[520px] border-t border-white/10 text-[15px]">
        {rows.map(({ icon: Icon, label, href }) => {
          const inner = <><Icon className="w-4 h-4 shrink-0" /><span className="truncate">{label}</span>{href && <ArrowUpRight className="w-4 h-4 ml-auto shrink-0" />}</>
          return (
            <li key={label} className="border-b border-white/10">
              {href
                ? <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="flex items-center gap-3 py-3 text-ink/80 hover:text-ink">{inner}</a>
                : <div className="flex items-center gap-3 py-3 text-mute">{inner}</div>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Resume() {
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-white/[0.07]">
        <p className="font-mono text-[12.5px] text-mute">FEROZ_KHAN_Resume.pdf</p>
        <a href={PROFILE.resume} download className="btn btn-signal !min-h-8 !px-3.5 !text-[13px]"><Download className="w-3.5 h-3.5" /> Download</a>
      </div>
      <iframe title="Résumé" src={`${PROFILE.resume}#view=FitH`} className="flex-1 w-full bg-[#2a2b2e]" />
    </div>
  )
}

// A small shell. Commands open tabs, list projects, or switch back to the solar system.
function Shell({ go, onExit, onSpace, active }) {
  const [lines, setLines] = useState([
    { t: 'out', s: 'feroz.codes shell. Type "help" to see what it can do.' }
  ])
  const [input, setInput] = useState('')
  const [hist, setHist] = useState([])
  const [hi, setHi] = useState(-1)
  const end = useRef(null), field = useRef(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [lines])
  useEffect(() => { if (active) field.current?.focus({ preventScroll: true }) }, [active])

  const run = raw => {
    const cmd = raw.trim()
    const [name, ...rest] = cmd.split(/\s+/)
    const arg = rest.join(' ')
    const out = []
    const say = s => out.push({ t: 'out', s })
    switch ((name || '').toLowerCase()) {
      case '': break
      case 'help':
        ;[
          'whoami            who I am',
          'ls                list projects',
          'open <project>    open a project, e.g. "open latch"',
          'stack             tools I use',
          'activity          commit activity',
          'contact           how to reach me',
          'resume            open my résumé',
          'space             switch to the solar system',
          'clear             clear the screen',
          'exit              back to the desk'
        ].forEach(say)
        break
      case 'whoami':
        say(`${PROFILE.name}: software engineer at ZentelAI.`)
        say('Full-stack in TypeScript: identity and SSO, APIs, integrations and AI agents.')
        say(`${PROFILE.location}. Open to new opportunities.`)
        break
      case 'ls': case 'projects':
        ALL.forEach(p => say(`${p.id.padEnd(18)}${String(REPOS[p.repo]?.commits ?? '').padStart(4)} commits   ${p.name}`))
        break
      case 'open': case 'cd': case 'cat': {
        const p = arg && findProject(arg)
        if (p) { say(`opening ${p.name}…`); go('work', p.id) }
        else say(arg ? `no project called "${arg}". Try "ls".` : 'usage: open <project>')
        break
      }
      case 'stack': case 'skills':
        SKILLS.forEach(s => say(`${(s.group + ':').padEnd(24)}${s.items.join(', ')}`))
        break
      case 'activity': say('opening activity…'); go('activity'); break
      case 'about': say('opening about.md…'); go('about'); break
      case 'contact':
        say(`email     ${PROFILE.email}`); say(`phone     ${PROFILE.phone}`)
        say('github    github.com/ferozcodez'); say('linkedin  linkedin.com/in/ferozcodez')
        break
      case 'resume': case 'cv': say('opening resume.pdf…'); go('resume'); break
      case 'space': say('switching to space mode…'); setTimeout(onSpace, 350); break
      case 'exit': case 'logout': onExit(); break
      case 'clear': setLines([]); return
      case 'sudo': say('Permission denied. Nice try, though.'); break
      default: say(`command not found: ${name}. Type "help".`)
    }
    setLines(l => [...l, { t: 'in', s: cmd }, ...out])
  }

  return (
    <div className="h-full overflow-y-auto p-5 font-mono text-[13.5px] leading-[1.65] text-[#d7dae0]" data-lenis-prevent onClick={() => field.current?.focus({ preventScroll: true })}>
      {lines.map((l, i) => (
        <div key={i} className="whitespace-pre-wrap [overflow-wrap:anywhere]">
          {l.t === 'in' ? <><span className="text-[#7fbf9a]">feroz@desk</span><span className="text-mute">:~$ </span>{l.s}</> : <span className="text-ink/80">{l.s}</span>}
        </div>
      ))}
      <form ref={end} className="flex" onSubmit={e => { e.preventDefault(); if (input.trim()) setHist(h => [input, ...h]); setHi(-1); run(input); setInput('') }}>
        <label htmlFor="shell" className="shrink-0"><span className="text-[#7fbf9a]">feroz@desk</span><span className="text-mute">:~$&nbsp;</span></label>
        <input id="shell" ref={field} value={input} onChange={e => setInput(e.target.value)} autoComplete="off" spellCheck={false} autoCapitalize="off"
          onKeyDown={e => {
            if (e.key === 'ArrowUp' && hist.length) { e.preventDefault(); const n = Math.min(hi + 1, hist.length - 1); setHi(n); setInput(hist[n]) }
            if (e.key === 'ArrowDown') { e.preventDefault(); const n = hi - 1; setHi(n); setInput(n >= 0 ? hist[n] : '') }
          }}
          className="flex-1 bg-transparent outline-none caret-[#ffb070] min-w-0" aria-label="Shell command" />
      </form>
    </div>
  )
}

// ---------- the window ----------

// Window buttons that behave like the real ones: close and minimise go back to the desk, maximise fills the browser.
function WindowButtons({ onClose, onMinimise, onMaximise, full }) {
  const btn = 'group/w w-3 h-3 rounded-full grid place-items-center text-[9px] leading-none font-bold text-black/60'
  return (
    <span className="group flex gap-1.5">
      <button type="button" onClick={onClose} aria-label="Close" title="Close" className={`${btn} bg-[#ff5f57]`}><span className="opacity-0 group-hover:opacity-100">×</span></button>
      <button type="button" onClick={onMinimise} aria-label="Minimise" title="Minimise" className={`${btn} bg-[#febc2e]`}><span className="opacity-0 group-hover:opacity-100">−</span></button>
      <button type="button" onClick={onMaximise} aria-label={full ? 'Restore' : 'Maximise'} title={full ? 'Restore' : 'Maximise'} className={`${btn} bg-[#28c840]`}><span className="opacity-0 group-hover:opacity-100">{full ? '−' : '+'}</span></button>
    </span>
  )
}

export default function DeskOS({ tab, setTab, project, setProject, onExit, onSpace, open, full, setFull }) {
  const current = TABS.find(t => t.id === tab) || TABS[0]
  const go = (t, id) => { if (id) setProject(id); setTab(t) }
  const body = useMemo(() => ({
    work: <Work project={project} setProject={setProject} />,
    activity: <div className="p-6 @[720px]:p-9"><ActivityBody compact /></div>,
    about: <About />,
    stack: <Stack />,
    contact: <Contact />,
    resume: <Resume />
  }), [project, setProject])

  return (
    <div className="desk-os @container h-full flex flex-col">
      <div className="flex items-center gap-3 h-10 px-3 border-b border-white/[0.07] text-[12.5px] text-mute shrink-0">
        <WindowButtons onClose={onExit} onMinimise={onExit} onMaximise={() => setFull(f => !f)} full={full} />
        <button type="button" onClick={onExit} className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-white/[0.07] hover:text-ink">
          <ArrowLeft className="w-3.5 h-3.5" /> Desk <kbd className="ml-1 font-mono text-[10.5px] px-1 rounded border border-white/15">Esc</kbd>
        </button>
        <span className="flex-1 text-center truncate">feroz.codes — {current.label}</span>
        <button type="button" onClick={onSpace} className="hidden @[560px]:inline-flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-white/[0.07] hover:text-ink"><Orbit className="w-3.5 h-3.5" /> Space</button>
        <Clock />
      </div>
      <div role="tablist" aria-label="Sections" className="flex gap-1 px-2 pt-2 border-b border-white/[0.07] overflow-x-auto shrink-0 [scrollbar-width:none]">
        {TABS.map(t => {
          const on = t.id === current.id
          return (
            <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => setTab(t.id)}
              className={`shrink-0 inline-flex items-center gap-2 px-3.5 h-9 rounded-t-lg text-[13px] whitespace-nowrap border border-b-0 transition-colors ${on ? 'bg-[#15171b] border-white/[0.09] text-ink' : 'border-transparent text-mute hover:text-ink hover:bg-white/[0.04]'}`}>
              <t.icon className="w-3.5 h-3.5" />{t.label}
            </button>
          )
        })}
      </div>
      <div role="tabpanel" className="flex-1 min-h-0 bg-[#15171b] overflow-y-auto" data-lenis-prevent>
        {current.id === 'terminal'
          ? <Shell go={go} onExit={onExit} onSpace={onSpace} active={open && current.id === 'terminal'} />
          : <div key={current.id} className="h-full desk-fade">{body[current.id]}</div>}
      </div>
    </div>
  )
}
