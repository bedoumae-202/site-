import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, ChevronsRight, Hand } from 'lucide-react'
import { useI18n } from '../../i18n'
import { audio } from '../../lib/audio'
import { LangSwitch, Logo, SoundControl } from '../Controls'
import { Pistachio, Star } from '../Ornaments'

type Stage = 'door' | 'open' | 'interior' | 'tea' | 'kunefe' | 'menu' | 'opening'
const EASE = [0.22, 1, 0.36, 1] as const
// Durations are intentionally short: the guest should reach the menu within a few seconds.
const NEXT: Partial<Record<Stage, [Stage, number]>> = {
  open: ['interior', 1300],
  interior: ['tea', 1200],
  tea: ['kunefe', 1300],
  kunefe: ['menu', 1100],
}
// Points on the table photograph (percent of the 3:2 frame)
const TEA = { x: 75.5, y: 33 }
const PLATE = { x: 47.5, y: 63.5, w: 30 }

/** A 3:2 frame that always covers the viewport, so % coordinates stay locked to the photo. */
function Cover({ children, className = '', style }: { children: React.ReactNode; className?: string; style?: React.ComponentProps<typeof motion.div>['style'] }) {
  return (
    <motion.div className={`absolute top-1/2 left-1/2 ${className}`} style={{ width: 'max(100vw, 150svh)', height: 'max(100svh, 66.667vw)', translateX: '-50%', translateY: '-50%', ...style }}>
      {children}
    </motion.div>
  )
}

