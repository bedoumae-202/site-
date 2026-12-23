import { ExternalLink, MessageCircle, RotateCcw } from 'lucide-react'
import { FacebookIcon, InstagramIcon, TikTokIcon } from '../BrandIcons'
import { branches, socials } from '../../data/menu'
import { useI18n } from '../../i18n'
import { replayIntro } from '../../lib/ui'
import { Logo } from '../Controls'
import { Divider } from '../Ornaments'

export default function Footer() {
  const { t, lang } = useI18n()
  const links = [
    { href: socials.instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: socials.facebook, label: 'Facebook', Icon: FacebookIcon },
    { href: socials.tiktok, label: 'TikTok', Icon: TikTokIcon },
    { href: socials.whatsapp, label: 'WhatsApp', Icon: MessageCircle },
  ]
  return (
    <footer className="relative bg-ink pt-20 pb-10 text-cream/80">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col items-center text-center">
          <Logo className="size-20" />
          <p className="mt-4 font-display text-4xl font-semibold text-cream italic">Paşa Künefe Turc</p>
          <p className="mt-1 text-sm">Özenle Hazırlandı · Zamansız Lezzetler</p>
          <Divider className="my-10 w-full max-w-md text-saffron" />
        </div>
        <div className="grid gap-10 text-sm sm:grid-cols-3">
          {branches.map((b) => (
            <div key={b.id}>
              <p className="font-display text-xl text-cream">{lang === 'ar' ? b.cityAr : b.city}</p>
              <p className="mt-2">{b.hours.days[lang]}</p>
              <p dir="ltr" className="text-start rtl:text-end">{b.hours.open} – {b.hours.close}</p>
              <a href={`tel:${b.phone}`} dir="ltr" className="mt-1 block text-saffron hover:underline rtl:text-end">
                {b.phoneDisplay}
              </a>
            </div>
          ))}
          <div className="space-y-3">
            <div className="flex gap-2">
              {links.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-saffron hover:text-ink">
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
            <a href={socials.digitalMenu} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-cream">
              <ExternalLink className="size-4" /> {t.footer.digital}
            </a>
            <button onClick={replayIntro} className="flex items-center gap-2 hover:text-cream">
              <RotateCcw className="size-4" /> {t.footer.replay}
            </button>
          </div>
        </div>
        <p className="mt-16 border-t border-white/10 pt-6 text-center text-xs text-cream/50">
          © {new Date().getFullYear()} Paşa Künefe Turc · {t.footer.rights}
        </p>
      </div>
    </footer>
  )
}
