import { motion } from 'motion/react'
import { Clock, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react'
import { branches } from '../../data/menu'
import { useI18n } from '../../i18n'
import { Eyebrow, Star } from '../Ornaments'

export default function Locations() {
  const { t, lang } = useI18n()
  return (
    <section id="locations" className="relative bg-cream py-24 bg-girih">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="text-center">
          <Eyebrow className="text-turquoise">{t.locations.eyebrow}</Eyebrow>
          <h2 className="mt-3 font-display text-[clamp(2.4rem,5vw,4rem)] leading-none font-semibold text-cocoa">{t.locations.title}</h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {branches.map((b, i) => (
            <motion.article
              key={b.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ delay: i * 0.12, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="group relative overflow-hidden rounded-[2rem] bg-white p-7 shadow-sm ring-1 ring-cocoa/10 sm:p-9"
            >
              <Star className="absolute -end-10 -top-10 size-44 text-saffron/15 transition-transform duration-[2s] group-hover:rotate-90" />
              <p className="inline-flex items-center gap-2 text-xs tracking-[0.2em] text-copper uppercase">
                <MapPin className="size-3.5" /> Paşa Künefe
              </p>
              <h3 className="mt-2 font-display text-5xl font-semibold text-cocoa">{lang === 'ar' ? b.cityAr : b.city}</h3>
              {lang === 'ar' && <p className="font-display text-lg text-cocoa/50 italic">{b.city}</p>}
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-turquoise" />
                  <div>
                    <dt className="sr-only">{t.locations.hours}</dt>
                    <dd className="text-cocoa">{b.hours.days[lang]}</dd>
                    <dd className="text-cocoa/70" dir="ltr">
                      {b.hours.open} – {b.hours.close}
                    </dd>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="size-4 shrink-0 text-turquoise" />
                  <dd className="text-cocoa" dir="ltr">
                    {b.phoneDisplay}
                  </dd>
                </div>
              </dl>
              <div className="mt-8 flex flex-wrap gap-2">
                <a href={`tel:${b.phone}`} className="inline-flex items-center gap-2 rounded-full bg-cocoa px-5 py-3 text-sm text-cream transition hover:bg-ink">
                  <Phone className="size-4" /> {t.locations.call}
                </a>
                {b.whatsapp && (
                  <a href={b.whatsapp} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25d366]/15 px-5 py-3 text-sm text-[#127a3a] transition hover:bg-[#25d366]/25">
                    <MessageCircle className="size-4" /> {t.locations.whatsapp}
                  </a>
                )}
                <a href={b.maps} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm text-cocoa ring-1 ring-cocoa/20 transition hover:ring-cocoa/50">
                  <Navigation className="size-4 text-cherry" /> {t.locations.directions}
                </a>
              </div>
            </motion.article>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-cocoa/70">{t.about.family}</p>
      </div>
    </section>
  )
}