export default function Intro({ onFinish }: { onFinish: (to: 'menu' | 'top') => void }) {
  const { t, lang } = useI18n()
  const [stage, setStage] = useState<Stage>('door')
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const [vw, setVw] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  useEffect(() => {
    const on = () => setVw({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  // On narrow screens pan the table so the tea glass stays in frame.
  const frameW = Math.max(vw.w, vw.h * 1.5)
  const maxPan = (frameW - vw.w) / 2
  const teaPan = Math.max(-maxPan, Math.min(maxPan, (0.5 - TEA.x / 100) * frameW))

  useEffect(() => {
    const b = import.meta.env.BASE_URL
    ;[...['door', 'interior', 'table'].map((n) => `${b}cinema/${n}.webp`), `${b}cinema/door-left.webp`, `${b}cinema/door-right.webp`, `${b}images/plate-klasik.webp`].forEach((src) => {
      const i = new Image()
      i.src = src
    })
  }, [])

  useEffect(() => {
    const n = NEXT[stage]
    if (stage === 'open') audio.door()
    if (stage === 'tea') {
      audio.pour(1)
      const id = setTimeout(() => audio.clink(), 900)
      const id2 = n && setTimeout(() => setStage(n[0]), n[1])
      return () => (clearTimeout(id), id2 && clearTimeout(id2))
    }
    if (stage === 'kunefe') setTimeout(() => audio.plate(), 650)
    if (stage === 'opening') {
      audio.paper()
      const id = setTimeout(() => onFinish('menu'), 850)
      return () => clearTimeout(id)
    }
    if (!n) return
    const id = setTimeout(() => setStage(n[0]), n[1])
    return () => clearTimeout(id)
  }, [stage, onFinish])

  const enter = useCallback(() => {
    audio.init()
    audio.startMusic()
    if (reduced) onFinish('top')
    else setStage('open')
  }, [reduced, onFinish])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFinish('menu')
      if (e.key === 'Enter' && stage === 'door') enter()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stage, enter, onFinish])

  const atTable = stage === 'tea' || stage === 'kunefe' || stage === 'menu' || stage === 'opening'
  const plateOn = stage === 'kunefe' || stage === 'menu' || stage === 'opening'
  const caption =
    stage === 'open' || stage === 'interior'
      ? { big: t.intro.welcomeTr, small: t.intro.welcome }
      : stage === 'tea'
        ? { big: t.intro.tea, small: t.intro.teaSub }
        : stage === 'kunefe'
          ? { big: t.intro.kunefe, small: t.intro.kunefeSub }
          : null

  return (
    <motion.div className="fixed inset-0 z-[60] overflow-hidden bg-ink text-ink" exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: EASE }} role="dialog" aria-label="Paşa Künefe Turc">
      {/* INTERIOR — revealed behind the doors */}
      <Cover style={{ transformOrigin: '50% 55%' }}>
        <motion.img
          src={`${import.meta.env.BASE_URL}cinema/interior.webp`}
          alt=""
          className="absolute inset-0 size-full object-cover"
          initial={{ scale: 1.12 }}
          animate={{ scale: stage === 'door' ? 1.12 : stage === 'open' ? 1.22 : 1.5, opacity: atTable ? 0 : 1 }}
          transition={{ scale: { duration: stage === 'interior' ? 1.6 : 1.4, ease: [0.45, 0, 0.2, 1] }, opacity: { duration: 0.7 } }}
          style={{ transformOrigin: '50% 60%' }}
        />
      </Cover>

      {/* TABLE — first-person seat with the real künefe served onto the copper tray */}
      <AnimatePresence>
        {atTable && (
          <motion.div key="table" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }}>
            <Cover>
              <motion.div
                className="absolute inset-0"
                initial={{ scale: 1.35, x: teaPan }}
                animate={stage === 'tea' ? { scale: 1.22, x: teaPan } : stage === 'opening' ? { scale: 1.08, x: 0 } : { scale: 1, x: 0 }}
                transition={{ duration: stage === 'tea' ? 1.3 : 1.1, ease: EASE }}
                style={{ transformOrigin: stage === 'tea' ? `${TEA.x}% ${TEA.y}%` : '50% 60%' }}
              >
                <img src={`${import.meta.env.BASE_URL}cinema/table.webp`} alt="" className="absolute inset-0 size-full object-cover" />
                {/* steam above the tea */}
                <div className="pointer-events-none absolute flex gap-[0.6%]" style={{ left: `${TEA.x - 1.2}%`, top: `${TEA.y - 15}%`, width: '3%' }} aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="block h-[9vw] max-h-24 w-[0.6vw] min-w-1.5 rounded-full bg-white/60 blur-[4px] [animation:steam_2.8s_ease-out_infinite]" style={{ animationDelay: `${i * 0.7}s` }} />
                  ))}
                </div>
                {/* the künefe plate, in tray perspective (≈2:1 foreshortening) */}
                <AnimatePresence>
                  {plateOn && (
                    <motion.div
                      key="plate"
                      className="absolute"
                      style={{ left: `${PLATE.x}%`, top: `${PLATE.y}%`, width: `${PLATE.w}%`, aspectRatio: '2 / 1', translateX: '-50%', translateY: '-50%' }}
                      initial={{ y: '-120%', scale: 1.25, opacity: 0 }}
                      animate={{ y: '0%', scale: 1, opacity: 1 }}
                      transition={{ duration: 0.75, ease: [0.2, 0.9, 0.3, 1.05] }}
                    >
                      <div className="absolute inset-[-6%_-4%_-14%] rounded-[50%] bg-black/55 blur-xl" />
                      <div className="absolute inset-0 translate-y-[6%] rounded-[50%] bg-[#6d3f1f]" />
                      <div className="absolute inset-0 rounded-[50%] bg-[radial-gradient(ellipse_at_40%_35%,#f3c08a_0%,#c88352_45%,#8a5230_100%)] shadow-[inset_0_0_0_3px_rgba(255,220,170,0.45)]" />
                      <div className="absolute inset-[7%] translate-y-[5%] rounded-[50%] bg-[#7a4316]" />
                      <img src={`${import.meta.env.BASE_URL}images/plate-klasik.webp`} alt="Klasik Künefe — Paşa Künefe Turc" className="absolute inset-[7%] size-[86%] rounded-[50%] object-fill" style={{ filter: 'saturate(1.08) contrast(1.04) brightness(0.98)' }} />
                      <div className="pointer-events-none absolute inset-[7%] rounded-[50%] bg-[radial-gradient(ellipse_at_35%_25%,rgba(255,214,150,0.45),transparent_55%),radial-gradient(ellipse_at_70%_90%,rgba(60,25,5,0.35),transparent_60%)] mix-blend-soft-light" />
                      <motion.div className="pointer-events-none absolute inset-[-20%] rounded-[50%] bg-[radial-gradient(ellipse,rgba(255,196,110,0.55),transparent_60%)] mix-blend-screen" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.35] }} transition={{ duration: 1.6, delay: 0.6 }} />
                      {Array.from({ length: 14 }).map((_, i) => (
                        <motion.span
                          key={i}
                          className="absolute"
                          style={{ left: `${18 + ((i * 37) % 64)}%`, top: `${20 + ((i * 23) % 50)}%` }}
                          initial={{ y: -160 - (i % 4) * 40, opacity: 0, rotate: 0 }}
                          animate={{ y: 0, opacity: [0, 1, 1, 0], rotate: 180 + i * 20 }}
                          transition={{ duration: 0.9, delay: 0.75 + i * 0.04, ease: 'easeIn' }}
                        >
                          <Pistachio className="w-[1.1vw] min-w-2" />
                        </motion.span>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </Cover>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(20,10,5,0.55)_100%)]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* DOORS */}
      <AnimatePresence>
        {(stage === 'door' || stage === 'open') && (
          <motion.div key="doors" className="absolute inset-0 [perspective:1600px]" exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <Cover style={{ transformStyle: 'preserve-3d' }}>
              <motion.div className="absolute inset-0 [transform-style:preserve-3d]" animate={{ scale: stage === 'open' ? 1.35 : 1 }} transition={{ duration: 1.4, ease: [0.45, 0, 0.2, 1] }}>
                <motion.img
                  src={`${import.meta.env.BASE_URL}cinema/door-left.webp`}
                  alt=""
                  className="absolute inset-y-0 left-0 h-full w-1/2 object-cover shadow-[20px_0_40px_rgba(0,0,0,0.5)]"
                  style={{ transformOrigin: '0% 50%' }}
                  animate={{ rotateY: stage === 'open' ? -105 : 0 }}
                  transition={{ duration: 1.3, ease: [0.5, 0, 0.2, 1] }}
                />
                <motion.img
                  src={`${import.meta.env.BASE_URL}cinema/door-right.webp`}
                  alt=""
                  className="absolute inset-y-0 right-0 h-full w-1/2 object-cover shadow-[-20px_0_40px_rgba(0,0,0,0.5)]"
                  style={{ transformOrigin: '100% 50%' }}
                  animate={{ rotateY: stage === 'open' ? 105 : 0 }}
                  transition={{ duration: 1.3, ease: [0.5, 0, 0.2, 1] }}
                />
                {/* warm light leaking through the seam */}
                <motion.div className="pointer-events-none absolute inset-y-0 left-1/2 w-[6%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(255,190,100,0.55),transparent_70%)] mix-blend-screen" animate={{ opacity: stage === 'door' ? [0.5, 0.9, 0.5] : 0 }} transition={{ duration: 3, repeat: Infinity }} />
              </motion.div>
            </Cover>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(20,10,5,0.6)_100%)]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP BAR */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <Logo className="size-10 sm:size-12" />
          <div className="hidden leading-tight text-cream sm:block">
            <p className="font-display text-lg font-semibold italic">Paşa Künefe Turc</p>
            <p className="text-[11px] tracking-wide text-cream/70">Özenle Hazırlandı · Zamansız Lezzetler</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LangSwitch tone="dark" />
          <SoundControl tone="dark" />
          <button onClick={() => onFinish('menu')} className="hidden items-center gap-1.5 rounded-full bg-cream/90 px-4 py-2.5 text-xs font-medium text-cocoa backdrop-blur transition hover:bg-cream sm:flex">
            {t.intro.skip}
            <ChevronsRight className="size-4 rtl:rotate-180" />
          </button>
        </div>
      </div>

      {/* WELCOME CARD */}
      <AnimatePresence>
        {stage === 'door' && (
          <motion.div key="welcome" className="absolute inset-x-0 bottom-0 z-20 flex justify-center p-4 pb-8 sm:pb-12" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ duration: 0.8, delay: 0.2, ease: EASE }}>
            <div className="w-full max-w-md rounded-[2rem] bg-cream/92 p-6 text-center shadow-2xl ring-1 ring-copper/30 backdrop-blur-md sm:p-8">
              <p className="mb-2 text-xs tracking-[0.2em] text-copper uppercase">{t.intro.eyebrow}</p>
              <h1 className="font-display text-4xl leading-none font-semibold text-cocoa italic sm:text-5xl">Paşa Künefe</h1>
              <p className="mt-1 font-display text-lg text-cherry italic">— Turc —</p>
              <button autoFocus onClick={enter} className="group mt-6 inline-flex w-full items-center justify-center gap-3 rounded-full bg-cherry px-6 py-4 text-base font-medium text-cream shadow-lg shadow-cherry/30 transition hover:bg-[#a3433d]">
                <Star className="size-4 text-saffron transition-transform duration-700 group-hover:rotate-180" />
                {t.intro.enter}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
              </button>
              <div className="mt-4 flex items-center justify-between text-xs text-cocoa/70">
                <span>{t.intro.soundHint}</span>
                <button onClick={() => onFinish('menu')} className="underline underline-offset-4 hover:text-cocoa">
                  {t.intro.skip}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CAPTIONS */}
      <AnimatePresence mode="wait">
        {caption && (
          <motion.div
            key={caption.big + lang}
            className="pointer-events-none absolute inset-x-0 top-[15%] z-10 px-6 text-center"
            initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <p className="font-display text-4xl font-semibold text-cream italic drop-shadow-[0_2px_14px_rgba(0,0,0,0.75)] sm:text-6xl">{caption.big}</p>
            <p className="mt-2 text-sm text-cream/95 drop-shadow-[0_1px_8px_rgba(0,0,0,0.85)] sm:text-base">{caption.small}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MENU ON THE TABLE + prompt to tap it */}
      <AnimatePresence>
        {(stage === 'menu' || stage === 'opening') && (
          <motion.div key="menu" className="absolute inset-0 z-20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              className="absolute inset-x-0 top-[12%] flex justify-center px-4"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: stage === 'opening' ? 0 : 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.5 }}
            >
              <div className="relative max-w-sm rounded-3xl bg-cream px-6 py-4 text-center shadow-2xl ring-1 ring-copper/30" role="status">
                <p className="font-display text-2xl font-semibold text-cocoa italic">{t.intro.seated}</p>
                <p className="mt-1 text-sm text-cocoa/80">{t.intro.tapMenu}</p>
                <span className="absolute -bottom-2 start-1/2 size-4 -translate-x-1/2 rotate-45 bg-cream rtl:translate-x-1/2" />
              </div>
            </motion.div>
            <button
              onClick={() => setStage('opening')}
              className="group absolute bottom-[7%] left-1/2 w-[min(46vw,260px)] -translate-x-1/2 [perspective:900px] focus-visible:outline-none sm:bottom-[8%] sm:left-auto sm:right-[8%] sm:translate-x-0 rtl:sm:left-[8%] rtl:sm:right-auto"
              aria-label={t.intro.openMenu}
            >
              <motion.span
                className="relative block aspect-[3/4] w-full [transform-style:preserve-3d]"
                initial={{ y: 120, rotateX: 58, rotateZ: -8, opacity: 0 }}
                animate={stage === 'opening' ? { y: -60, rotateX: 0, rotateZ: 0, scale: 1.6, opacity: 0 } : { y: 0, rotateX: 38, rotateZ: -6, opacity: 1 }}
                transition={{ duration: stage === 'opening' ? 0.85 : 0.6, ease: EASE }}
              >
                <span className="absolute inset-0 rounded-lg bg-[#13312f] shadow-[0_30px_40px_rgba(0,0,0,0.55)]" />
                <span className="absolute inset-[3%] flex flex-col items-center justify-center rounded-md border-2 border-saffron/70 bg-[linear-gradient(160deg,#1e4744,#123230)] text-cream">
                  <span className="absolute inset-[5%] rounded border border-saffron/40" />
                  <img src={`${import.meta.env.BASE_URL}images/logo.webp`} alt="" className="size-[38%] rounded-full ring-2 ring-saffron/70" />
                  <span className="mt-3 font-display text-[clamp(1rem,2.4vw,1.6rem)] font-semibold tracking-[0.25em] text-saffron">MENÜ</span>
                  <span className="mt-1 font-display text-xs text-cream/80 italic">Paşa Künefe Turc</span>
                </span>
                <span className="absolute inset-0 rounded-lg bg-gradient-to-tr from-transparent via-white/10 to-transparent" />
              </motion.span>
              {stage === 'menu' && (
                <>
                  <span className="pointer-events-none absolute inset-[-10%] animate-ping rounded-2xl ring-4 ring-saffron/60 [animation-duration:1.8s]" />
                  <span className="pointer-events-none absolute -top-12 left-1/2 flex -translate-x-1/2 animate-bounce items-center gap-1.5 rounded-full bg-saffron px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-ink shadow-lg">
                    <Hand className="size-3.5" /> {t.intro.openMenu}
                  </span>
                </>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PROGRESS */}
      {stage !== 'door' && (
        <div className="absolute inset-x-0 bottom-2 z-10 flex justify-center">
          <ol className="flex items-center gap-2" aria-label="Progress">
            {t.intro.stages.map((label, i) => {
              const step = { door: 0, open: 0, interior: 0, tea: 1, kunefe: 2, menu: 3, opening: 3 }[stage]
              return (
                <li key={label}>
                  <span className={`block h-1 rounded-full transition-all duration-500 ${i <= step ? 'w-8 bg-saffron' : 'w-3 bg-cream/50'}`} />
                  <span className="sr-only">{label}</span>
                </li>
              )
            })}
          </ol>
        </div>
      )}
    </motion.div>
  )
}
