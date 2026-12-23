import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { productById, type Product } from '../../data/menu'
import { formatDA, productName, useI18n, type Dict } from '../../i18n'
import { openProduct } from '../../lib/ui'
import { Eyebrow, Pistachio, Star } from '../Ornaments'

type Key = keyof Dict['campaigns']
type Theme = { key: Key; product: string; bg: string; text: string; accent: string; muted: string; button: string; floaters: ReactNode[] }

const drop = (c: string) => <span className="block size-3 rounded-full" style={{ background: c, boxShadow: `inset -2px -2px 3px rgba(0,0,0,.2)` }} />
const flake = (c: string) => <Star className="size-4" style={{ color: c }} />
const wave = (c: string) => (
  <svg viewBox="0 0 80 20" className="w-16" aria-hidden>
    <path d="M2 10c10-10 16 10 26 0s16 10 26 0 16 10 24 0" stroke={c} strokeWidth="4" fill="none" strokeLinecap="round" />
  </svg>
)

const THEMES: Theme[] = [
  {
    key: 'golden', product: 'klasik',
    bg: 'bg-[linear-gradient(135deg,#f7d68f_0%,#e7b85b_45%,#c98a4e_100%)]', text: 'text-cocoa', accent: 'text-cherry', muted: 'text-cocoa/75', button: 'bg-cocoa text-cream',
    floaters: [flake('#fff5e8'), <Pistachio className="w-8" />, flake('#8c5534'), <Pistachio className="w-6" />, flake('#fff5e8')],
  },
  {
    key: 'pistachio', product: 'fistikzade',
    bg: 'bg-[linear-gradient(140deg,#3f5229_0%,#56693a_45%,#91a66b_100%)]', text: 'text-cream', accent: 'text-[#dfe9b8]', muted: 'text-cream/80', button: 'bg-cream text-pistachio-deep',
    floaters: [<Pistachio className="w-10" />, <Pistachio className="w-7" />, <Pistachio className="w-12" />, <Pistachio className="w-6" />, <Pistachio className="w-9" />],
  },
  {
    key: 'velvet', product: 'beyaz',
    bg: 'bg-[linear-gradient(160deg,#fffaf2_0%,#f6ead8_55%,#ead6b6_100%)]', text: 'text-cocoa', accent: 'text-copper', muted: 'text-cocoa/70', button: 'bg-copper text-cream',
    floaters: [drop('#fffdf8'), drop('#f3e3cc'), flake('#e7b85b'), drop('#ffffff'), flake('#d9b98f')],
  },
  {
    key: 'chocolate', product: 'cikolatali',
    bg: 'bg-[linear-gradient(150deg,#2b1712_0%,#4a3028_55%,#6b4433_100%)]', text: 'text-cream', accent: 'text-saffron', muted: 'text-cream/75', button: 'bg-saffron text-ink',
    floaters: [wave('#8a5a3c'), <Pistachio className="w-7" />, wave('#5a3324'), drop('#7a4a32'), <Pistachio className="w-6" />],
  },
  {
    key: 'pasha', product: 'pasa',
    bg: 'bg-[linear-gradient(140deg,#7d2622_0%,#b94e48_60%,#c86a4e_100%)]', text: 'text-cream', accent: 'text-saffron', muted: 'text-cream/80', button: 'bg-cream text-cherry',
    floaters: [flake('#e7b85b'), flake('#fff5e8'), flake('#4c9c9a'), flake('#e7b85b'), flake('#fff5e8')],
  },
]

const POS = [
  { l: '6%', t: '14%' },
  { l: '44%', t: '6%' },
  { l: '90%', t: '30%' },
  { l: '12%', t: '84%' },
  { l: '82%', t: '88%' },
]

function lowestPrice(p: Product) {
  const vals = p.prices.map((x) => x.amount).filter((x): x is number => x !== null)
  return Math.min(...vals)
}

