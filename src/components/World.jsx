import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor, Stars } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import activity from '../data/activity.json'
import { scrollToId } from '../lib/scroll.js'
import { LOOKS, atmosphereMaterial, ringMaterial, sunMaterial, surfaceMaterial } from './planets.js'

const BG = '#08090a'
const UP = new THREE.Vector3(0, 1, 0)
const FRONT = new THREE.Vector3(0, 0, 1)
// Where the overview shot aims: the middle of the system rather than the sun itself.
const CENTER = new THREE.Vector3(-0.4, 0, -1.4)
const SUN_RADIUS = 1
const SUN_LABEL = 'Me'

// A small solar system of my work. The sun is me; planets are the main products; a moon is a project that lives
// off its planet: GiftEase runs on its Node-RED reminder flows and reaches customers through Field's agents,
// Estimator is the second Barkley product beside Mission Control, and Commons and Tasker sign in through Latch.
// Planets hold still on their orbits so every shot frames the same way; moons circle their planet.
const SYSTEM = [
  {
    id: 'giftease', repo: 'GiftEase Web', label: 'GiftEase', orbit: 3.1, angle: 0.5,
    moons: [
      { id: 'flows', repo: 'GiftEase Node-RED flows', label: 'Node-RED flows', orbit: 1.35, phase: 0.6, tilt: 0.28 },
      { id: 'field', repo: 'Zentellium Field', label: 'Field', orbit: 1.85, phase: 3.4, tilt: -0.22 }
    ]
  },
  {
    id: 'mission-control', repo: 'BOKRP Mission Control', label: 'Mission Control', orbit: 5.1, angle: 2.72, client: 'Barkley',
    moons: [{ id: 'estimator', repo: 'Estimator Tool', label: 'Estimator', orbit: 1.3, phase: 5.0, tilt: 0.32 }]
  },
  {
    id: 'latch', repo: 'Latch', label: 'Latch', orbit: 7.0, angle: -1.12,
    moons: [
      { id: 'commons', repo: 'Commons Desktop', label: 'Commons', orbit: 1.6, phase: 1.1, tilt: -0.3 },
      { id: 'tasker', repo: 'Tasker', label: 'Tasker', orbit: 2.05, phase: 3.9, tilt: 0.18 }
    ]
  }
]

function useGraph() {
  return useMemo(() => {
    const byRepo = Object.fromEntries(activity.repos.map(r => [r.name, r]))
    const make = (n, parent) => {
      const r = byRepo[n.repo]
      if (!r) return null
      return {
        ...n,
        parent,
        commits: r.commits,
        active: (new Date(activity.generated) - new Date(r.last)) / 86400000 <= 60,
        radius: (0.16 + Math.sqrt(r.commits) * 0.026) * (parent ? 0.8 : 1),
        vec: new THREE.Vector3()
      }
    }
    const nodes = []
    for (const p of SYSTEM) {
      const planet = make(p, null)
      if (!planet) continue
      planet.vec.set(Math.cos(p.angle) * p.orbit, 0, Math.sin(p.angle) * p.orbit)
      nodes.push(planet)
      for (const m of p.moons) {
        const moon = make(m, planet)
        if (!moon) continue
        // Each moon circles in its own slightly tilted plane, fast enough to notice and slow enough to read.
        moon.plane = new THREE.Quaternion().setFromEuler(new THREE.Euler(m.tilt, m.phase * 0.7, 0))
        moon.speed = 0.09 * Math.pow(1.3 / m.orbit, 1.5)
        nodes.push(moon)
      }
    }
    const byLabel = Object.fromEntries(nodes.map(n => [n.label, n]))
    const clients = SYSTEM.filter(p => p.client && byLabel[p.label]).map(p => ({ name: p.client, of: byLabel[p.label], tag: new THREE.Vector3() }))
    const total = activity.repos.reduce((a, r) => a + r.commits, 0)
    return { nodes, byLabel, clients, total }
  }, [])
}

