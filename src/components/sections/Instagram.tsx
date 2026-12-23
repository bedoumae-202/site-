import { InstagramIcon as IgIcon } from '../BrandIcons'
import { productById, socials } from '../../data/menu'
import { productName, useI18n } from '../../i18n'
import { Logo } from '../Controls'
import { Eyebrow } from '../Ornaments'

const PICKS = ['pasa', 'fistikzade', 'besli', 'bulbul', 's-kuruyemis', 'katmar-special']

export default function Instagram() {
  const { t, lang } = useI18n()
  return (
    <section className="bg-cocoa py-24 text-cream">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <Eyebrow className="text-saffron">{t.insta.eyebrow}</Eyebrow>
          <h2 className="mt-4 font-display text-[clamp(2.4rem,5vw,4rem)] leading-none font-semibold">{t.insta.title}</h2>
          <p className="mt-4 text-sm text-cream/75">{t.insta.body}</p>
          <a href={socials.instagram} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-3 rounded-full bg-[linear-gradient(90deg,#f9ce34,#ee2a7b,#6228d7)] p-[2px]">
            <span className="flex items-center gap-3 rounded-full bg-cocoa px-5 py-3 text-sm">
              <Logo className="size-7" />
              {t.insta.cta}
              <IgIcon className="size-4" />
            </span>
          </a>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {PICKS.map((id, i) => {
            const p = productById(id)
            return (
              <a key={id} href={socials.instagram} target="_blank" rel="noreferrer" className={`group relative aspect-square overflow-hidden rounded-2xl ${i === 0 ? 'col-span-2 row-span-2' : ''}`}>
                <img src={p.image} alt={productName(p, lang)} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <span className="absolute inset-0 grid place-items-center bg-ink/0 opacity-0 transition group-hover:bg-ink/40 group-hover:opacity-100">
                  <IgIcon className="size-7" />
                </span>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
