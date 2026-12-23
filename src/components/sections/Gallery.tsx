import { products } from '../../data/menu'
import { productName, useI18n } from '../../i18n'
import { openProduct } from '../../lib/ui'
import { Eyebrow } from '../Ornaments'

export default function Gallery() {
  const { t, lang } = useI18n()
  const pics = products.filter((p) => p.category === 'kunefe' || p.category === 'slices' || p.category === 'individual')
  const rows = [pics.filter((_, i) => i % 2 === 0), pics.filter((_, i) => i % 2 === 1)]
  return (
    <section className="overflow-hidden bg-cream py-24" aria-labelledby="gallery-title">
      <div className="mx-auto mb-10 max-w-7xl px-5 sm:px-8">
        <Eyebrow className="text-cherry">{t.gallery.eyebrow}</Eyebrow>
        <h2 id="gallery-title" className="mt-3 font-display text-[clamp(2.4rem,5vw,4rem)] leading-none font-semibold text-cocoa">{t.gallery.title}</h2>
        <p className="mt-3 text-sm text-cocoa/70">{t.gallery.body}</p>
      </div>
      <div className="space-y-4" dir="ltr">
        {rows.map((row, r) => (
          <div key={r} className="flex w-max animate-marquee gap-4" style={{ animationDirection: r ? 'reverse' : 'normal' }}>
            {[...row, ...row].map((p, i) => (
              <button key={p.id + i} onClick={() => openProduct(p.id)} className="group relative h-56 w-44 shrink-0 overflow-hidden rounded-[1.4rem] sm:h-72 sm:w-60" tabIndex={i >= row.length ? -1 : 0} aria-hidden={i >= row.length}>
                <img src={p.image} alt={productName(p, lang)} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-ink/80 to-transparent p-3 text-start text-sm text-cream transition-transform duration-500 group-hover:translate-y-0" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                  {productName(p, lang)}
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
