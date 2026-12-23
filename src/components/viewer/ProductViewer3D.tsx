import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { Layers, Pause, Play, Hand } from 'lucide-react'
import type { Product } from '../../data/menu'
import { layerNames, type Layer, type LayerKind } from '../../data/layers'
import { useI18n } from '../../i18n'
import { LAYER_HEIGHT, makeLayerMats } from './materials'

type ShapeKind = 'round' | 'wedge' | 'square'
const R = 0.75
const GAP = 0.2

export function shapeFor(p: Product): ShapeKind {
  if (p.category === 'slices' || p.id === 'havuc') return 'wedge'
  if (p.id === 'baklava' || p.id.startsWith('katmar')) return 'square'
  return 'round'
}

function makeShape(kind: ShapeKind, half?: 'left' | 'right') {
  const s = new THREE.Shape()
  if (kind === 'round') {
    if (half) {
      const a0 = half === 'left' ? Math.PI / 2 : -Math.PI / 2
      s.moveTo(0, 0)
      s.absarc(0, 0, R, a0, a0 + Math.PI, false)
      s.lineTo(0, 0)
    } else s.absarc(0, 0, R, 0, Math.PI * 2, false)
  } else if (kind === 'wedge') {
    // a künefe slice: sector of 50° with its point toward the viewer's left
    const a = (50 * Math.PI) / 180
    s.moveTo(-R * 0.55, 0)
    s.absarc(-R * 0.55, 0, R * 1.5, -a / 2, a / 2, false)
    s.lineTo(-R * 0.55, 0)
  } else {
    const h = R * 0.85
    s.moveTo(-h, -h)
    s.lineTo(h, -h)
    s.lineTo(h, h)
    s.lineTo(-h, h)
    s.closePath()
  }
  return s
}

function inside(kind: ShapeKind, x: number, z: number) {
  if (kind === 'round') return x * x + z * z < (R * 0.92) ** 2
  if (kind === 'square') return Math.abs(x) < R * 0.78 && Math.abs(z) < R * 0.78
  const dx = x + R * 0.55
  const ang = Math.atan2(z, dx)
  return dx > 0.05 && Math.hypot(dx, z) < R * 1.42 && Math.abs(ang) < (23 * Math.PI) / 180
}

function scatter(kind: ShapeKind, n: number) {
  const pts: [number, number][] = []
  let guard = 0
  while (pts.length < n && guard++ < n * 40) {
    const x = (Math.random() * 2 - 1) * R * 1.0 + (kind === 'wedge' ? R * 0.35 : 0)
    const z = (Math.random() * 2 - 1) * R
    if (inside(kind, x, z)) pts.push([x, z])
  }
  return pts
}

const TOPPING: Partial<Record<LayerKind, { geo: () => THREE.BufferGeometry; colors: string[]; n: number; s: [number, number]; flat?: number }[]>> = {
  pistachio: [{ geo: () => new THREE.DodecahedronGeometry(0.014, 0), colors: ['#8fae4f', '#a9c46a', '#6f8f3a', '#c8d68a', '#b9a35e'], n: 320, s: [0.6, 1.4] }],
  pistachioWhole: [{ geo: () => new THREE.SphereGeometry(0.028, 10, 8), colors: ['#7c9b3c', '#9bb35a', '#86663f'], n: 70, s: [0.8, 1.2], flat: 0.55 }],
  nuts: [
    { geo: () => new THREE.TorusGeometry(0.03, 0.014, 8, 14, Math.PI * 1.1), colors: ['#ead2a2', '#e2c48c'], n: 26, s: [0.9, 1.2] },
    { geo: () => new THREE.SphereGeometry(0.03, 12, 10), colors: ['#a8673a', '#8f5530'], n: 26, s: [0.8, 1.1], flat: 0.55 },
    { geo: () => new THREE.SphereGeometry(0.026, 12, 10), colors: ['#9c6234', '#b97a43'], n: 22, s: [0.8, 1.1] },
    { geo: () => new THREE.SphereGeometry(0.024, 10, 8), colors: ['#7f9e3d', '#99b558'], n: 26, s: [0.8, 1.1], flat: 0.6 },
  ],
  walnut: [{ geo: () => new THREE.IcosahedronGeometry(0.035, 1), colors: ['#7a4a26', '#8a5a32', '#6b3f20'], n: 70, s: [0.7, 1.2], flat: 0.6 }],
  fruits: [
    { geo: () => new THREE.CylinderGeometry(0.07, 0.07, 0.014, 20), colors: ['#d6333a', '#e2454b'], n: 9, s: [0.8, 1.1] },
    { geo: () => new THREE.CylinderGeometry(0.075, 0.075, 0.014, 20), colors: ['#f39c2b', '#f5b041'], n: 8, s: [0.8, 1.1] },
    { geo: () => new THREE.CylinderGeometry(0.06, 0.06, 0.014, 20), colors: ['#7fb83a', '#8fc24a'], n: 7, s: [0.8, 1.1] },
    { geo: () => new THREE.CylinderGeometry(0.055, 0.055, 0.016, 20), colors: ['#f2e6b0'], n: 8, s: [0.8, 1.1] },
  ],
  sugar: [{ geo: () => new THREE.BoxGeometry(0.006, 0.006, 0.006), colors: ['#ffffff', '#fff6e6'], n: 400, s: [0.6, 1.4] }],
}