// Moves the moons. Mounted before the planets and the camera rig, so both read this frame's positions.
function Motion({ graph, still }) {
  const tmp = useMemo(() => new THREE.Vector3(), [])
  useFrame(state => {
    const t = still ? 0 : state.clock.elapsedTime
    for (const n of graph.nodes) {
      if (!n.parent) continue
      const a = n.phase + t * n.speed
      tmp.set(Math.cos(a) * n.orbit, 0, Math.sin(a) * n.orbit).applyQuaternion(n.plane)
      n.vec.copy(n.parent.vec).add(tmp)
    }
    for (const c of graph.clients) c.tag.copy(c.of.vec).add(tmp.set(0, -(c.of.radius + 0.42), 0))
  })
  return null
}

// Reads the page's [data-focus] sections every frame and flies the camera between their shots.
function Rig({ graph, shared, labels, still }) {
  const { camera, size } = useThree()
  const sections = useRef([])
  const v = useMemo(() => ({
    a: { pos: new THREE.Vector3(), look: new THREE.Vector3() },
    b: { pos: new THREE.Vector3(), look: new THREE.Vector3() },
    pos: new THREE.Vector3(), look: new THREE.Vector3(), cur: CENTER.clone(),
    dir: new THREE.Vector3(), out: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3(), f: new THREE.Vector3(), p: new THREE.Vector3()
  }), [])

  useEffect(() => {
    const read = () => { sections.current = [...document.querySelectorAll('[data-focus]')] }
    read()
    const mo = new MutationObserver(read)
    mo.observe(document.getElementById('root'), { childList: true, subtree: true })
    return () => mo.disconnect()
  }, [])

  const pose = (focus, side, out, time) => {
    const wide = size.width >= 900
    const aspect = size.width / size.height
    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    if (focus === 'far') {
      out.pos.set(CENTER.x, CENTER.y + 7, CENTER.z + (wide ? 30 : 40))
      out.look.copy(CENTER)
      return
    }
    const n = graph.byLabel[focus]
    let target, dist
    if (!n) {
      // The whole system from above and in front, swaying a little.
      const a = -0.25 + (still ? 0 : Math.sin(time * 0.08) * 0.22)
      v.dir.set(Math.sin(a), 0.9, Math.cos(a)).normalize()
      target = CENTER
      dist = wide ? Math.max(19, 8.6 / (tanH * aspect * 0.5)) : Math.max(22, 8.8 / (tanH * aspect))
    } else {
      // Stand between the subject and the viewer, a little towards the sun, so it shows its lit side and its terminator.
      v.out.set(n.vec.x, 0, n.vec.z)
      if (v.out.lengthSq() < 0.01) v.out.set(0, 0, 1)
      v.out.normalize()
      v.dir.copy(v.out).multiplyScalar(-0.55).addScaledVector(FRONT, 0.95).addScaledVector(UP, 0.38).normalize()
      target = n.vec
      dist = (2.4 + n.radius * 5) * (wide ? 1 : 1.35)
    }
    out.pos.copy(target).addScaledVector(v.dir, dist)
    v.f.copy(v.dir).negate()
    v.right.crossVectors(v.f, UP).normalize()
    v.up.crossVectors(v.right, v.f)
    const halfH = dist * tanH
    out.look.copy(target)
    // Shift the aim so the subject sits beside the text (laptop) or above it (phone).
    if (wide) out.look.addScaledVector(v.right, (side === 'right' ? 1 : -1) * halfH * aspect * (n ? 0.42 : 0.5))
    // Overview: aim a little low so the whole system, outer orbit included, sits higher in the frame.
    if (wide && !n) out.look.addScaledVector(v.up, -halfH * 0.14)
    // Phone: the subject sits in the top part of the screen, above the text. The overview goes higher still, above the hero.
    else out.look.addScaledVector(v.up, -halfH * (n ? 0.42 : 0.56))
  }

  const place = (el, p) => {
    el.style.transform = `translate(${(p.x * 0.5 + 0.5) * size.width}px, ${(-p.y * 0.5 + 0.5) * size.height}px) translate(-50%, -50%)`
  }
  const onScreen = p => p.z < 1 && Math.abs(p.x) < 1.2 && Math.abs(p.y) < 1.2

  useFrame((state, dt) => {
    const vh = window.innerHeight
    const list = sections.current
    let ia = 0, ib = 0, t = 0
    let last = -1
    const centers = list.map(el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2 - vh / 2 })
    for (let k = 0; k < centers.length; k++) if (centers[k] <= 0) last = k
    if (last >= 0 && last < list.length - 1) { ia = last; ib = last + 1; t = centers[ia] / (centers[ia] - centers[ib]) }
    else if (last === list.length - 1) { ia = ib = last }
    const te = THREE.MathUtils.smoothstep(t, 0.2, 0.8)
    const A = list[ia]?.dataset, B = list[ib]?.dataset
    if (!A) return

    pose(A.focus, A.side, v.a, state.clock.elapsedTime)
    pose(B.focus, B.side, v.b, state.clock.elapsedTime)
    v.pos.lerpVectors(v.a.pos, v.b.pos, te)
    v.look.lerpVectors(v.a.look, v.b.look, te)

    if (!still) {
      v.right.setFromMatrixColumn(camera.matrixWorld, 0)
      v.up.setFromMatrixColumn(camera.matrixWorld, 1)
      v.pos.addScaledVector(v.right, state.pointer.x * 0.45).addScaledVector(v.up, state.pointer.y * 0.25)
    }
    const k = still ? 1 : 1 - Math.exp(-3.2 * dt)
    camera.position.lerp(v.pos, k)
    v.cur.lerp(v.look, k)
    camera.lookAt(v.cur)
    camera.updateMatrixWorld()

    const w = {}
    w[A.focus] = (w[A.focus] || 0) + (1 - te)
    w[B.focus] = (w[B.focus] || 0) + te
    shared.weights = w
    shared.far = w.far || 0
    shared.overview = w.overview || 0

    // Labels are plain DOM (drei's <Html> drops its first instance under React 19).
    const live = shared.far < 0.5
    // In the overview only the sun and the planets are named; hovering a planet names its moons.
    // Once the camera leaves the overview, every label comes back.
    const hovered = graph.byLabel[shared.hover]
    const hoverSys = hovered ? hovered.parent || hovered : null
    const k2 = still ? 1 : 1 - Math.exp(-10 * dt)
    for (const n of graph.nodes) {
      const el = labels.current[n.label]
      if (!el) continue
      const nw = w[n.label] || 0
      const sys = n.parent || n
      const want = !n.parent ? 1 : Math.max(1 - shared.overview, hoverSys === sys ? 1 : 0)
      n.show = n.show === undefined ? want : n.show + (want - n.show) * k2
      v.p.copy(n.vec)
      v.p.y += n.radius * (1 + 0.3 * nw) + 0.22
      v.p.project(camera)
      const visible = onScreen(v.p)
      place(el, v.p)
      el.style.opacity = visible ? String(n.show * (1 - shared.far) * (nw > 0.4 ? 1 : 0.85 - 0.6 * (1 - shared.overview))) : '0'
      el.classList.toggle('is-focus', nw > 0.5)
      el.classList.toggle('is-hover', shared.hover === n.label)
      el.style.pointerEvents = visible && live && n.show > 0.5 ? 'auto' : 'none'
    }
    const sun = labels.current[SUN_LABEL]
    if (sun) {
      v.p.set(0, SUN_RADIUS + 0.45, 0).project(camera)
      const visible = onScreen(v.p)
      place(sun, v.p)
      sun.style.opacity = visible ? String((1 - shared.far) * (0.35 + 0.65 * shared.overview)) : '0'
      sun.classList.toggle('is-hover', shared.hover === SUN_LABEL)
      sun.style.pointerEvents = visible && live ? 'auto' : 'none'
    }
    for (const c of graph.clients) {
      const el = labels.current[`client:${c.name}`]
      if (!el) continue
      v.p.copy(c.tag).project(camera)
      place(el, v.p)
      const near = Math.max(hoverSys === c.of ? 1 : 0, w[c.of.label] || 0, ...graph.nodes.filter(n => n.parent === c.of).map(n => w[n.label] || 0))
      el.style.opacity = v.p.z < 1 ? String((1 - shared.far) * 0.9 * near) : '0'
    }
  })
  return null
}

