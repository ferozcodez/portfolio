import { Component, Suspense, lazy, useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowUpRight, Download, Mail, MapPin, Menu, Monitor, Orbit, Phone, X } from 'lucide-react'
import { PROFILE, PROJECTS, MORE_PROJECTS, EXPERIENCE, SKILLS } from './data/content.js'
import activity from './data/activity.json'
import Activity, { isActive } from './components/Activity.jsx'
import { GithubIcon, LinkedinIcon } from './components/icons.jsx'
import Strip, { AXIS, axisLabel, REPOS } from './components/Strip.jsx'
import { openDeskTab, useMode } from './lib/mode.js'
import { scrollToTop, startSmoothScroll } from './lib/scroll.js'

const World = lazy(() => import('./components/World.jsx'))
const Desk = lazy(() => import('./components/desk/Desk.jsx'))
const NODE_LABEL = {
  estimator: 'Estimator', latch: 'Latch', commons: 'Commons', 'mission-control': 'Mission Control',
  field: 'Field', giftease: 'GiftEase', tasker: 'Tasker', flows: 'Node-RED flows'
}
const LINKS = [['work', 'Work'], ['activity', 'Activity'], ['about', 'About'], ['stack', 'Stack'], ['contact', 'Contact']]


const rise = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-12% 0px' },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
}

// Space (the solar system) or Desk (a computer on a desk). Same content, two ways to explore it.
function ModeSwitch({ mode, setMode, compact = false }) {
  const options = [['space', Orbit, 'Space'], ['desk', Monitor, 'Desk']]
  return (
    <div role="radiogroup" aria-label="Portfolio style" className="glass !rounded-full p-1 flex gap-0.5">
      {options.map(([m, Icon, label]) => (
        <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} title={`${label} mode`}
          className={`inline-flex items-center gap-1.5 h-7 rounded-full text-[13px] font-medium transition-colors ${compact ? 'px-2.5' : 'px-3'} ${mode === m ? 'bg-ink text-ground' : 'text-mute hover:text-ink'}`}>
          <Icon className="w-3.5 h-3.5" /><span className={compact ? 'sr-only' : ''}>{label}</span>
        </button>
      ))}
    </div>
  )
}

