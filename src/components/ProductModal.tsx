import { AnimatePresence, motion } from 'motion/react'
import { Box, Image as ImageIcon, Phone, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { branches, categories, productById, type Product } from '../data/menu'
import { getLayers, layerNames } from '../data/layers'
import { formatDA, productName, productSub, useI18n } from '../i18n'
import { audio } from '../lib/audio'
import DepthPhoto from './viewer/DepthPhoto'

const ProductViewer3D = lazy(() => import('./viewer/ProductViewer3D'))

export default function ProductModal() {
  const { t, lang } = useI18n()
  const [p, setP] = useState<Product | null>(null)
  const [view, setView] = useState<'3d' | 'photo'>('3d')
  const closeRef = useRef<HTMLButtonElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const on = (e: Event) => {
      lastFocus.current = document.activeElement as HTMLElement
      setP(productById((e as CustomEvent<string>).detail))
      setView('3d')
      audio.tick()
    }
    window.addEventListener('pasa:product', on)
    return () => window.removeEventListener('pasa:product', on)
  }, [])
  useEffect(() => {
    if (!p) return
    closeRef.current?.focus()
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setP(null)
    window.addEventListener('keydown', key)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', key)
      document.body.style.overflow = ''
      lastFocus.current?.focus?.()
    }
  }, [p])

  const cat = p && categories.find((c) => c.id === p.category)
  const layers = p ? getLayers(p) : undefined
  const show3d = !!layers && view === '3d'

  return (
    <AnimatePresence>
      {p && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/65 backdrop-blur-sm" onClick={() => setP(null)} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pm-title"
            className="relative grid max-h-[94svh] w-full max-w-6xl overflow-hidden rounded-t-[2rem] bg-cream shadow-2xl sm:rounded-[2rem] lg:grid-cols-[1.35fr_1fr]"
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          >
            <div className="relative h-[48svh] lg:h-auto lg:min-h-[620px]">
              {show3d ? (
                <Suspense fallback={<div className="size-full animate-pulse bg-sand" />}>
                  <ProductViewer3D product={p} layers={layers!} />
                </Suspense>
              ) : (
                <DepthPhoto product={p} alt={productName(p, lang)} steam={p.category === 'hot'} />
              )}
              {layers && (
                <div role="tablist" className="absolute end-4 top-4 flex rounded-full bg-cream/90 p-1 text-xs shadow ring-1 ring-copper/20 backdrop-blur">
                  {(['3d', 'photo'] as const).map((v) => (
                    <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 ${view === v ? 'bg-cocoa text-cream' : 'text-cocoa'}`}>
                      {v === '3d' ? <Box className="size-3.5" /> : <ImageIcon className="size-3.5" />}
                      {v === '3d' ? t.viewer.view3d : t.viewer.photo}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="overflow-y-auto p-6 sm:p-8">
              <button ref={closeRef} onClick={() => setP(null)} className="absolute end-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-cream text-cocoa shadow ring-1 ring-cocoa/10 hover:bg-white lg:end-5 lg:top-5" aria-label={t.menu.close}>
                <X className="size-5" />
              </button>
              {cat && <p className="text-xs tracking-[0.2em] text-turquoise uppercase">{cat[lang]}</p>}
              <h3 id="pm-title" className="mt-2 pe-10 font-display text-4xl leading-none font-semibold text-cocoa">{productName(p, lang)}</h3>
              {productSub(p, lang) && <p className="mt-2 font-display text-lg text-copper italic">{productSub(p, lang)}</p>}
              {p.description && (
                <div className="mt-5">
                  {p.category === 'individual' && <p className="text-xs font-medium text-cocoa/60">{t.menu.ingredients}</p>}
                  <p className="mt-1 text-sm leading-relaxed text-cocoa/80">{p.description[lang]}</p>
                </div>
              )}
              {layers && (
                <div className="mt-6">
                  <h4 className="mb-2 text-xs font-medium text-cocoa/60">{t.viewer.layers}</h4>
                  <ol className="flex flex-wrap gap-1.5">
                    {layers.map((l, i) => (
                      <li key={i} className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs text-cocoa ring-1 ring-cocoa/10">
                        <span className="grid size-4 place-items-center rounded-full bg-copper text-[9px] text-cream">{i + 1}</span>
                        {l.kind === 'split' && l.split ? `${layerNames[l.split[0]][lang]} / ${layerNames[l.split[1]][lang]}` : layerNames[l.kind][lang]}
                      </li>
                    ))}
                  </ol>
                  {!p.description && <p className="mt-2 text-[11px] text-cocoa/50">{t.viewer.note}</p>}
                </div>
              )}
              <h4 className="mt-6 mb-2 text-xs font-medium text-cocoa/60">{t.menu.prices}</h4>
              <ul className="divide-y divide-cocoa/10 rounded-2xl bg-white ring-1 ring-cocoa/10">
                {p.prices.map((x, i) => (
                  <li key={i} className="flex items-center justify-between px-4 py-3 text-sm">
                    <span className="text-cocoa/75">{x.size ? t.sizes[x.size] : productName(p, lang)}</span>
                    <span className={x.amount === null ? 'text-xs text-cocoa/50' : 'font-semibold text-cocoa'}>{x.amount === null ? t.menu.noPrice : formatDA(x.amount, lang)}</span>
                  </li>
                ))}
              </ul>
              <h4 className="mt-6 mb-2 text-xs font-medium text-cocoa/60">{t.menu.call}</h4>
              <div className="grid grid-cols-2 gap-2">
                {branches.map((b) => (
                  <a key={b.id} href={`tel:${b.phone}`} className="flex items-center justify-center gap-2 rounded-full bg-cocoa px-4 py-3 text-sm text-cream transition hover:bg-ink">
                    <Phone className="size-4" />
                    {lang === 'ar' ? b.cityAr : b.city}
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
