import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'
import { useI18n, formatDA } from '../../i18n'
import { openProduct } from '../../lib/ui'
import { Eyebrow, Pistachio } from '../Ornaments'

const N = 8
const wedgePath = (i: number) => {
  const pts = ['50% 50%']
  const a0 = (i / N) * Math.PI * 2 - Math.PI / 2
  const a1 = ((i + 1) / N) * Math.PI * 2 - Math.PI / 2
  for (let k = 0; k <= 6; k++) {
    const a = a0 + ((a1 - a0) * k) / 6
    pts.push(`${50 + Math.cos(a) * 52}% ${50 + Math.sin(a) * 52}%`)
  }
  return `polygon(${pts.join(',')})`
}

function Wedge({ i, p }: { i: number; p: MotionValue<number> }) {
  const mid = ((i + 0.5) / N) * Math.PI * 2 - Math.PI / 2
  const hero = i === 1
  // explode 0.1→0.4, hold, reassemble 0.68→0.92
  const dist = useTransform(p, [0.1, 0.4, 0.68, 0.92], [0, hero ? 34 : 18, hero ? 34 : 18, 0])
  const lift = useTransform(p, [0.1, 0.4, 0.68, 0.92], [0, hero ? 90 : 20 + i * 6, hero ? 90 : 20 + i * 6, 0])
  const spin = useTransform(p, [0.1, 0.4, 0.68, 0.92], [0, (i % 2 ? 1 : -1) * 8, (i % 2 ? 1 : -1) * 8, 0])
  const x = useTransform(dist, (d) => `${Math.cos(mid) * d}%`)
  const y = useTransform(dist, (d) => `${Math.sin(mid) * d}%`)
  return (
    <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ x, y, z: lift, rotateZ: spin }}>
      <div className="absolute inset-0 drop-shadow-[0_20px_18px_rgba(40,20,8,0.45)]" style={{ clipPath: wedgePath(i) }}>
        <img src={`${import.meta.env.BASE_URL}images/plate-klasik.webp`} alt="" className="size-full object-cover" draggable={false} />
      </div>
    </motion.div>
  )
}

export default function SliceStory() {
  const { t, lang } = useI18n()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const tilt = useTransform(p, [0, 0.15, 0.85, 1], [20, 58, 58, 20])
  const trayScale = useTransform(p, [0, 0.4, 0.92], [0.92, 1, 0.96])
  const cardOpacity = useTransform(p, [0.36, 0.44, 0.64, 0.7], [0, 1, 1, 0])
  const cardY = useTransform(p, [0.36, 0.44], [30, 0])
  const step = useTransform<number, number>(p, (v) => (v < 0.12 ? 0 : v < 0.38 ? 1 : v < 0.7 ? 2 : 3))

  return (
    <section id="art" ref={ref} className="relative h-[340vh] bg-cocoa text-cream">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden bg-girih-light">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_60%_55%,rgba(231,184,91,0.28),transparent_70%)]" />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-6 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative z-10 pt-20 lg:pt-0">
            <Eyebrow className="text-saffron">{t.art.eyebrow}</Eyebrow>
            <h2 className="mt-4 font-display text-[clamp(2.6rem,6vw,4.8rem)] leading-none font-semibold italic">{t.art.title}</h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/75">{t.art.body}</p>
            <ol className="mt-8 hidden space-y-3 sm:block">
              {t.art.steps.map((s, i) => (
                <StepItem key={s} i={i} label={s} step={step} />
              ))}
            </ol>
          </div>

          <div className="relative mx-auto aspect-square w-[min(88vw,560px)] [perspective:1600px]">
            {[
              ['6%', '10%', 30, 0.8],
              ['88%', '20%', 24, 1.2],
              ['80%', '86%', 34, 1],
              ['10%', '80%', 22, 1.4],
            ].map(([l, tp, s, d], i) => (
              <Pistachio key={i} className="animate-float absolute z-20 opacity-90" style={{ left: l as string, top: tp as string, width: s as number, animationDelay: `${(d as number) * 1.3}s` }} />
            ))}
            <motion.div style={{ rotateX: tilt, scale: trayScale }} className="absolute inset-0 [transform-style:preserve-3d]">
              <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_90deg,#7a4a2c,#d79a63,#9c6440,#e9b886,#7a4a2c)] shadow-[0_40px_80px_rgba(0,0,0,0.5),inset_0_0_30px_rgba(40,20,8,0.6)]" />
              <div className="absolute inset-[5%] rounded-full bg-[repeating-conic-gradient(rgba(60,30,10,0.25)_0deg_3deg,transparent_3deg_15deg)]" />
              <div className="absolute inset-[10%] [transform-style:preserve-3d]">
                {Array.from({ length: N }).map((_, i) => (
                  <Wedge key={i} i={i} p={p} />
                ))}
              </div>
            </motion.div>
            <motion.button
              onClick={() => openProduct('s-pistache')}
              style={{ opacity: cardOpacity, y: cardY }}
              className="absolute end-[-2%] bottom-[2%] z-30 flex w-56 items-center gap-3 rounded-2xl bg-cream p-2.5 text-start text-ink shadow-2xl sm:end-[-8%]"
            >
              <img src={`${import.meta.env.BASE_URL}images/tranches-tranches-kunefe-pistache.webp`} alt="" className="size-16 rounded-xl object-cover" loading="lazy" />
              <span>
                <span className="block text-[10px] tracking-[0.18em] text-copper uppercase">A Perfect Slice</span>
                <span className="block font-display text-lg leading-tight font-semibold italic">Dilim Künefe</span>
                <span className="text-xs text-cocoa/70">{formatDA(350, lang)}</span>
              </span>
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  )
}

function StepItem({ i, label, step }: { i: number; label: string; step: MotionValue<number> }) {
  const active = useTransform(step, (s) => (s === i ? 1 : 0.35))
  const w = useTransform(step, (s) => (s === i ? 40 : 14))
  return (
    <motion.li style={{ opacity: active }} className="flex items-center gap-3 text-sm">
      <motion.span style={{ width: w }} className="h-px bg-saffron" />
      <span className="font-display text-base italic">{String(i + 1).padStart(2, '0')}</span>
      {label}
    </motion.li>
  )
}
