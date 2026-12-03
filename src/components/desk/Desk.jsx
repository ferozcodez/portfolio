import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { MonitorUp, Orbit } from 'lucide-react'
import { DESK_OPEN } from '../../lib/mode.js'
import { setPageScroll } from '../../lib/scroll.js'
import { DeskObjects, DeskRig } from './DeskScene.jsx'
import { Precompile } from '../World.jsx'
import DeskOS, { TABS } from './DeskOS.jsx'

// Desk mode: a computer on a desk. Click the monitor (or a nav link) and the camera flies into the screen,
// which becomes a small OS with tabs for the same content as the solar-system page.
export default function Desk({ still, onSpace }) {
  const [view, setView] = useState('desk')
  const [tab, setTab] = useState('work')
  const [project, setProject] = useState('estimator')
  const [ready, setReady] = useState(false)
  const [full, setFull] = useState(false)
  const [dpr, setDpr] = useState(1.75)
  const overlay = useRef(null)
  const hoverRef = useRef(null)
  const shared = useMemo(() => ({ zoom: 0 }), [])

  useEffect(() => {
    setPageScroll(false)
    return () => { setPageScroll(true); document.body.style.cursor = '' }
  }, [])

  // Nav links and the shell ask for a tab; a null tab means "back to the desk".
  useEffect(() => {
    const on = e => {
      const { tab: t, project: p } = e.detail
      if (!t) return setView('desk')
      if (TABS.some(x => x.id === t)) setTab(t)
      if (p) setProject(p)
      setView('screen')
    }
    window.addEventListener(DESK_OPEN, on)
    return () => window.removeEventListener(DESK_OPEN, on)
  }, [])

  useEffect(() => {
    const key = e => { if (e.key === 'Escape' && view === 'screen') { setFull(false); setView('desk') } }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [view])

  return (
    <div className="fixed inset-0 z-0">
      <div className="absolute inset-0 transition-opacity duration-[1200ms]" style={{ opacity: ready ? 1 : 0 }}>
        <Canvas
          shadows
          dpr={dpr}
          camera={{ fov: 35, position: [1, 1.5, 1.6], near: 0.05, far: 40 }}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          onCreated={() => requestAnimationFrame(() => setReady(true))}
          onPointerMissed={() => { if (view === 'screen') setView('desk') }}
          aria-label="A desk with a computer. Click the monitor to open it."
        >
          <color attach="background" args={['#0a0b0d']} />
          <fog attach="fog" args={['#0a0b0d', 4, 11]} />
          <DeskObjects onMonitor={() => setView('screen')} onPoster={onSpace} hoverRef={hoverRef} />
          <DeskRig view={view} still={still} shared={shared} overlay={overlay} full={full} />
          <Precompile />
          <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.75)} flipflops={3} onFallback={() => setDpr(1)} />
          <EffectComposer multisampling={2}>
            <Bloom mipmapBlur intensity={0.55} luminanceThreshold={0.9} luminanceSmoothing={0.2} radius={0.7} />
            <Vignette offset={0.3} darkness={0.75} />
          </EffectComposer>
        </Canvas>
      </div>

      {/* Caption over the desk shot */}
      <div className={`absolute inset-x-0 bottom-0 band !pb-10 pointer-events-none transition-opacity duration-500 ${view === 'desk' ? 'opacity-100' : 'opacity-0'}`}>
        <div className="wrap">
          <div className={`max-w-[520px] ${view === 'desk' ? 'pointer-events-auto' : ''}`}>
            <p className="inline-flex items-center gap-2 text-[13px] text-ink/85 px-3 py-1.5 glass !rounded-full">
              <span className="w-2 h-2 rounded-full bg-live" aria-hidden /> <span className="hidden sm:inline">Software Engineer at ZentelAI · </span><span className="sm:hidden">ZentelAI · </span>Open to new opportunities
            </p>
            <h1 className="mt-5 text-[clamp(40px,5.4vw,76px)] font-semibold leading-[0.95] tracking-[-0.04em] name-sheen">Feroz Khan</h1>
            <p className="mt-3 text-[clamp(17px,1.6vw,21px)] font-medium text-ink">Full-stack engineer for identity, APIs and AI agents</p>
            <div className="flex flex-wrap gap-3 mt-7">
              <button type="button" onClick={() => setView('screen')} className="btn btn-signal"><MonitorUp className="w-4 h-4" /> Open the screen</button>
              <button type="button" onClick={onSpace} className="btn btn-line glass !rounded-full"><Orbit className="w-4 h-4" /> Space mode</button>
            </div>
            <p className="mt-5 text-[13px] text-mute">Click or tap the monitor to look inside. The poster on the wall flies you back to space.</p>
          </div>
        </div>
      </div>

      {/* The screen: real HTML lined up with the monitor's glass by DeskRig */}
      <div ref={overlay} className={`desk-screen absolute overflow-hidden transition-[opacity,left,top,width,height,border-radius] duration-300 ${full ? 'rounded-none' : 'rounded-[6px]'}`} style={{ opacity: 0, pointerEvents: 'none' }} aria-hidden="true">
        <DeskOS tab={tab} setTab={setTab} project={project} setProject={setProject} onExit={() => { setFull(false); setView('desk') }} onSpace={onSpace} open={view === 'screen'} full={full} setFull={setFull} />
      </div>
    </div>
  )
}