function Nav({ mode, setMode }) {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  // In desk mode the links open the matching tab on the computer's screen instead of scrolling.
  const follow = id => e => {
    setOpen(false)
    if (mode !== 'desk') return
    e.preventDefault()
    openDeskTab(id === 'top' ? null : id)
  }
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${solid || open || mode === 'desk' ? 'glass-bar' : ''}`}>
      <nav className="wrap flex items-center justify-between gap-4 h-16 px-[max(5vw,16px)] xl:px-0">
        <a href="#top" onClick={follow('top')} aria-label="feroz.codes, back to top" className="font-semibold tracking-[-0.01em] text-[16px] flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" className="w-7 h-7 rounded-[8px]" />
          <span>feroz<span className="text-mute">.codes</span></span>
        </a>
        <ul className="hidden lg:flex items-center gap-7 text-[15px] text-mute">
          {LINKS.map(([id, label]) => <li key={id}><a href={`#${id}`} onClick={follow(id)} className="hover:text-ink transition-colors">{label}</a></li>)}
        </ul>
        <div className="flex items-center gap-2.5">
          <span className="hidden sm:block"><ModeSwitch mode={mode} setMode={setMode} /></span>
          <span className="sm:hidden"><ModeSwitch mode={mode} setMode={setMode} compact /></span>
          <a href={PROFILE.resume} download className="hidden md:inline-flex btn btn-line glass !rounded-full !min-h-9 !px-4 !text-[14px]">
            <Download className="w-4 h-4" /> Résumé
          </a>
          <button className="lg:hidden -mr-2 p-2.5" onClick={() => setOpen(v => !v)} aria-label="Menu" aria-expanded={open}>
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="lg:hidden px-[max(5vw,16px)] pb-6 text-[18px]">
            {LINKS.map(([id, label]) => (
              <li key={id} className="border-b border-line"><a href={`#${id}`} onClick={follow(id)} className="block py-3.5">{label}</a></li>
            ))}
            <li className="pt-5"><a href={PROFILE.resume} download className="btn btn-signal"><Download className="w-4 h-4" /> Résumé</a></li>
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

// "Scroll" hint at the foot of the hero; it fades away as soon as the visitor starts scrolling.
function ScrollCue() {
  const [gone, setGone] = useState(false)
  useEffect(() => {
    const on = () => setGone(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <div aria-hidden className={`wrap w-full flex justify-center mt-10 text-mute text-[13px] transition-opacity duration-500 ${gone ? 'opacity-0' : 'opacity-100'}`}>
      <span className="flex flex-col items-center gap-2">
        Scroll
        <span className="w-px h-10 bg-gradient-to-b from-white/70 to-transparent scroll-line" />
      </span>
    </div>
  )
}

function Hero() {
  return (
    <section id="top" data-focus="overview" data-side="left" className="relative min-h-[100svh] flex flex-col justify-end band !pb-10 max-[899px]:!pt-[42svh] pointer-events-none">
      <div className="wrap w-full grid min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-8 items-end">
        <div className="pointer-events-auto">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7 }}
            className="inline-flex items-center gap-2 text-[14px] text-ink/85 px-3 py-1.5 glass !rounded-full">
            <span className="relative flex w-2 h-2"><span className="absolute inset-0 rounded-full bg-live animate-ping opacity-50" /><span className="relative w-2 h-2 rounded-full bg-live" /></span>
            <span className="hidden sm:inline">Software Engineer at ZentelAI <span className="text-mute">·</span> </span><span className="sm:hidden">ZentelAI <span className="text-mute">·</span> </span>Open to new opportunities
          </motion.p>
          <h1 className="mt-6 text-[clamp(52px,7.8vw,120px)] font-semibold leading-[0.9] tracking-[-0.045em]" aria-label={PROFILE.name}>
            {PROFILE.name.split(' ').map((word, wi, words) => (
              <span key={word} aria-hidden className="inline-block whitespace-nowrap">
                {word.split('').map((ch, ci) => (
                  <motion.span key={ci} className="inline-block name-sheen"
                    initial={{ opacity: 0, y: '0.5em', filter: 'blur(12px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ delay: 0.55 + (wi * 6 + ci) * 0.045, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
                    {ch}
                  </motion.span>
                ))}
                {wi < words.length - 1 && ' '}
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.15, duration: 0.8 }}
            className="mt-6 flex items-center gap-3 text-[clamp(19px,1.9vw,24px)] font-medium tracking-[-0.01em] text-ink">
            <span className="hidden sm:block h-px w-8 shrink-0 bg-gradient-to-r from-[#ffb070] to-transparent" aria-hidden />
            Full-stack engineer for identity, APIs and AI agents
          </motion.p>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.8 }}
            className="mt-4 text-[clamp(16px,1.35vw,18px)] leading-relaxed max-w-[46ch] text-mute">
            I design and ship secure, production-grade systems in TypeScript: single sign-on, multi-tenant APIs,
            third-party integrations and the AI agents built on top of them.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.45, duration: 0.8 }}
            className="flex flex-wrap items-center gap-3 mt-9">
            <a href="#work" className="btn btn-signal">View my work <ArrowDown className="w-4 h-4" /></a>
            <a href="#contact" className="btn btn-line glass !rounded-full"><Mail className="w-4 h-4" /> Get in touch</a>
            <span className="flex items-center gap-1 ml-1">
              <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="p-2.5 text-mute hover:text-ink"><GithubIcon className="w-5 h-5" /></a>
              <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="p-2.5 text-mute hover:text-ink"><LinkedinIcon className="w-5 h-5" /></a>
            </span>
          </motion.div>
          {/* Map key: one quiet line, so it never sits on top of the planets. */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2, duration: 0.9 }}
            className="mt-10 pt-5 border-t border-white/10 max-w-[560px] text-[13px] text-mute">
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-ink/85">
              <li className="flex items-center gap-2"><span className="dot-sun" aria-hidden />Sun: me</li>
              <li className="flex items-center gap-2"><span className="dot-planet" aria-hidden />Planets: products</li>
              <li className="flex items-center gap-2"><span className="dot-moon" aria-hidden />Moons: projects that run on them</li>
            </ul>
            <p className="mt-2">Sized by commits since {axisLabel(AXIS[0])}. Hover or tap a planet to see its moons and fly in.</p>
          </motion.div>
        </div>
      </div>
      <ScrollCue />
    </section>
  )
}

function Chapter({ p, i }) {
  const r = REPOS[p.repo]
  const side = i % 2 === 0 ? 'left' : 'right'
  return (
    <section id={`project-${p.id}`} data-focus={NODE_LABEL[p.id]} data-side={side}
      className="relative min-h-[100svh] flex items-end min-[900px]:items-center band pt-[48svh] min-[900px]:pt-24 pointer-events-none">
      <div className={`wrap w-full flex ${side === 'right' ? 'min-[900px]:justify-end' : ''}`}>
        <motion.article {...rise} className="glass card-glow pointer-events-auto w-full max-w-[560px] p-6 sm:p-9">
          <div className="flex items-start justify-between gap-4">
            <p className="text-[14px] text-mute">{p.org}</p>
            <p className="text-[14px] text-mute whitespace-nowrap">{p.period}</p>
          </div>
          <h3 className="mt-2 text-[clamp(34px,4vw,48px)] font-semibold tracking-[-0.03em] leading-[1]">{p.name}</h3>
          {r && (
            <p className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-[28px] text-ink tabular-nums leading-none">{r.commits}</span>
              <span className="text-mute text-[14px]">commits</span>
            </p>
          )}
          <p className="mt-5 text-[16px] leading-relaxed text-ink/90">{p.summary}</p>
          <ul className="mt-5 space-y-2 text-[15px] text-mute">
            {p.points.map(pt => (
              <li key={pt} className="grid grid-cols-[14px_minmax(0,1fr)] gap-2">
                <span className="mt-[9px] w-1 h-1 rounded-full bg-white/50" aria-hidden /><span>{pt}</span>
              </li>
            ))}
          </ul>
          {r && <div className="mt-6"><Strip months={r.months} /></div>}
          <div className="flex flex-wrap gap-1.5 mt-5">{p.stack.map(t => <span key={t} className="chip">{t}</span>)}</div>
        </motion.article>
      </div>
    </section>
  )
}