function Campaign({ theme, index }: { theme: Theme; index: number }) {
  const { t, lang } = useI18n()
  const p = productById(theme.product)
  const c = t.campaigns[theme.key]
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], [80, -80])
  const floatY = useTransform(scrollYProgress, [0, 1], [140, -140])
  const bigY = useTransform(scrollYProgress, [0, 1], [-60, 60])
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 120, damping: 14 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 120, damping: 14 })
  const flip = index % 2 === 1
  const priced = p.prices.filter((x) => x.amount !== null)

  return (
    <div ref={ref} className={`relative isolate overflow-hidden ${theme.bg} ${theme.text}`}>
      <div className={`pointer-events-none absolute inset-0 -z-10 ${theme.text === 'text-cream' ? 'bg-girih-light' : 'bg-girih'} opacity-70`} />
      <motion.span style={{ y: bigY }} className={`pointer-events-none absolute -z-10 font-display text-[38vw] leading-none font-bold italic opacity-[0.07] select-none ${flip ? 'start-[-4vw]' : 'end-[-4vw]'} top-[-6vw]`} aria-hidden>
        {String(index + 1).padStart(2, '0')}
      </motion.span>
      <motion.div style={{ y: floatY }} className="pointer-events-none absolute inset-0 -z-10">
        {theme.floaters.map((f, i) => (
          <span key={i} className="animate-float absolute" style={{ left: POS[i].l, top: POS[i].t, animationDelay: `${i * 0.8}s`, ['--r' as string]: `${i * 37}deg` }}>
            {f}
          </span>
        ))}
      </motion.div>

      <div className={`mx-auto grid min-h-[88svh] max-w-7xl items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2 ${flip ? 'lg:[&>*:first-child]:order-2' : ''}`}>
        <motion.div style={{ y: imgY }} className="relative mx-auto w-full max-w-[440px] [perspective:1200px]">
          <motion.button
            onClick={() => openProduct(p.id)}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              mx.set((e.clientX - r.left) / r.width - 0.5)
              my.set((e.clientY - r.top) / r.height - 0.5)
            }}
            onPointerLeave={() => (mx.set(0), my.set(0))}
            style={{ rotateX: rx, rotateY: ry }}
            className="group relative block aspect-[4/5] w-full [transform-style:preserve-3d]"
            aria-label={`${productName(p, lang)} — ${t.signature.see}`}
          >
            <div className="absolute inset-[-14px] rounded-t-full border border-current opacity-30 clip-arch [transform:translateZ(-30px)]" />
            <div className="absolute inset-0 overflow-hidden shadow-2xl clip-arch">
              <img src={p.image} alt={productName(p, lang)} loading="lazy" className="size-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-silk)] group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-white/10" />
            </div>
            <span className="absolute -bottom-5 start-1/2 -translate-x-1/2 rounded-full bg-cream px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-cocoa shadow-xl [transform:translateZ(50px)] rtl:translate-x-1/2">
              {t.signature.from} {formatDA(lowestPrice(p), lang)}
            </span>
          </motion.button>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-15%' }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="max-w-lg">
          <Eyebrow className={theme.accent}>{c.tag}</Eyebrow>
          <h3 className="mt-4 font-display text-[clamp(2.6rem,5.5vw,4.6rem)] leading-[0.95] font-semibold">{c.title}</h3>
          <p className={`mt-2 font-display text-xl italic ${theme.accent}`}>{p.name}{p.nameAr && lang !== 'ar' ? ` · ${p.nameAr}` : ''}</p>
          <p className={`mt-6 text-base leading-relaxed ${theme.muted}`}>{c.line}</p>
          {p.description && <p className={`mt-3 text-sm ${theme.muted}`}>{p.description[lang]}</p>}
          <ul className="mt-8 flex flex-wrap gap-2">
            {priced.map((x, i) => (
              <li key={i} className="rounded-full px-4 py-2 text-sm ring-1 ring-current/25">
                {x.size && <span className="opacity-70">{t.sizes[x.size]} · </span>}
                <span className="font-semibold">{formatDA(x.amount!, lang)}</span>
              </li>
            ))}
          </ul>
          <button onClick={() => openProduct(p.id)} className={`mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium shadow-lg transition hover:scale-[1.02] ${theme.button}`}>
            {t.signature.see} <ArrowUpRight className="size-4 rtl:-scale-x-100" />
          </button>
        </motion.div>
      </div>
    </div>
  )
}

export default function Campaigns() {
  const { t } = useI18n()
  return (
    <section id="signature" className="relative">
      <div className="bg-cream px-5 pt-24 pb-14 text-center sm:px-8">
        <Eyebrow className="text-copper">{t.signature.eyebrow}</Eyebrow>
        <h2 className="mx-auto mt-4 max-w-3xl font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-none font-semibold text-cocoa">{t.signature.title}</h2>
        <p className="mx-auto mt-4 max-w-md text-sm text-cocoa/70">{t.signature.body}</p>
      </div>
      {THEMES.map((th, i) => (
        <Campaign key={th.key} theme={th} index={i} />
      ))}
    </section>
  )
}
