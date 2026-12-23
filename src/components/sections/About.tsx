import { motion, useScroll, useTransform } from 'motion/react'
import { Users } from 'lucide-react'
import { useRef } from 'react'
import { useI18n } from '../../i18n'
import { Divider, Eyebrow } from '../Ornaments'

export default function About() {
  const { t } = useI18n()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [60, -60])
  const s = useTransform(scrollYProgress, [0, 1], [1.15, 1])
  return (
    <section id="about" ref={ref} className="relative bg-sand py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
        <motion.figure style={{ y }} className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-4 border border-copper/40 clip-arch" />
          <div className="aspect-[4/5] overflow-hidden clip-arch">
            <motion.img style={{ scale: s }} src={`${import.meta.env.BASE_URL}images/hero.webp`} alt={t.about.photo} loading="lazy" className="size-full object-cover" />
          </div>
          <figcaption className="mt-4 text-center font-display text-sm text-cocoa/70 italic">{t.about.photo}</figcaption>
        </motion.figure>
        <div>
          <Eyebrow className="text-copper">{t.about.eyebrow}</Eyebrow>
          <h2 className="mt-4 font-display text-[clamp(2.4rem,5vw,4rem)] leading-[0.98] font-semibold text-cocoa">{t.about.title}</h2>
          <Divider className="my-8 max-w-xs text-copper" />
          <p className="max-w-lg text-base leading-relaxed text-cocoa/80">{t.about.body}</p>
          <p className="mt-8 inline-flex items-center gap-3 rounded-full bg-cream px-5 py-3 text-sm text-cocoa ring-1 ring-copper/25">
            <Users className="size-4 text-turquoise" /> {t.about.family}
          </p>
          <p className="mt-10 font-display text-3xl text-cherry italic">Özenle Hazırlandı, Zamansız Lezzetler</p>
        </div>
      </div>
    </section>
  )
}
