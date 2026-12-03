import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

// Units are roughly metres. The desk top sits at y = 0.775; the monitor faces +z.
const TOP = 0.775
export const SCREEN = { w: 0.9, h: 0.5625, center: new THREE.Vector3(0, 1.235, -0.1805) }
const UP = new THREE.Vector3(0, 1, 0)

// ---------- textures drawn on a canvas, so there are no image files to load ----------

function canvasTexture(w, h, draw, repeat) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat) }
  return t
}

function useWood() {
  return useMemo(() => canvasTexture(1024, 512, (g, w, h) => {
    g.fillStyle = '#3b2a1f'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 260; i++) {
      const y = Math.random() * h
      g.strokeStyle = `rgba(${Math.random() < 0.5 ? '20,12,8' : '92,66,46'},${0.08 + Math.random() * 0.18})`
      g.lineWidth = 0.6 + Math.random() * 2.2
      g.beginPath()
      g.moveTo(0, y)
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.006 + i) * 6 + Math.sin(x * 0.02 + i * 3) * 1.5)
      g.stroke()
    }
  }), [])
}

// What the monitor shows before you click it: a quiet wallpaper with a prompt.
function useLockScreen() {
  return useMemo(() => canvasTexture(1280, 800, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, h)
    bg.addColorStop(0, '#0b1020'); bg.addColorStop(0.55, '#101626'); bg.addColorStop(1, '#1c1410')
    g.fillStyle = bg; g.fillRect(0, 0, w, h)
    const glow = g.createRadialGradient(w * 0.78, h * 0.32, 0, w * 0.78, h * 0.32, 420)
    glow.addColorStop(0, 'rgba(255,170,90,0.35)'); glow.addColorStop(1, 'rgba(255,170,90,0)')
    g.fillStyle = glow; g.fillRect(0, 0, w, h)
    g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 1
    for (let x = 0; x < w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke() }
    for (let y = 0; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() }
    g.fillStyle = 'rgba(255,255,255,0.92)'
    g.font = '600 92px Geist, ui-sans-serif, system-ui, sans-serif'
    g.fillText('feroz.codes', 96, 330)
    g.fillStyle = 'rgba(255,255,255,0.55)'
    g.font = '400 34px "Geist Mono", ui-monospace, monospace'
    g.fillText('~ $ open portfolio', 100, 400)
    g.fillStyle = '#ffb070'; g.fillRect(470, 374, 18, 34)
    // A pill: "Click to open"
    g.fillStyle = 'rgba(255,255,255,0.12)'
    g.beginPath(); g.roundRect(96, 470, 300, 70, 35); g.fill()
    g.fillStyle = '#ffffff'; g.font = '500 30px Geist, ui-sans-serif, system-ui, sans-serif'
    g.fillText('Click to open  →', 130, 516)
    // Dock
    const icons = ['#5f8ad8', '#e9b87a', '#7fbf9a', '#c98fd0', '#e57a5a', '#9aa8bd']
    g.fillStyle = 'rgba(255,255,255,0.08)'
    g.beginPath(); g.roundRect(w / 2 - 250, h - 110, 500, 80, 24); g.fill()
    icons.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.roundRect(w / 2 - 225 + i * 78, h - 95, 56, 50, 12); g.fill() })
  }), [])
}