function Work() {
  return (
    <>
      <section id="work" data-focus="overview" data-side="left" className="relative min-h-[80svh] flex items-center band pointer-events-none">
        <div className="wrap w-full">
          <motion.div {...rise} className="max-w-[560px] pointer-events-auto">
            <h2 className="h2">What I have been shipping this year</h2>
            <p className="lede mt-5">
              Six systems, one planet and its moons at a time, starting with what I am building now. Keep scrolling and the camera flies to each. The strip on every card is that project’s commits per month, on the same calendar.
            </p>
          </motion.div>
        </div>
      </section>
      {PROJECTS.map((p, i) => <Chapter key={p.id} p={p} i={i} />)}
      <section data-focus="overview" data-side="left" className="relative band min-h-[70svh] flex items-center pointer-events-none">
        <div className="wrap w-full">
          <motion.h3 {...rise} className="h3">Also this year</motion.h3>
          <div className="grid sm:grid-cols-2 gap-5 mt-6 max-w-[900px]">
            {MORE_PROJECTS.map(p => {
              const r = REPOS[p.repo]
              return (
                <motion.article {...rise} key={p.id} id={`project-${p.id}`} className="glass card-glow pointer-events-auto p-6 scroll-mt-24">
                  <p className="text-[14px] text-mute">{p.org}</p>
                  <h4 className="text-[22px] font-semibold tracking-[-0.01em] mt-1">{p.name}</h4>
                  <p className="text-[14px] text-mute mt-1">{p.period}{r ? `, ${r.commits} commits` : ''}</p>
                  <p className="text-[15px] leading-relaxed mt-3 text-ink/90">{p.summary}</p>
                  {r && <div className="mt-4"><Strip months={r.months} /></div>}
                  <div className="flex flex-wrap gap-1.5 mt-4">{p.stack.map(t => <span key={t} className="chip">{t}</span>)}</div>
                </motion.article>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}

function About() {
  return (
    <section id="about" data-focus="far" className="relative band scroll-mt-16">
      <motion.div {...rise} className="pointer-events-auto wrap glass p-6 sm:p-10 lg:p-14 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-16">
        <div>
          <div className="relative aspect-[4/5] max-w-[420px] rounded-2xl overflow-hidden bg-[#f4f4f3] ring-1 ring-white/10 shadow-[0_30px_60px_-30px_rgb(0_0_0/.9)]">
            <img
              src="/profile-photo.jpg"
              alt="Feroz Khan"
              className="absolute inset-0 w-full h-full object-cover object-[50%_30%]"
              loading="lazy"
              onError={e => { if (!e.currentTarget.src.endsWith('/profile.jpg')) e.currentTarget.src = '/profile.jpg' }}
            />
          </div>
          <dl className="grid grid-cols-2 gap-6 mt-8 max-w-[420px] text-[15px]">
            <div><dt className="text-mute">Education</dt><dd className="mt-1">B.E. Information Science, NMAM Institute of Technology, Nitte, 2020 to 2023</dd></div>
            <div><dt className="text-mute">Languages</dt><dd className="mt-1">English, Hindi, Kannada, Urdu; conversational Tamil and Malayalam</dd></div>
          </dl>
        </div>
        <div>
          <h2 className="h2 max-w-[20ch]">Backend and security engineer who also ships the screens</h2>
          <div className="mt-6 space-y-4 text-[17px] leading-relaxed text-mute max-w-[62ch]">
            <p>I work at ZentelAI, where I build the systems that connect platforms, customers and AI: identity, APIs, integrations and the infrastructure that makes products actually work.</p>
            <p>Most of what I ship is TypeScript on Node, NestJS and Next.js, with PostgreSQL underneath. I care about security from the first commit: tenant isolation, signed tokens, verified webhooks and defences against prompt injection.</p>
          </div>
          <div className="mt-10 border-t border-line pt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h3 className="h3">{EXPERIENCE.role}</h3>
              <p className="text-mute text-[15px] whitespace-nowrap">{EXPERIENCE.period}</p>
            </div>
            <p className="text-[15px] mt-1">{EXPERIENCE.company} <span className="text-mute inline-flex items-center gap-1 ml-2"><MapPin className="w-3.5 h-3.5" />{EXPERIENCE.location}</span></p>
            <ul className="mt-5 space-y-3 text-[16px]">
              {EXPERIENCE.points.map(pt => (
                <li key={pt} className="grid grid-cols-[14px_minmax(0,1fr)] gap-2">
                  <span className="mt-[10px] w-1 h-1 rounded-full bg-white/50" aria-hidden /><span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

function Stack() {
  return (
    <section id="stack" data-focus="far" className="relative band scroll-mt-16">
      <motion.div {...rise} className="pointer-events-auto wrap glass p-6 sm:p-10 lg:p-14">
        <h2 className="h2 max-w-[20ch]">The tools I reach for</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10 mt-12">
          {SKILLS.map(s => (
            <div key={s.group} className="border-t border-white/25 pt-4">
              <h3 className="font-semibold text-[17px]">{s.group}</h3>
              <ul className="mt-3 text-[15px] text-mute">
                {s.items.map(i => <li key={i} className="py-1.5 border-b border-line hover:text-ink transition-colors">{i}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

function Contact() {
  const rows = [
    { icon: Phone, label: PROFILE.phone, href: `tel:${PROFILE.phone.replace(/\s/g, '')}` },
    { icon: MapPin, label: PROFILE.location },
    { icon: GithubIcon, label: 'github.com/ferozcodez', href: PROFILE.github },
    { icon: LinkedinIcon, label: 'linkedin.com/in/ferozcodez', href: PROFILE.linkedin }
  ]
  return (
    <section id="contact" data-focus="far" className="relative band scroll-mt-16">
      <div className="pointer-events-auto wrap glass p-6 sm:p-10 lg:p-14 grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-10 items-end">
        <motion.div {...rise}>
          <h2 className="text-[clamp(40px,6vw,80px)] font-semibold leading-[0.95] tracking-[-0.035em] max-w-[14ch]">Building something that has to be secure? Let’s talk.</h2>
          <a href={`mailto:${PROFILE.email}`} className="inline-block mt-8 text-[clamp(22px,3.2vw,40px)] font-semibold tracking-[-0.02em] underline decoration-1 decoration-white/30 underline-offset-[8px] hover:decoration-white [overflow-wrap:anywhere]">
            {PROFILE.email}
          </a>
        </motion.div>
        <ul className="text-[16px] border-t border-white/10">
          {rows.map(({ icon: Icon, label, href }) => {
            const inner = <><Icon className="w-4 h-4 shrink-0" /><span className="truncate">{label}</span>{href && <ArrowUpRight className="w-4 h-4 ml-auto shrink-0" />}</>
            return (
              <li key={label} className="border-b border-white/10">
                {href
                  ? <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="flex items-center gap-3 py-3.5 hover:bg-white/[0.03] text-mute hover:text-ink transition-colors">{inner}</a>
                  : <div className="flex items-center gap-3 py-3.5 text-mute">{inner}</div>}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export default function App() {
  const still = useReducedMotion()
  useEffect(() => startSmoothScroll(), [])
  // Glass highlight follows the pointer.
  useEffect(() => {
    const move = e => {
      const g = e.target.closest?.('.glass')
      if (!g) return
      const r = g.getBoundingClientRect()
      g.style.setProperty('--mx', `${e.clientX - r.left}px`)
      g.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])
  const [mode, setMode] = useMode()
  // Coming back from the desk, start the flight from the top.
  useEffect(() => { if (mode === 'space') scrollToTop() }, [mode])
  return (
    <MotionConfig reducedMotion="user">
      <Nav mode={mode} setMode={setMode} />
      {mode === 'desk' ? (
        <SceneBoundary>
          <Suspense fallback={null}>
            <Desk still={still} onSpace={() => setMode('space')} />
          </Suspense>
        </SceneBoundary>
      ) : (
        <>
          <SceneBoundary>
            <Suspense fallback={null}>
              <World still={still} />
            </Suspense>
          </SceneBoundary>
          <main className="relative z-10 pointer-events-none">
            <Hero />
            <Work />
            <Activity />
            <About />
            <Stack />
            <Contact />
          </main>
          <footer className="relative z-10 bg-[#070809] text-mute text-[14px] px-[max(5vw,16px)] py-8">
            <div className="wrap flex flex-wrap justify-between gap-3">
              <span>© {new Date().getFullYear()} Feroz Khan</span>
              <span>Built with React Three Fiber. Commit data refreshed {activity.generated}.</span>
            </div>
          </footer>
        </>
      )}
    </MotionConfig>
  )
}
