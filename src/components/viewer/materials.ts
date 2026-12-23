import * as THREE from 'three'
import type { LayerKind } from '../../data/layers'

function canvasTex(draw: (ctx: CanvasRenderingContext2D, s: number) => void, size = 512) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  draw(c.getContext('2d')!, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

/** Shredded kadayıf: thousands of thin golden strands. */
function kadayif(horizontal: boolean) {
  return canvasTex((ctx, s) => {
    ctx.fillStyle = '#b8741f'
    ctx.fillRect(0, 0, s, s)
    const cols = ['#f3cd7d', '#e9b45a', '#d99a3e', '#c4802a', '#8d5214', '#fbe0a0']
    for (let i = 0; i < 4200; i++) {
      ctx.strokeStyle = cols[(Math.random() * cols.length) | 0]
      ctx.globalAlpha = 0.55 + Math.random() * 0.45
      ctx.lineWidth = 0.8 + Math.random() * 1.6
      const x = Math.random() * s
      const y = Math.random() * s
      const len = 18 + Math.random() * 46
      const a = horizontal ? (Math.random() - 0.5) * 0.5 : Math.random() * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(x + Math.cos(a + 0.6) * len * 0.5, y + Math.sin(a + 0.6) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  })
}
function soft(base: string, spots: string, n = 900) {
  return canvasTex((ctx, s) => {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, s, s)
    for (let i = 0; i < n; i++) {
      const r = 2 + Math.random() * 14
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r)
      g.addColorStop(0, spots)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.save()
      ctx.translate(Math.random() * s, Math.random() * s)
      ctx.fillStyle = g
      ctx.fillRect(-r, -r, r * 2, r * 2)
      ctx.restore()
    }
  })
}
function phyllo() {
  return canvasTex((ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s)
    for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, i % 2 ? '#e8b866' : '#c98b3c')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, s, s)
    for (let i = 0; i < 300; i++) {
      ctx.fillStyle = `rgba(255,230,170,${Math.random() * 0.3})`
      ctx.fillRect(Math.random() * s, Math.random() * s, 20 + Math.random() * 60, 1)
    }
  })
}

export type LayerMats = { cap: THREE.Material; side: THREE.Material }

export function makeLayerMats(kind: LayerKind, radius: number): LayerMats {
  const capRepeat = (t: THREE.Texture) => {
    t.repeat.set(1 / (radius * 2), 1 / (radius * 2))
    t.offset.set(0.5, 0.5)
    return t
  }
  switch (kind) {
    case 'kadayif': {
      const cap = capRepeat(kadayif(false))
      const side = kadayif(true)
      side.repeat.set(1.2, 4)
      return {
        cap: new THREE.MeshStandardMaterial({ map: cap, bumpMap: cap, bumpScale: 2.2, roughness: 0.62 }),
        side: new THREE.MeshStandardMaterial({ map: side, bumpMap: side, bumpScale: 2, roughness: 0.65 }),
      }
    }
    case 'cream':
    case 'cheese': {
      const t = capRepeat(soft(kind === 'cream' ? '#fbf3e3' : '#f6ebc4', kind === 'cream' ? 'rgba(255,255,255,0.9)' : 'rgba(240,215,150,0.6)'))
      const m = new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.85, sheen: 0.6, sheenColor: new THREE.Color('#ffffff') })
      return { cap: m, side: m }
    }
    case 'chocolate': {
      const m = new THREE.MeshPhysicalMaterial({ color: '#3a1d12', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 })
      return { cap: m, side: m }
    }
    case 'whiteChocolate': {
      const m = new THREE.MeshPhysicalMaterial({ color: '#f4e7cf', roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.2 })
      return { cap: m, side: m }
    }
    case 'pistachioCream': {
      const m = new THREE.MeshPhysicalMaterial({ color: '#a7b85c', roughness: 0.35, clearcoat: 0.6 })
      return { cap: m, side: m }
    }
    case 'syrup': {
      const m = new THREE.MeshPhysicalMaterial({ color: '#d08a1e', roughness: 0.05, transmission: 0.6, thickness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1 })
      return { cap: m, side: m }
    }
    case 'phyllo':
    case 'dough': {
      const t = phyllo()
      const cap = capRepeat(soft(kind === 'dough' ? '#e9c78c' : '#d9a24f', 'rgba(170,100,30,0.35)', 400))
      return {
        cap: new THREE.MeshStandardMaterial({ map: cap, roughness: 0.7 }),
        side: new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }),
      }
    }
    case 'pistachio':
    case 'pistachioWhole': {
      const t = capRepeat(soft('#7f9b3f', 'rgba(200,220,130,0.8)', 1400))
      const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })
      return { cap: m, side: m }
    }
    case 'walnut':
    case 'nuts': {
      const t = capRepeat(soft('#8a5a32', 'rgba(220,180,120,0.6)', 900))
      const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })
      return { cap: m, side: m }
    }
    case 'fruits': {
      const m = new THREE.MeshPhysicalMaterial({ color: '#f2e2c2', roughness: 0.4, clearcoat: 0.5 })
      return { cap: m, side: m }
    }
    case 'sugar': {
      const m = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.9 })
      return { cap: m, side: m }
    }
    default: {
      const m = new THREE.MeshStandardMaterial({ color: '#cccccc' })
      return { cap: m, side: m }
    }
  }
}

export const LAYER_HEIGHT: Record<LayerKind, number> = {
  kadayif: 0.15, cream: 0.1, cheese: 0.1, chocolate: 0.04, whiteChocolate: 0.04, pistachioCream: 0.05,
  pistachio: 0.025, pistachioWhole: 0.025, nuts: 0.025, walnut: 0.06, fruits: 0.02, phyllo: 0.035,
  syrup: 0.014, dough: 0.05, sugar: 0.008, split: 0.04,
}