function usePoster() {
  return useMemo(() => canvasTexture(500, 700, (g, w, h) => {
    g.fillStyle = '#0a0d18'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.6})`; g.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6) }
    const cx = w / 2, cy = h * 0.42
    const sun = g.createRadialGradient(cx, cy, 0, cx, cy, 70)
    sun.addColorStop(0, '#fff3d6'); sun.addColorStop(0.4, '#ffb15e'); sun.addColorStop(1, 'rgba(255,120,40,0)')
    g.fillStyle = sun; g.beginPath(); g.arc(cx, cy, 70, 0, Math.PI * 2); g.fill()
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1.5
    ;[95, 140, 185].forEach(r => { g.beginPath(); g.ellipse(cx, cy, r * 1.15, r * 0.45, -0.2, 0, Math.PI * 2); g.stroke() })
    ;[[cx + 105, cy - 10, 13, '#5f8ad8'], [cx - 150, cy + 30, 10, '#9aa8bd'], [cx + 120, cy - 95, 11, '#e9b87a']].forEach(([x, y, r, c]) => {
      g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill()
    })
    g.fillStyle = '#ffffff'; g.font = '600 44px Geist, ui-sans-serif, sans-serif'; g.textAlign = 'center'
    g.fillText('SPACE MODE', cx, h - 150)
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.font = '400 22px "Geist Mono", ui-monospace, monospace'
    g.fillText('click to fly through the work', cx, h - 108)
  }), [])
}

// ---------- small building blocks ----------

// A cylinder from point a to point b.
function Rod({ a, b, r = 0.012, material }) {
  const { pos, quat, len } = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b)
    const d = B.clone().sub(A)
    return { pos: A.clone().add(B).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()), len: d.length() }
  }, [a, b])
  return (
    <mesh position={pos} quaternion={quat} material={material} castShadow>
      <cylinderGeometry args={[r, r, len, 16]} />
    </mesh>
  )
}

function Keyboard({ metal }) {
  const keys = useRef()
  const cols = 14, rows = 5, pitch = 0.0295
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    let i = 0
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wide = r === 4 && c >= 4 && c <= 9 // space bar row
        if (r === 4 && c > 4 && c <= 9) continue
        const x = (c - (cols - 1) / 2) * pitch + (wide ? pitch * 2.5 : 0)
        m.compose(new THREE.Vector3(x, 0.012, (r - 2) * pitch), new THREE.Quaternion(), new THREE.Vector3(wide ? 6 : 1, 1, 1))
        keys.current.setMatrixAt(i++, m)
      }
    }
    keys.current.count = i
    keys.current.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <group position={[0.02, TOP, 0.24]} rotation={[0.05, -0.03, 0]}>
      <RoundedBox args={[0.44, 0.016, 0.16]} radius={0.006} smoothness={3} position={[0, 0.008, 0]} material={metal} />
      <instancedMesh ref={keys} args={[null, null, cols * rows]}>
        <boxGeometry args={[0.024, 0.011, 0.024]} />
        <meshStandardMaterial color="#34373d" roughness={0.55} />
      </instancedMesh>
    </group>
  )
}

function Plant() {
  const leaves = useMemo(() => Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 + i * 0.3
    const tilt = 0.35 + (i % 3) * 0.18
    return { rot: [Math.sin(a) * tilt, a, -Math.cos(a) * tilt], h: 0.16 + (i % 4) * 0.03, c: ['#2f6b3a', '#3e8a49', '#24552d'][i % 3] }
  }), [])
  return (
    <group position={[0.9, TOP, -0.32]}>
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.054, 0.12, 32]} />
        <meshStandardMaterial color="#b5653f" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.118, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.064, 32]} />
        <meshStandardMaterial color="#2a1d14" roughness={1} />
      </mesh>
      {leaves.map((l, i) => (
        <group key={i} position={[0, 0.12, 0]} rotation={l.rot}>
          <mesh position={[0, l.h / 2, 0]} scale={[0.03, l.h / 2, 0.008]} castShadow>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color={l.c} roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Mug() {
  return (
    <group position={[-0.56, TOP, 0.14]} rotation-y={0.6}>
      <mesh position={[0, 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.037, 0.1, 40]} />
        <meshStandardMaterial color="#e9e5dd" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.093, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.036, 32]} />
        <meshStandardMaterial color="#2b1a10" roughness={0.2} />
      </mesh>
      <mesh position={[0.045, 0.052, 0]} rotation-z={Math.PI / 2}>
        <torusGeometry args={[0.024, 0.007, 12, 24, Math.PI]} />
        <meshStandardMaterial color="#e9e5dd" roughness={0.35} />
      </mesh>
    </group>
  )
}

function Books() {
  return (
    <group position={[0.62, TOP, -0.1]} rotation-y={-0.35}>
      <mesh position={[0, 0.016, 0]} castShadow><boxGeometry args={[0.24, 0.032, 0.17]} /><meshStandardMaterial color="#21365f" roughness={0.8} /></mesh>
      <mesh position={[0.01, 0.046, 0.005]} rotation-y={0.12} castShadow><boxGeometry args={[0.22, 0.028, 0.16]} /><meshStandardMaterial color="#8a3b24" roughness={0.8} /></mesh>
      <mesh position={[-0.005, 0.072, 0]} rotation-y={-0.08} castShadow><boxGeometry args={[0.2, 0.024, 0.15]} /><meshStandardMaterial color="#d9d3c4" roughness={0.9} /></mesh>
    </group>
  )
}

function Lamp() {
  const spot = useRef(), target = useMemo(() => new THREE.Object3D(), [])
  const black = useMemo(() => new THREE.MeshStandardMaterial({ color: '#16171a', roughness: 0.35, metalness: 0.6 }), [])
  const base = [-0.98, TOP, -0.3], elbow = [-0.94, TOP + 0.42, -0.32], head = [-0.68, TOP + 0.58, -0.16]
  const aim = new THREE.Vector3(-0.3, TOP, 0.08)
  const headQuat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), aim.clone().sub(new THREE.Vector3(...head)).normalize()), [])
  useEffect(() => { target.position.copy(aim); spot.current.target = target }, [target])
  return (
    <group>
      <mesh position={[base[0], TOP + 0.01, base[2]]} material={black} castShadow><cylinderGeometry args={[0.075, 0.085, 0.02, 40]} /></mesh>
      <Rod a={base} b={elbow} material={black} />
      <Rod a={elbow} b={head} material={black} />
      <mesh position={elbow} material={black}><sphereGeometry args={[0.02, 16, 16]} /></mesh>
      <group position={head} quaternion={headQuat}>
        <mesh position={[0, -0.04, 0]} material={black}>
          <coneGeometry args={[0.075, 0.12, 40, 1, true]} />
        </mesh>
        <mesh position={[0, -0.075, 0]}>
          <sphereGeometry args={[0.028, 20, 20]} />
          <meshBasicMaterial color={[4, 3.1, 2.1]} toneMapped={false} />
        </mesh>
      </group>
      <primitive object={target} />
      <spotLight ref={spot} position={head} color="#ffcf99" intensity={4.2} angle={0.8} penumbra={0.85} distance={4} decay={1.6} castShadow
        shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
    </group>
  )
}

// ---------- the desk ----------

export function DeskObjects({ onMonitor, onPoster, hoverRef }) {
  const wood = useWood()
  const lock = useLockScreen()
  const poster = usePoster()
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a2c31', roughness: 0.35, metalness: 0.7 }), [])
  const bezel = useMemo(() => new THREE.MeshStandardMaterial({ color: '#0e0f11', roughness: 0.4, metalness: 0.4 }), [])
  const screenMat = useMemo(() => new THREE.MeshBasicMaterial({ map: lock, toneMapped: false }), [lock])
  const monitor = useRef()

  useFrame((state, dt) => {
    const h = hoverRef.current === 'monitor'
    monitor.current.position.y = THREE.MathUtils.damp(monitor.current.position.y, h ? 0.008 : 0, 8, dt)
    screenMat.color.setScalar(THREE.MathUtils.damp(screenMat.color.r, h ? 1.18 : 0.95, 8, dt))
  })

  const hover = (name, on) => e => {
    e.stopPropagation()
    hoverRef.current = on ? name : (hoverRef.current === name ? null : hoverRef.current)
    document.body.style.cursor = hoverRef.current ? 'pointer' : ''
  }

  return (
    <group>
      {/* Room */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#0c0d0f" roughness={0.95} /></mesh>
      <mesh position={[0, 3, -0.72]} receiveShadow><planeGeometry args={[20, 6]} /><meshStandardMaterial color="#131417" roughness={0.95} /></mesh>

      {/* Desk */}
      <mesh position={[0, TOP - 0.025, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.05, 1.0]} />
        <meshStandardMaterial map={wood} roughness={0.55} />
      </mesh>
      {[-1.18, 1.18].map(x => (
        <mesh key={x} position={[x, (TOP - 0.05) / 2, -0.1]} castShadow material={metal}><boxGeometry args={[0.04, TOP - 0.05, 0.9]} /></mesh>
      ))}

      {/* Monitor: click it to open the screen */}
      <group ref={monitor}
        onPointerOver={hover('monitor', true)} onPointerOut={hover('monitor', false)}
        onClick={e => { e.stopPropagation(); onMonitor() }}>
        <RoundedBox args={[0.3, 0.012, 0.2]} radius={0.005} position={[0, TOP + 0.006, -0.22]} material={metal} castShadow />
        <mesh position={[0, TOP + 0.2, -0.27]} material={metal} castShadow><boxGeometry args={[0.06, 0.38, 0.025]} /></mesh>
        <RoundedBox args={[0.96, 0.6, 0.035]} radius={0.012} smoothness={4} position={[0, SCREEN.center.y, -0.2]} material={bezel} castShadow />
        <mesh position={SCREEN.center} material={screenMat}>
          <planeGeometry args={[SCREEN.w, SCREEN.h]} />
        </mesh>
        {/* The screen lights the desk in front of it. */}
        <pointLight position={[0, SCREEN.center.y - 0.05, 0.25]} color="#8fb0ff" intensity={0.9} distance={2.2} decay={1.8} />
      </group>

      <Keyboard metal={metal} />
      <mesh position={[0.36, TOP + 0.012, 0.27]} scale={[0.032, 0.016, 0.055]} material={metal} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
      <Mug />
      <Books />
      <Plant />
      <Lamp />

      {/* Poster on the wall: back to the solar system */}
      <mesh position={[0.6, 1.5, -0.715]}
        onPointerOver={hover('poster', true)} onPointerOut={hover('poster', false)}
        onClick={e => { e.stopPropagation(); onPoster() }}>
        <planeGeometry args={[0.36, 0.504]} />
        <meshStandardMaterial map={poster} roughness={0.6} emissive="#ffffff" emissiveMap={poster} emissiveIntensity={0.45} />
      </mesh>

      <ContactShadows position={[0, TOP + 0.001, -0.1]} scale={[2.6, 1.2]} resolution={1024} opacity={0.55} blur={2.2} far={0.5} frames={1} />
      <ambientLight intensity={0.22} color="#9fb0d0" />
      <directionalLight position={[2, 3, 2.5]} intensity={0.35} color="#c9d6ff" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={1.2} position={[0, 3, 2]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#ffcf99" position={[-3, 2, 0]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} />
      </Environment>
    </group>
  )
}

// ---------- camera ----------

// Two shots: the whole desk, and straight on to the screen so it fills the window under the nav bar.
export function DeskRig({ view, still, shared, overlay, full }) {
  const { camera, size } = useThree()
  const v = useMemo(() => ({
    pos: new THREE.Vector3(), look: new THREE.Vector3(), cur: new THREE.Vector3(0, 1.0, -0.15),
    right: new THREE.Vector3(), up: new THREE.Vector3(), p: new THREE.Vector3(), corners: [0, 1, 2, 3].map(() => new THREE.Vector3())
  }), [])
  const started = useRef(false)

  useFrame((state, dt) => {
    const aspect = size.width / size.height
    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    let screenPos = null
    if (view === 'screen') {
      // Fit the screen into the space between the nav bar (64px) and the bottom edge, with a margin.
      const usable = (size.height - 64 - 32) / size.height
      const d = Math.max((SCREEN.h / 2) / (tanH * usable), (SCREEN.w / 2) / (tanH * aspect * 0.94))
      const perPx = (2 * d * tanH) / size.height
      v.look.copy(SCREEN.center); v.look.y += 24 * perPx
      v.pos.set(SCREEN.center.x, v.look.y, SCREEN.center.z + d)
      screenPos = v.pos
    } else {
      const wide = aspect >= 1.15
      v.look.set(wide ? -0.4 : 0, 1.08, -0.15)
      v.pos.set(1.2, 1.62, 2.05)
      // Narrow screens: stand a little further back, and aim low so the desk sits in the top half above the caption.
      const far = wide ? 1 : Math.min(1.9, 1.05 / aspect)
      v.pos.sub(v.look).multiplyScalar(far).add(v.look)
      if (!wide) v.look.y -= 0.42
      if (!still) {
        v.pos.x += state.pointer.x * 0.12
        v.pos.y += state.pointer.y * 0.06
      }
    }
    const k = still || !started.current ? 1 : 1 - Math.exp(-3.6 * dt)
    started.current = true
    camera.position.lerp(v.pos, k)
    v.cur.lerp(v.look, k)
    camera.lookAt(v.cur)
    camera.updateMatrixWorld()

    // How far into the screen we are, 0 (desk) to 1 (screen fills the window).
    shared.zoom = screenPos ? Math.max(0, 1 - camera.position.distanceTo(screenPos) / 0.35) : 0

    // Line the HTML screen up with the monitor's glass; on narrow windows use the whole window instead.
    const el = overlay.current
    if (!el) return
    const show = view === 'screen' && shared.zoom > 0.96
    if (full) {
      Object.assign(el.style, { left: '0px', top: '64px', width: `${size.width}px`, height: `${size.height - 64}px` })
    } else if (size.width < 760) {
      Object.assign(el.style, { left: '8px', top: '72px', width: `${size.width - 16}px`, height: `${size.height - 80}px` })
    } else {
      const hw = SCREEN.w / 2, hh = SCREEN.h / 2
      v.corners[0].set(SCREEN.center.x - hw, SCREEN.center.y + hh, SCREEN.center.z)
      v.corners[1].set(SCREEN.center.x + hw, SCREEN.center.y - hh, SCREEN.center.z)
      const a = v.corners[0].project(camera), b = v.corners[1].project(camera)
      const x0 = (a.x * 0.5 + 0.5) * size.width, y0 = (-a.y * 0.5 + 0.5) * size.height
      const x1 = (b.x * 0.5 + 0.5) * size.width, y1 = (-b.y * 0.5 + 0.5) * size.height
      Object.assign(el.style, { left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` })
    }
    if (el.dataset.show !== String(show)) {
      el.dataset.show = String(show)
      el.style.opacity = show ? '1' : '0'
      el.style.pointerEvents = show ? 'auto' : 'none'
      el.setAttribute('aria-hidden', show ? 'false' : 'true')
    }
  })
  return null
}