// The canvas sits behind the page: react only when nothing on the page is above the pointer
// (main is pointer-events: none; cards, panels and links are not).
const onWorld = e => !!e.nativeEvent?.target?.closest?.('[data-world]')

function hoverProps(shared, label, go) {
  return {
    onPointerOver: e => { if (!onWorld(e)) return; e.stopPropagation(); shared.hover = label; document.body.style.cursor = 'pointer' },
    onPointerOut: () => { if (shared.hover === label) { shared.hover = null; document.body.style.cursor = '' } },
    onClick: e => { if (!onWorld(e)) return; e.stopPropagation(); go() }
  }
}

function Node({ node, shared, still, index }) {
  const place = useRef(), spin = useRef(), body = useRef()
  const sm = useRef(0)
  const look = LOOKS[node.id]
  const mats = useMemo(() => ({
    surface: surfaceMaterial(look, index * 7.31, node.active),
    atmo: atmosphereMaterial(look, node.active),
    ring: look.ring ? ringMaterial(look) : null
  }), [look, index, node.active])
  const ringIn = node.radius * 1.45, ringOut = node.radius * 2.35
  if (mats.ring) { mats.ring.uniforms.uInner.value = ringIn; mats.ring.uniforms.uOuter.value = ringOut }
  useFrame((state, dt) => {
    place.current.position.copy(node.vec)
    const target = shared.weights?.[node.label] || 0
    sm.current = still ? target : THREE.MathUtils.damp(sm.current, target, 5, dt)
    const w = sm.current
    body.current.scale.setScalar(1 + 0.12 * w + (shared.hover === node.label ? 0.08 : 0))
    mats.surface.uniforms.uFocus.value = w
    mats.atmo.uniforms.uFocus.value = w
    if (!still) {
      mats.surface.uniforms.uTime.value = state.clock.elapsedTime
      spin.current.rotation.y += dt * (look.type === 0 ? 0.06 : 0.035)
    }
  })
  return (
    <group ref={place}>
      <group ref={body} {...hoverProps(shared, node.label, () => scrollToId(`project-${node.id}`))}>
        <mesh ref={spin} material={mats.surface} rotation-z={0.18}>
          <sphereGeometry args={[node.radius, 96, 96]} />
        </mesh>
        <mesh material={mats.atmo} scale={1.1}>
          <sphereGeometry args={[node.radius, 64, 64]} />
        </mesh>
        {mats.ring && (
          <mesh material={mats.ring} rotation={[-1.25, 0.25, 0]}>
            <ringGeometry args={[ringIn, ringOut, 160, 1]} />
          </mesh>
        )}
      </group>
    </group>
  )
}

