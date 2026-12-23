import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Menu as MenuIcon, RotateCcw, X } from 'lucide-react'
import { useI18n } from '../i18n'
import { replayIntro } from '../lib/ui'
import { LangSwitch, Logo, SoundControl } from './Controls'

export default function Nav() {
  const { t } = useI18n()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const links = [
    ['#art', t.nav.art],
    ['#signature', t.nav.signature],
    ['#menu', t.nav.menu],
    ['#drinks', t.nav.drinks],
    ['#about', t.nav.about],
    ['#locations', t.nav.locations],
  ] as const
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${scrolled ? 'bg-cream/85 shadow-[0_1px_0_rgba(74,48,40,0.08)] backdrop-blur-xl' : ''}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a href="#top" className="flex items-center gap-2.5">
          <Logo className="size-10" />
          <span className="font-display text-xl font-semibold text-cocoa italic">Paşa Künefe</span>
        </a>
        <ul className="hidden items-center gap-1 lg:flex">
          {links.map(([href, label]) => (
            <li key={href}>
              <a href={href} className="rounded-full px-3 py-2 text-sm text-cocoa/80 transition hover:bg-ink/5 hover:text-cocoa">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <LangSwitch />
          </div>
          <SoundControl />
          <button onClick={replayIntro} className="hidden size-10 place-items-center rounded-full bg-ink/5 ring-1 ring-ink/10 transition hover:bg-ink/10 md:grid" aria-label={t.footer.replay} title={t.footer.replay}>
            <RotateCcw className="size-4" />
          </button>
          <button onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-full bg-ink text-cream lg:hidden" aria-label="Menu" aria-expanded={open}>
            <MenuIcon className="size-4" />
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 flex flex-col bg-cocoa text-cream bg-girih-light" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex items-center justify-between p-4">
              <LangSwitch tone="dark" />
              <button onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full bg-white/10" aria-label={t.menu.close}>
                <X className="size-5" />
              </button>
            </div>
            <ul className="flex flex-1 flex-col justify-center gap-2 px-8">
              {links.map(([href, label], i) => (
                <motion.li key={href} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
                  <a href={href} onClick={() => setOpen(false)} className="block py-2 font-display text-4xl italic">
                    {label}
                  </a>
                </motion.li>
              ))}
              <li>
                <button
                  onClick={() => {
                    setOpen(false)
                    replayIntro()
                  }}
                  className="mt-6 inline-flex items-center gap-2 text-sm text-saffron"
                >
                  <RotateCcw className="size-4" /> {t.footer.replay}
                </button>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
