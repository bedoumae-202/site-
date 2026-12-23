import { motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { ArrowDown, MapPin, RotateCcw } from 'lucide-react'
import { useRef } from 'react'
import { useI18n, formatDA } from '../../i18n'
import { products } from '../../data/menu'
import { replayIntro } from '../../lib/ui'
import { Pistachio, Star } from '../Ornaments'

const BITS = [
  { x: '8%', y: '18%', s: 34, r: 20, d: 0.9 },
  { x: '86%', y: '12%', s: 26, r: -30, d: 1.4 },
  { x: '92%', y: '62%', s: 40, r: 60, d: 0.6 },
  { x: '4%', y: '72%', s: 28, r: -10, d: 1.2 },
  { x: '70%', y: '88%', s: 22, r: 40, d: 1.6 },
  { x: '22%', y: '94%', s: 30, r: -50, d: 0.8 },
]

export default function Hero() {
  const { t, lang } = useI18n()
  const ref = useRef<HTMLElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18 })
  const sy = useSpring(my, { stiffness: 60, damping: 18 })
  const rotX = useTransform(sy, [-1, 1], [62, 48])
  const rotZ = useTransform(sx, [-1, 1], [-6, 6])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const plateY = useTransform(scrollYProgress, [0, 1], [0, 160])
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const kunefeCount = products.filter((p) => p.category === 'kunefe').length

  return (
    <section
      id="top"
      ref={ref}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        mx.set(((e.clientX - r.left) / r.width) * 2 - 1)
        my.set(((e.clientY - r.top) / r.height) * 2 - 1)
      }}
      className="relative isolate min-h-[100svh] overflow-hidden bg-cream pt-24 bg-girih"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_70%_55%,rgba(231,184,91,0.35),transparent_70%)]" />
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 sm:px-8 lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[1.05fr_1fr]">
        <motion.div style={{ y: textY }} className="relative z-10 max-w-xl">
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-xs text-copper ring-1 ring-copper/25">
            <Star className="size-3" /> {t.hero.kicker}
          </motion.p>
          <h1 className="font-display text-[clamp(2.8rem,7vw,5.6rem)] leading-[0.95] font-semibold text-cocoa">
            <motion.span initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="block">
              {t.hero.title1}
            </motion.span>
            <motion.span initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="block text-cherry italic">
              {t.hero.title2}
            </motion.span>
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-6 max-w-md text-[15px] leading-relaxed text-cocoa/80">
            {t.hero.body}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 }} className="mt-8 flex flex-wrap gap-3">
            <a href="#menu" className="inline-flex items-center gap-2 rounded-full bg-cherry px-6 py-3.5 text-sm font-medium text-cream shadow-lg shadow-cherry/25 transition hover:bg-[#a3433d]">
              {t.hero.ctaMenu} <ArrowDown className="size-4" />
            </a>
            <a href="#locations" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-medium text-cocoa ring-1 ring-cocoa/15 transition hover:ring-cocoa/40">
              <MapPin className="size-4 text-turquoise" /> {t.hero.ctaFind}
            </a>
            <button onClick={replayIntro} className="inline-flex items-center gap-2 rounded-full px-4 py-3.5 text-sm text-cocoa/70 transition hover:text-cocoa">
              <RotateCcw className="size-4" /> {t.hero.ctaReplay}
            </button>
          </motion.div>
          <dl className="mt-12 grid max-w-md grid-cols-3 divide-x divide-cocoa/15 rtl:divide-x-reverse">
            {[
              [String(kunefeCount), t.hero.stat1],
              ['2', t.hero.stat2],
              ['✦', t.hero.stat3],
            ].map(([n, l]) => (
              <div key={l} className="px-4 first:ps-0">
                <dt className="font-display text-3xl font-semibold text-copper">{n === '✦' ? <Star className="size-6" /> : n}</dt>
                <dd className="mt-1 text-xs leading-snug text-cocoa/70">{l}</dd>
              </div>
            ))}
          </dl>
        </motion.div>

        {/* 2.5D table: copper tray with the real künefe photo, tilted toward the viewer */}
        <motion.div style={{ y: plateY }} className="relative mx-auto aspect-square w-full max-w-[560px] [perspective:1400px]">
          {BITS.map((b, i) => (
            <FloatBit key={i} b={b} i={i} sx={sx} sy={sy} />
          ))}
          <motion.div style={{ rotateX: rotX, rotateZ: rotZ }} className="absolute inset-[6%] [transform-style:preserve-3d]" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}>
            {/* shadow */}
            <div className="absolute inset-[4%] translate-y-[8%] rounded-full bg-cocoa/40 blur-2xl [transform:translateZ(-40px)]" />
            {/* copper tray */}
            <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_120deg,#8c5534,#e0a876,#b87950,#f0c194,#8c5534,#d79a63,#8c5534)] shadow-[inset_0_0_0_6px_rgba(255,220,170,0.35),inset_0_0_40px_rgba(60,30,10,0.5)]" />
            <div className="absolute inset-[4%] rounded-full border border-[#f6d2a4]/40" />
            <div className="absolute inset-[7%] rounded-full bg-[repeating-conic-gradient(from_0deg,rgba(80,40,15,0.18)_0deg_4deg,transparent_4deg_22.5deg)]" />
            {/* the real künefe */}
            <div className="absolute inset-[12%] rounded-full shadow-[0_18px_30px_rgba(60,30,10,0.45)] [transform:translateZ(18px)]">
              <img src={`${import.meta.env.BASE_URL}images/plate-klasik.webp`} alt="Klasik Künefe — Paşa Künefe Turc" className="animate-spin-slow size-full rounded-full object-cover" />
              <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,240,200,0.35),transparent_45%)]" />
            </div>
          </motion.div>
          {/* tea card */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1, duration: 0.8 }} className="absolute end-0 bottom-[8%] z-30 flex items-center gap-3 rounded-2xl bg-cream/95 p-2.5 pe-4 shadow-xl ring-1 ring-copper/20 backdrop-blur">
            <div className="relative">
              <img src={`${import.meta.env.BASE_URL}images/boissons-chaudes-cay.webp`} alt="Çay" className="size-14 rounded-xl object-cover" loading="lazy" />
              <span className="absolute -top-3 start-5 h-4 w-1 rounded-full bg-white/80 blur-[2px] [animation:steam_2.4s_ease-out_infinite]" />
            </div>
            <div>
              <p className="font-display text-lg leading-none font-semibold text-cocoa italic">Çay</p>
              <p className="mt-1 text-xs text-copper">{formatDA(50, lang)}</p>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.3, duration: 0.8 }} className="absolute start-0 top-[10%] z-30 rounded-2xl bg-cocoa px-4 py-3 text-cream shadow-xl">
            <p className="text-[10px] tracking-[0.2em] text-saffron uppercase">Klasik Künefe</p>
            <p className="font-display text-2xl font-semibold">{formatDA(700, lang)}</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

function FloatBit({ b, i, sx, sy }: { b: (typeof BITS)[number]; i: number; sx: MotionValue<number>; sy: MotionValue<number> }) {
  const x = useTransform(sx, (v) => v * 30 * b.d)
  const y = useTransform(sy, (v) => v * 24 * b.d)
  return (
    <motion.div className="absolute z-20" style={{ left: b.x, top: b.y, x, y }}>
      <Pistachio className="animate-float drop-shadow-md" style={{ width: b.s, ['--r' as string]: `${b.r}deg`, animationDelay: `${i * 0.7}s` }} />
    </motion.div>
  )
}
