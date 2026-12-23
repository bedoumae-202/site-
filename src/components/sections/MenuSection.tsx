import { AnimatePresence, motion } from 'motion/react'
import { Box, Search, X } from 'lucide-react'
import { getLayers } from '../../data/layers'
import { useEffect, useMemo, useState } from 'react'
import { categories, products, type CategoryId, type Product } from '../../data/menu'
import { formatDA, productName, productSub, useI18n } from '../../i18n'
import { audio } from '../../lib/audio'
import { openProduct } from '../../lib/ui'
import { Eyebrow } from '../Ornaments'

const norm = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i')

export function priceLine(p: Product, lang: 'ar' | 'fr' | 'tr', noPrice: string) {
  const vals = p.prices.map((x) => x.amount).filter((x): x is number => x !== null)
  if (!vals.length) return noPrice
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  return min === max ? formatDA(min, lang) : `${formatDA(min, lang)} – ${formatDA(max, lang)}`
}

export default function MenuSection() {
  const { t, lang } = useI18n()
  const [cat, setCat] = useState<CategoryId | 'all'>('kunefe')
  const [q, setQ] = useState('')

  useEffect(() => {
    const on = (e: Event) => setCat((e as CustomEvent<CategoryId>).detail)
    window.addEventListener('pasa:category', on)
    return () => window.removeEventListener('pasa:category', on)
  }, [])

  const list = useMemo(() => {
    const nq = norm(q.trim())
    return products.filter((p) => {
      if (!nq && cat !== 'all' && p.category !== cat) return false
      if (!nq) return true
      return [p.name, p.nameAr, p.nameFr].some((n) => n && norm(n).includes(nq))
    })
  }, [cat, q])

  return (
    <section id="menu" className="relative scroll-mt-16 bg-sand/60 py-24 bg-girih">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Eyebrow className="text-turquoise">{t.menu.eyebrow}</Eyebrow>
            <h2 className="mt-3 font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-none font-semibold text-cocoa">{t.menu.title}</h2>
            <p className="mt-3 text-sm text-cocoa/70">{t.menu.body}</p>
          </div>
          <label className="relative block w-full md:w-80">
            <span className="sr-only">{t.menu.search}</span>
            <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-cocoa/50" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.menu.search}
              className="w-full rounded-full bg-white py-3.5 ps-11 pe-10 text-sm shadow-sm ring-1 ring-cocoa/10 outline-none placeholder:text-cocoa/40 focus:ring-2 focus:ring-turquoise"
            />
            {q && (
              <button onClick={() => setQ('')} className="absolute end-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full hover:bg-ink/5" aria-label={t.menu.close}>
                <X className="size-4" />
              </button>
            )}
          </label>
        </div>

        <div role="tablist" aria-label={t.menu.title} className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {[{ id: 'all' as const, label: t.menu.all }, ...categories.map((c) => ({ id: c.id, label: c[lang] }))].map((c) => {
            const count = c.id === 'all' ? products.length : products.filter((p) => p.category === c.id).length
            const active = cat === c.id && !q
            return (
              <button
                key={c.id}
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setCat(c.id)
                  setQ('')
                  audio.tick()
                }}
                className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm transition-colors ${active ? 'text-cream' : 'bg-white/70 text-cocoa ring-1 ring-cocoa/10 hover:bg-white'}`}
              >
                {active && <motion.span layoutId="tab" className="absolute inset-0 -z-0 rounded-full bg-cocoa" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <span className="relative">
                  {c.label} <span className="opacity-60">{count}</span>
                </span>
              </button>
            )
          })}
        </div>

        <motion.ul layout className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <motion.li
                layout
                key={p.id}
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.45, delay: Math.min(i, 10) * 0.03, ease: [0.22, 1, 0.36, 1] }}
              >
                <button onClick={() => openProduct(p.id)} className="group flex h-full w-full flex-col overflow-hidden rounded-[1.4rem] bg-white text-start shadow-sm ring-1 ring-cocoa/5 transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-copper/15">
                  <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                    <img src={p.image} alt={productName(p, lang)} loading="lazy" className="size-full object-cover transition-transform duration-700 ease-[var(--ease-silk)] group-hover:scale-110" />
                    <div className="absolute start-3 top-3 flex gap-1.5">
                      {p.campaign && <span className="rounded-full bg-cream/90 px-2.5 py-1 text-[10px] tracking-wider text-copper uppercase backdrop-blur">Signature</span>}
                      {getLayers(p) && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-cocoa/85 px-2.5 py-1 text-[10px] tracking-wider text-cream uppercase backdrop-blur">
                          <Box className="size-3" /> 3D
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-1 items-end justify-between gap-4 p-5">
                    <div className="min-w-0">
                      <h3 className="font-display text-2xl leading-tight font-semibold text-cocoa">{productName(p, lang)}</h3>
                      {productSub(p, lang) && <p className="mt-1 line-clamp-1 text-xs text-cocoa/55">{productSub(p, lang)}</p>}
                    </div>
                    <p className="shrink-0 rounded-full bg-sand px-3 py-1.5 text-sm font-medium whitespace-nowrap text-copper">{priceLine(p, lang, t.menu.noPrice)}</p>
                  </div>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
        {!list.length && <p className="py-16 text-center text-cocoa/60">{t.menu.empty}</p>}
      </div>
    </section>
  )
}