// A soft round glow, used for the sun's corona.
function useGlowTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.18, 'rgba(255,255,255,0.55)')
    grad.addColorStop(0.45, 'rgba(255,255,255,0.12)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
    return new THREE.CanvasTexture(c)
  }, [])
}

const noRaycast = () => null

function Sun({ shared, still }) {
  const mat = useMemo(() => sunMaterial(), [])
  const spin = useRef(), body = useRef()
  const glow = useGlowTexture()
  useFrame((state, dt) => {
    body.current.scale.setScalar(shared.hover === SUN_LABEL ? 1.05 : 1)
    if (still) return
    mat.uniforms.uTime.value = state.clock.elapsedTime
    spin.current.rotation.y += dt * 0.02
  })
  return (
    <group ref={body} {...hoverProps(shared, SUN_LABEL, () => scrollToId('about'))}>
      <mesh ref={spin} material={mat}>
        <sphereGeometry args={[SUN_RADIUS, 96, 96]} />
      </mesh>
      <sprite scale={[5.2, 5.2, 1]} raycast={noRaycast}>
        <spriteMaterial map={glow} color="#ffb070" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <sprite scale={[13, 13, 1]} raycast={noRaycast}>
        <spriteMaterial map={glow} color="#ff8a3d" transparent opacity={0.12} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
    </group>
  )
}

