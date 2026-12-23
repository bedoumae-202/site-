import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { productById } from '../../data/menu'
import { formatDA, productName, useI18n } from '../../i18n'
import { openProduct, showCategory } from '../../lib/ui'
import { Eyebrow } from '../Ornaments'

export default function Drinks() {
  const { t, lang } = useI18n()
  const items = ['cay', 'turk-kahvesi', 'kahve'].map(productById)
  return (
    <section id="drinks" className="relative overflow-hidden bg-turquoise-deep py-24 text-cream">
      <div className="pointer-events-none absolute inset-0 bg-girih-light" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
        <div>
          <Eyebrow className="text-saffron">{t.drinks.eyebrow}</Eyebrow>
          <h2 className="mt-4 font-display text-[clamp(2.4rem,5vw,4rem)] leading-none font-semibold">{t.drinks.title}</h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/80">{t.drinks.body}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            <button onClick={() => showCategory('hot')} className="inline-flex items-center gap-2 rounded-full bg-cream px-5 py-3 text-sm font-medium text-turquoise-deep">
              {t.menu.eyebrow} · {lang === 'ar' ? 'ساخنة' : lang === 'fr' ? 'Chaudes' : 'Sıcak'} <ArrowUpRight className="size-4 rtl:-scale-x-100" />
            </button>
            <button onClick={() => showCategory('cold')} className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm ring-1 ring-cream/40 hover:bg-white/10">
              {lang === 'ar' ? 'باردة' : lang === 'fr' ? 'Froides' : 'Soğuk'}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-3 items-end gap-3 sm:gap-6">
          {items.map((p, i) => (
            <motion.button
              key={p.id}
              onClick={() => openProduct(p.id)}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ delay: i * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className={`group text-start ${i === 1 ? 'sm:-translate-y-10' : ''}`}
            >
              <div className="relative aspect-[3/4] overflow-hidden shadow-2xl clip-arch">
                <img src={p.image} alt={productName(p, lang)} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
              <p className="mt-4 font-display text-xl font-semibold italic sm:text-2xl">{productName(p, lang)}</p>
              <p className="text-sm text-saffron">{formatDA(p.prices[0].amount!, lang)}</p>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  )
}