function Toppings({ kind, shape, y }: { kind: LayerKind; shape: ShapeKind; y: number }) {
  const specs = TOPPING[kind]
  const meshes = useMemo(() => {
    if (!specs) return []
    return specs.map((spec) => {
      const geo = spec.geo()
      const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.55, clearcoat: kind === 'fruits' ? 0.8 : 0.2 })
      const mesh = new THREE.InstancedMesh(geo, mat, spec.n)
      const d = new THREE.Object3D()
      const c = new THREE.Color()
      scatter(shape, spec.n).forEach(([x, z], i) => {
        const sc = spec.s[0] + Math.random() * (spec.s[1] - spec.s[0])
        d.position.set(x, y + 0.012, z)
        d.rotation.set(Math.random() * (kind === 'fruits' ? 0.25 : 6), Math.random() * 6, Math.random() * (kind === 'fruits' ? 0.25 : 6))
        d.scale.set(sc, sc * (spec.flat ?? 1), sc * (spec.flat ? 1.5 : 1))
        d.updateMatrix()
        mesh.setMatrixAt(i, d.matrix)
        mesh.setColorAt(i, c.set(spec.colors[i % spec.colors.length]))
      })
      mesh.castShadow = true
      return mesh
    })
  }, [specs, shape, y, kind])
  return (
    <>
      {meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </>
  )
}

function LayerMesh({ kind, shape, half, h }: { kind: LayerKind; shape: ShapeKind; half?: 'left' | 'right'; h: number }) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(makeShape(shape, half), { depth: h, bevelEnabled: true, bevelThickness: Math.min(0.012, h * 0.2), bevelSize: 0.012, bevelSegments: 3, curveSegments: 72 })
    g.rotateX(-Math.PI / 2)
    return g
  }, [shape, half, h])
  const mats = useMemo(() => makeLayerMats(kind, shape === 'wedge' ? R * 1.2 : R), [kind, shape])
  return (
    <>
      <mesh geometry={geo} material={[mats.cap, mats.side]} castShadow receiveShadow />
      <Toppings kind={kind} shape={half ? 'round' : shape} y={h} />
    </>
  )
}

function PhotoTop({ src, shape }: { src: string; shape: ShapeKind }) {
  const tex = useTexture(src)
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(makeShape(shape), { depth: 0.008, bevelEnabled: false, curveSegments: 72 })
    g.rotateX(-Math.PI / 2)
    return g
  }, [shape])
  const mat = useMemo(() => {
    const t = tex.clone()
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    const img = tex.image as HTMLImageElement
    const a = img.width / img.height
    const span = shape === 'wedge' ? R * 2.6 : R * 2
    const sx = Math.min(1, 1 / a) * 0.92
    const sy = Math.min(1, a) * 0.92
    t.repeat.set(sx / span, sy / span)
    t.offset.set(0.5 - (shape === 'wedge' ? (R * 0.35 * sx) / span : 0), 0.5)
    t.needsUpdate = true
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 })
  }, [tex, shape])
  const side = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c98b3c', roughness: 0.7 }), [])
  return <mesh geometry={geo} material={[mat, side]} receiveShadow />
}

type Built = { layer: Layer; h: number; base: number }