// Thin orbit paths: planets around the sun, moons around their planet.
function Orbit({ radius, center, plane, active, shared }) {
  const line = useMemo(() => {
    const pts = new THREE.EllipseCurve(0, 0, radius, radius).getPoints(160).map(p => new THREE.Vector3(p.x, 0, p.y))
    const geo = new THREE.BufferGeometry().setFromPoints(pts)
    const mat = new THREE.LineBasicMaterial({ color: active ? '#e9c6a6' : '#9aa8bd', transparent: true, opacity: active ? 0.2 : 0.13, depthWrite: false })
    const l = new THREE.LineLoop(geo, mat)
    if (plane) l.quaternion.copy(plane)
    l.raycast = noRaycast
    return l
  }, [radius, plane, active])
  const base = line.material.opacity
  // Moon orbits stay faint in the overview and come up as the camera flies in.
  useFrame(() => {
    if (!center) return
    line.position.copy(center)
    line.material.opacity = base * (0.3 + 0.7 * (1 - shared.overview))
  })
  return <primitive object={line} />
}

function System({ graph, shared, still }) {
  return (
    <group>
      <Sun shared={shared} still={still} />
      {graph.nodes.map(n => n.parent
        ? <Orbit key={`o-${n.id}`} radius={n.orbit} center={n.parent.vec} plane={n.plane} active={n.parent.active} shared={shared} />
        : <Orbit key={`o-${n.id}`} radius={n.orbit} active={n.active} />)}
      {graph.nodes.map((n, i) => <Node key={n.label} node={n} index={i} shared={shared} still={still} />)}
    </group>
  )
}

// A soft streak texture: transparent tail fading to a bright head.
function useStreakTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 256; c.height = 8
    const g = c.getContext('2d')
    const grad = g.createLinearGradient(0, 0, 256, 0)
    grad.addColorStop(0, 'rgba(255,255,255,0)')
    grad.addColorStop(0.85, 'rgba(255,255,255,0.55)')
    grad.addColorStop(1, 'rgba(255,255,255,1)')
    g.fillStyle = grad
    g.fillRect(0, 2, 256, 4)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
}

// Shooting stars live in camera space, so they cross the sky wherever the camera has flown.
function ShootingStars({ count = 4 }) {
  const group = useRef()
  const tex = useStreakTexture()
  const { camera } = useThree()
  const stars = useMemo(() => Array.from({ length: count }, (_, i) => ({ t: -1 - i * 1.7, life: 1, vel: new THREE.Vector3(), len: 4 })), [count])
  const meshes = useRef([])
  const spawn = s => {
    const angle = THREE.MathUtils.degToRad(195 + Math.random() * 30) // heading down and to the left
    const speed = 22 + Math.random() * 16
    s.vel.set(Math.cos(angle) * speed, Math.sin(angle) * speed, 0)
    s.pos = new THREE.Vector3(-4 + Math.random() * 34, 4 + Math.random() * 12, -38 - Math.random() * 10)
    s.life = 0.9 + Math.random() * 0.6
    s.len = 3 + Math.random() * 4
    s.t = 0
  }
  useFrame((state, dt) => {
    group.current.position.copy(camera.position)
    group.current.quaternion.copy(camera.quaternion)
    stars.forEach((s, i) => {
      const m = meshes.current[i]
      if (!m) return
      s.t += dt
      if (s.t < 0 || !s.pos) { m.visible = false; if (s.t >= 0) spawn(s); return }
      if (s.t > s.life) { s.t = -(1.5 + Math.random() * 4.5); m.visible = false; return }
      const k = s.t / s.life
      m.visible = true
      m.position.copy(s.pos).addScaledVector(s.vel, s.t)
      m.rotation.z = Math.atan2(s.vel.y, s.vel.x)
      m.scale.set(s.len * Math.min(1, k * 4), 1, 1)
      m.material.opacity = Math.sin(Math.PI * k) * 0.95
    })
  })
  return (
    <group ref={group}>
      {stars.map((_, i) => (
        <mesh key={i} ref={el => { meshes.current[i] = el }} visible={false}>
          <planeGeometry args={[1, 0.05]} />
          <meshBasicMaterial map={tex} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} color={new THREE.Color(2.2, 2.2, 2.4)} />
        </mesh>
      ))}
    </group>
  )
}

