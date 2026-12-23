import type { CSSProperties } from 'react'

/** Shared SVG defs: Ottoman pointed-arch clip path used by `.clip-arch`. */
export function SvgDefs() {
  return (
    <svg width="0" height="0" aria-hidden className="absolute">
      <defs>
        <clipPath id="arch" clipPathUnits="objectBoundingBox">
          <path d="M0,1 L0,0.36 C0,0.19 0.31,0.07 0.5,0 C0.69,0.07 1,0.19 1,0.36 L1,1 Z" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function Star({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" className={className} style={style} aria-hidden>
      <path d="M20 1l5 9.5L35.5 6 31 16l8 4-8 4 4.5 10L25 29.5 20 39l-5-9.5L4.5 34 9 24l-8-4 8-4L4.5 6 15 10.5z" fill="currentColor" />
    </svg>
  )
}

export function Divider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden>
      <span className="h-px flex-1 bg-current opacity-30" />
      <Star className="size-3" />
      <span className="h-px w-6 bg-current opacity-30" />
      <Star className="size-4" />
      <span className="h-px w-6 bg-current opacity-30" />
      <Star className="size-3" />
      <span className="h-px flex-1 bg-current opacity-30" />
    </div>
  )
}

/** Stylised pistachio kernel used as a floating 2.5D accent. */
export function Pistachio({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 28" className={className} style={style} aria-hidden>
      <ellipse cx="20" cy="14" rx="18" ry="12" fill="#c9b27a" />
      <ellipse cx="21" cy="13" rx="13" ry="8.5" fill="#8fae4f" />
      <path d="M12 10c5-4 13-4 18 1" stroke="#c7d98c" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="25" cy="15" rx="5" ry="3" fill="#6f8f3a" opacity=".6" />
    </svg>
  )
}

export function Eyebrow({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2 font-display text-sm tracking-[0.25em] uppercase italic ${className}`}>
      <Star className="size-3" />
      {children}
    </p>
  )
}