function Stack({ product, layers, explode, labels, spin }: { product: Product; layers: Layer[]; explode: number; labels: string[]; spin: boolean }) {
  const shape = shapeFor(product)
  const built = useMemo(() => {
    let y = 0
    return layers.map((layer) => {
      const h = LAYER_HEIGHT[layer.kind]
      const b: Built = { layer, h, base: y }
      y += h
      return b
    })
  }, [layers])
  const total = built.reduce((s, b) => s + b.h, 0)
  const groups = useRef<(THREE.Group | null)[]>([])
  const spinner = useRef<THREE.Group>(null)
  const ex = useRef(0)
  useFrame((_, dt) => {
    ex.current += (explode - ex.current) * Math.min(1, dt * 5)
    built.forEach((b, i) => {
      const g = groups.current[i]
      if (g) g.position.y = b.base + ex.current * (i + 1) * GAP
    })
    const top = groups.current[built.length]
    if (top) top.position.y = total + ex.current * (built.length + 1.4) * GAP
    if (spinner.current && spin) spinner.current.rotation.y += dt * 0.25
  })
  const lift = -(total + explode * built.length * GAP) / 2
  return (
    <group position={[0, lift * 0.6, 0]}>
      <group ref={spinner}>
        {built.map((b, i) => (
          <group key={i} ref={(g) => void (groups.current[i] = g)}>
            {b.layer.kind === 'split' && b.layer.split ? (
              <>
                <LayerMesh kind={b.layer.split[0]} shape="round" half="left" h={b.h} />
                <LayerMesh kind={b.layer.split[1]} shape="round" half="right" h={b.h} />
              </>
            ) : (
              <LayerMesh kind={b.layer.kind} shape={shape} h={b.h} />
            )}
          </group>
        ))}
        <group ref={(g) => void (groups.current[built.length] = g)}>
          <Suspense fallback={null}>
            <PhotoTop src={product.image} shape={shape} />
          </Suspense>
        </group>
      </group>
      {/* labels live outside the spinning group so they stay readable */}
      {explode > 0.5 &&
        [...built.map((b, i) => ({ y: b.base + (i + 1) * GAP + b.h / 2, label: labels[i] })), { y: total + (built.length + 1.4) * GAP, label: labels[built.length] }].map((l, i) => (
          <Html key={i} position={[R * (shape === 'wedge' ? 1.25 : 1.12), l.y, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
            <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-cream/95 px-2.5 py-1 text-[11px] font-medium text-cocoa shadow ring-1 ring-copper/25">
              <span className="grid size-4 place-items-center rounded-full bg-copper text-[9px] text-cream">{i + 1}</span>
              {l.label}
            </span>
          </Html>
        ))}
    </group>
  )
}

export default function ProductViewer3D({ product, layers }: { product: Product; layers: Layer[] }) {
  const { t, lang } = useI18n()
  const [explode, setExplode] = useState(0)
  const [spin, setSpin] = useState(true)
  useEffect(() => {
    setExplode(0)
    const id = setTimeout(() => setExplode(1), 700)
    return () => clearTimeout(id)
  }, [product.id])
  const labels = useMemo(
    () => [
      ...layers.map((l) => (l.kind === 'split' && l.split ? `${layerNames[l.split[0]][lang]} / ${layerNames[l.split[1]][lang]}` : layerNames[l.kind][lang])),
      t.viewer.realTop,
    ],
    [layers, lang, t],
  )
  const height = layers.length * GAP + 1.4

  return (
    <div className="relative size-full min-h-[340px] bg-[radial-gradient(ellipse_at_50%_40%,#fff8ec_0%,#f1dfc4_60%,#e3c79f_100%)]">
      <Canvas shadows="percentage" dpr={[1, 1.75]} camera={{ fov: 34, position: [2.6, 1.5 + height * 0.25, 3.4] }} gl={{ antialias: true }}>
        <hemisphereLight args={['#fff4e2', '#9a6a44', 0.8]} />
        <directionalLight position={[3, 5, 2]} intensity={2.2} color="#ffe2b8" castShadow shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-3, 2, -2]} intensity={0.6} color="#9fd0cf" />
        <Environment resolution={128} frames={1}>
          <Lightformer intensity={2.5} color="#ffe6c4" position={[0, 4, 2]} scale={[5, 2, 1]} rotation-x={Math.PI / 2} />
          <Lightformer intensity={1} color="#ffffff" position={[-4, 1, 1]} scale={[2, 3, 1]} rotation-y={Math.PI / 2} />
          <Lightformer intensity={0.8} color="#e7b85b" position={[4, 1, -1]} scale={[2, 3, 1]} rotation-y={-Math.PI / 2} />
        </Environment>
        <Suspense fallback={null}>
          <Stack product={product} layers={layers} explode={explode} labels={labels} spin={spin} />
        </Suspense>
        <ContactShadows position={[0, -0.75, 0]} opacity={0.45} scale={4} blur={2.4} far={2} color="#4a3028" />
        <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={0.5} maxPolarAngle={1.45} minAzimuthAngle={-0.2} maxAzimuthAngle={1.4} target={[0, 0, 0]} />
      </Canvas>

      <div className="pointer-events-none absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-cream/85 px-3 py-1.5 text-[11px] text-cocoa/80 backdrop-blur">
        <Hand className="size-3.5" /> {t.viewer.drag}
      </div>
      <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-full bg-cream/90 p-2 ps-4 shadow-lg ring-1 ring-copper/20 backdrop-blur">
        <Layers className="size-4 shrink-0 text-copper" />
        <label className="flex flex-1 items-center gap-2 text-[11px] text-cocoa/70">
          <span className="hidden sm:inline">{t.viewer.assemble}</span>
          <input type="range" min={0} max={1} step={0.01} value={explode} onChange={(e) => setExplode(Number(e.target.value))} className="w-full accent-cherry" aria-label={t.viewer.explode} />
          <span className="hidden sm:inline">{t.viewer.explode}</span>
        </label>
        <button onClick={() => setSpin((s) => !s)} className="grid size-8 shrink-0 place-items-center rounded-full bg-cocoa text-cream" aria-label={spin ? 'Pause' : 'Play'}>
          {spin ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
        </button>
      </div>
    </div>
  )
}