// Two faint, very large glows far behind the planets, so space has depth without competing with them.
function Nebula() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.4, 'rgba(255,255,255,0.35)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
    return new THREE.CanvasTexture(c)
  }, [])
  return (
    <group>
      <sprite position={[-22, 10, -48]} scale={[70, 46, 1]}>
        <spriteMaterial map={tex} color="#2a4a9e" transparent opacity={0.16} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite position={[26, -8, -55]} scale={[80, 50, 1]}>
        <spriteMaterial map={tex} color="#7a3a1c" transparent opacity={0.12} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  )
}

// Compile every shader once at start, so a planet coming into view for the first time doesn't stall the scroll.
export function Precompile() {
  const { gl, scene, camera } = useThree()
  useEffect(() => { gl.compileAsync ? gl.compileAsync(scene, camera) : gl.compile(scene, camera) }, [gl, scene, camera])
  return null
}

export default function World({ still }) {
  const graph = useGraph()
  const shared = useMemo(() => ({ weights: {}, far: 0, overview: 1, hover: null }), [])
  const labels = useRef({})
  const [ready, setReady] = useState(false)
  const [root] = useState(() => document.getElementById('root'))
  // Drop the resolution if the device can't keep up, and raise it again when it can.
  const [dpr, setDpr] = useState(1.5)

  return (
    <>
      <div data-world className="fixed inset-0 z-0 transition-opacity duration-[1400ms]" style={{ opacity: ready ? 1 : 0 }} aria-hidden>
        <Canvas
          dpr={dpr}
          camera={{ position: [0, 3, 26], fov: 40, near: 0.1, far: 120 }}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          eventSource={root}
          eventPrefix="client"
          onCreated={() => requestAnimationFrame(() => setReady(true))}
        >
          <color attach="background" args={[BG]} />
          <ambientLight intensity={0.3} />
          <directionalLight position={[4, 6, 5]} intensity={1.5} />
          <Environment resolution={256}>
            <Lightformer form="rect" intensity={3} position={[0, 5, -6]} scale={[12, 2, 1]} />
            <Lightformer form="rect" intensity={1.5} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
            <Lightformer form="rect" intensity={0.6} position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[12, 12, 1]} />
          </Environment>
          <Nebula />
          <Stars radius={70} depth={40} count={3200} factor={3} saturation={0} fade speed={still ? 0 : 0.5} />
          <Stars radius={30} depth={20} count={500} factor={2.2} saturation={0.4} fade speed={still ? 0 : 1} />
          {!still && <ShootingStars />}
          <Motion graph={graph} still={still} />
          <System graph={graph} shared={shared} still={still} />
          <Rig graph={graph} shared={shared} labels={labels} still={still} />
          <Precompile />
          <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} flipflops={3} onFallback={() => setDpr(1)} />
          <EffectComposer multisampling={2}>
            <Bloom mipmapBlur intensity={0.6} luminanceThreshold={0.8} luminanceSmoothing={0.3} radius={0.75} />
            <Vignette offset={0.3} darkness={0.7} />
          </EffectComposer>
        </Canvas>
      </div>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        {graph.nodes.map(n => (
          <button
            key={n.label}
            type="button"
            tabIndex={-1}
            ref={el => { labels.current[n.label] = el }}
            onClick={() => scrollToId(`project-${n.id}`)}
            onPointerEnter={() => { shared.hover = n.label }}
            onPointerLeave={() => { if (shared.hover === n.label) shared.hover = null }}
            className="node-label absolute left-0 top-0 cursor-pointer"
            style={{ opacity: 0, pointerEvents: 'none' }}
          >
            {n.label}
            <span>{n.commits}</span>
          </button>
        ))}
        <button
          type="button"
          tabIndex={-1}
          ref={el => { labels.current[SUN_LABEL] = el }}
          onClick={() => scrollToId('about')}
          onPointerEnter={() => { shared.hover = SUN_LABEL }}
          onPointerLeave={() => { if (shared.hover === SUN_LABEL) shared.hover = null }}
          className="node-label absolute left-0 top-0 cursor-pointer"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          {SUN_LABEL}
          <span>{graph.total.toLocaleString('en')}</span>
        </button>
        {graph.clients.map(c => (
          <div key={c.name} ref={el => { labels.current[`client:${c.name}`] = el }} className="client-label absolute left-0 top-0" style={{ opacity: 0 }}>
            {c.name}
          </div>
        ))}
      </div>
    </>
  )
}
