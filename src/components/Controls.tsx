import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { audio, type AudioState } from '../lib/audio'
import { useI18n, type Lang } from '../i18n'

export function Logo({ className = 'size-11' }: { className?: string }) {
  return <img src={`${import.meta.env.BASE_URL}images/logo.webp`} alt="Paşa Künefe Turc" width={88} height={88} className={`rounded-full bg-white object-cover ring-1 ring-black/10 ${className}`} />
}

export function useAudioState() {
  const [s, setS] = useState<AudioState>(audio.state)
  useEffect(() => audio.subscribe(setS), [])
  return s
}

const LANGS: { id: Lang; label: string }[] = [
  { id: 'ar', label: 'ع' },
  { id: 'fr', label: 'FR' },
  { id: 'tr', label: 'TR' },
]

export function LangSwitch({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { lang, setLang } = useI18n()
  return (
    <div role="radiogroup" aria-label="Language" className={`flex rounded-full p-1 text-xs font-medium ${tone === 'light' ? 'bg-ink/5 ring-1 ring-ink/10' : 'bg-white/10 ring-1 ring-white/20 text-cream'}`}>
      {LANGS.map((l) => (
        <button
          key={l.id}
          role="radio"
          aria-checked={lang === l.id}
          lang={l.id}
          onClick={() => {
            setLang(l.id)
            audio.tick()
          }}
          className={`min-w-9 rounded-full px-2.5 py-1.5 transition-colors ${lang === l.id ? (tone === 'light' ? 'bg-ink text-cream' : 'bg-cream text-ink') : 'hover:bg-black/5'}`}
        >
          {l.label}
        </button>
      ))}
    </div>
  )
}

export function SoundControl({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { t } = useI18n()
  const s = useAudioState()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [open])
  const silent = s.muted || !s.playing
  return (
    <div ref={ref} className="relative flex items-center">
      <button
        aria-label={silent ? t.sound.on : t.sound.off}
        title={t.sound.music}
        onClick={() => {
          if (!s.ready) {
            audio.init()
            audio.startMusic()
            audio.ambience(true)
          } else if (!s.playing) {
            audio.startMusic()
            if (s.muted) audio.toggleMute()
          } else audio.toggleMute()
          setOpen(true)
        }}
        className={`relative grid size-10 place-items-center rounded-full transition-colors ${tone === 'light' ? 'bg-ink/5 ring-1 ring-ink/10 hover:bg-ink/10' : 'bg-white/10 ring-1 ring-white/20 text-cream hover:bg-white/20'}`}
      >
        {silent ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        {!silent && (
          <span className="absolute -bottom-0.5 flex h-2 items-end gap-px" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="w-0.5 animate-pulse rounded bg-saffron" style={{ height: 4 + i * 2, animationDelay: `${i * 0.2}s` }} />
            ))}
          </span>
        )}
      </button>
      {open && s.ready && (
        <div className="absolute top-12 end-0 z-50 w-52 rounded-2xl bg-cream p-4 text-ink shadow-xl ring-1 ring-ink/10">
          <p className="mb-2 text-xs text-cocoa/70">{t.sound.music}</p>
          <label className="flex items-center gap-3 text-xs">
            <span className="sr-only">{t.sound.volume}</span>
            <VolumeX className="size-3.5 shrink-0" aria-hidden />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={s.muted ? 0 : s.volume}
              onChange={(e) => audio.setVolume(Number(e.target.value))}
              className="w-full accent-copper"
              aria-label={t.sound.volume}
            />
            <Volume2 className="size-3.5 shrink-0" aria-hidden />
          </label>
        </div>
      )}
    </div>
  )
}
