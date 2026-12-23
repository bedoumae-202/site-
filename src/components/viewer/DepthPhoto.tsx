import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import type { Product } from '../../data/menu'

/** 2.5D parallax presentation for items without a layered build (drinks, ice cream…). */
export default function DepthPhoto({ product, alt, steam }: { product: Product; alt: string; steam?: boolean }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 90, damping: 16 })
  const sy = useSpring(my, { stiffness: 90, damping: 16 })
  const rx = useTransform(sy, [-0.5, 0.5], [10, -10])
  const ry = useTransform(sx, [-0.5, 0.5], [-14, 14])
  const bgX = useTransform(sx, [-0.5, 0.5], [18, -18])
  const glare = useTransform(sx, [-0.5, 0.5], ['20%', '80%'])
  return (
    <div
      className="relative size-full min-h-[340px] overflow-hidden bg-cocoa [perspective:1000px]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width - 0.5)
        my.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onPointerLeave={() => (mx.set(0), my.set(0))}
    >
      <motion.img src={product.image} alt="" aria-hidden style={{ x: bgX }} className="absolute inset-[-10%] size-[120%] object-cover opacity-60 blur-2xl" />
      <motion.div style={{ rotateX: rx, rotateY: ry }} className="absolute inset-[9%] [transform-style:preserve-3d]">
        <div className="absolute inset-0 translate-y-6 rounded-[2rem] bg-black/40 blur-2xl [transform:translateZ(-60px)]" />
        <img src={product.image} alt={alt} className="absolute inset-0 size-full rounded-[2rem] object-cover shadow-2xl ring-1 ring-white/20" />
        <motion.div style={{ left: glare }} className="pointer-events-none absolute inset-y-0 w-1/3 -translate-x-1/2 rounded-[2rem] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        {steam && (
          <div className="pointer-events-none absolute start-1/2 top-[8%] flex gap-3 [transform:translateZ(60px)]" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="block h-12 w-2 rounded-full bg-white/70 blur-[3px] [animation:steam_2.6s_ease-out_infinite]" style={{ animationDelay: `${i * 0.6}s` }} />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
