import type { CharacterId } from '../types'

interface HeroAvatarProps {
  characterId: CharacterId
  size?: number
  className?: string
}

/**
 * Custom stylized emblem/bust avatars for the 5 approved heroes.
 * Purely visual — zero gameplay difference.
 */
export default function HeroAvatar({ characterId, size = 40, className = '' }: HeroAvatarProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 overflow-hidden rounded-full shadow-md ${className}`}
      aria-label={characterId}
    >
      {characterId === 'spider-man' && (
        <>
          <rect width="64" height="64" fill="#173D73" />
          <circle cx="32" cy="36" r="24" fill="#C62839" />
          {/* Subtle web lines */}
          <path d="M32 10V60M10 34H54M15 19L49 49M49 19L15 49" stroke="#5A0F18" strokeWidth="1.2" opacity="0.55" />
          <path d="M18 28Q32 22 46 28M16 40Q32 34 48 40" stroke="#5A0F18" strokeWidth="1.1" opacity="0.5" fill="none" />
          {/* Iconic expressive white lenses */}
          <path d="M15 30C18 24 26 26 29 33C25 36 18 35 15 30Z" fill="#F5EFE2" stroke="#0B1220" strokeWidth="2.4" />
          <path d="M49 30C46 24 38 26 35 33C39 36 46 35 49 30Z" fill="#F5EFE2" stroke="#0B1220" strokeWidth="2.4" />
        </>
      )}

      {characterId === 'iron-man' && (
        <>
          <rect width="64" height="64" fill="#7D141D" />
          <path d="M14 16C14 8 50 8 50 16V44C50 52 41 58 32 58C23 58 14 52 14 44V16Z" fill="#A61C28" />
          {/* Gold faceplate */}
          <path d="M20 18H44V34L40 46H35L32 42L29 46H24L20 34V18Z" fill="#D4AF63" stroke="#5D1017" strokeWidth="1.6" />
          <path d="M25 14H39V20H25V14Z" fill="#E8C984" />
          {/* Glowing cyan eyes */}
          <rect x="22" y="29" width="8" height="3.2" rx="1.4" fill="#A8ECFF" />
          <rect x="34" y="29" width="8" height="3.2" rx="1.4" fill="#A8ECFF" />
          {/* Chin plate */}
          <rect x="26" y="48" width="12" height="4" rx="1.5" fill="#E8C984" />
          {/* Mini arc reactor glow at bottom */}
          <circle cx="32" cy="59" r="3" fill="#58C4FF" />
        </>
      )}

      {characterId === 'wonder-woman' && (
        <>
          <rect width="64" height="64" fill="#183A63" />
          {/* Flowing dark hair */}
          <path d="M12 34C12 14 20 8 32 8C44 8 52 14 52 34V58H12V34Z" fill="#141318" />
          {/* Face */}
          <ellipse cx="32" cy="34" rx="13" ry="15" fill="#EBC5A2" />
          {/* Golden tiara with crimson star */}
          <path d="M16 24L26 21L32 16L38 21L48 24L45 29L32 25L19 29L16 24Z" fill="#EBD295" stroke="#9B7A31" strokeWidth="1.2" />
          <polygon points="32,19 33.4,22.2 36.8,22.4 34,24.4 34.8,27.5 32,25.7 29.2,27.5 30,24.4 27.2,22.4 30.6,22.2" fill="#B8333D" />
          {/* Eyes & brows */}
          <circle cx="27" cy="34" r="1.8" fill="#182230" />
          <circle cx="37" cy="34" r="1.8" fill="#182230" />
          <path d="M27 42Q32 45 37 42" stroke="#A6343A" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          {/* Golden armor collar */}
          <path d="M16 54L32 48L48 54V64H16V54Z" fill="#D4AF63" />
        </>
      )}

      {characterId === 'batwoman' && (
        <>
          <rect width="64" height="64" fill="#0D1119" />
          {/* Flowing crimson hair */}
          <path d="M10 38C10 20 20 12 32 12C44 12 54 20 54 38V60H10V38Z" fill="#A81F2D" />
          {/* Cowl ears & mask */}
          <path d="M18 10L24 22H40L46 10L48 34C48 44 41 51 32 51C23 51 16 44 16 34L18 10Z" fill="#171C27" stroke="#2D3547" strokeWidth="1.2" />
          {/* Pale chin / mouth cutout */}
          <path d="M23 39H41L38 49H26L23 39Z" fill="#F0DFD3" />
          {/* Sharp white cowl eyes */}
          <polygon points="21,31 29,34 22,35" fill="#F5EFE2" />
          <polygon points="43,31 35,34 42,35" fill="#F5EFE2" />
          {/* Crimson lips */}
          <path d="M28 44Q32 46 36 44" stroke="#B82132" strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Subtle red collar emblem */}
          <path d="M18 56L32 52L46 56V64H18V56Z" fill="#B82132" />
        </>
      )}

      {characterId === 'miles-morales' && (
        <>
          <rect width="64" height="64" fill="#0A101B" />
          <circle cx="32" cy="36" r="24" fill="#141923" stroke="#2D8EFF" strokeWidth="1.5" strokeOpacity="0.65" />
          {/* Crimson web accent lines */}
          <path d="M32 12V60M10 35H54M15 20L49 49M49 20L15 49" stroke="#C62839" strokeWidth="1.2" opacity="0.7" />
          <path d="M18 28Q32 23 46 28M16 41Q32 36 48 41" stroke="#C62839" strokeWidth="1.1" opacity="0.65" fill="none" />
          {/* Sharp expressive white lenses with red trim */}
          <path d="M15 30C18 23 26 26 29 33C25 36 18 35 15 30Z" fill="#F5EFE2" stroke="#C62839" strokeWidth="2" />
          <path d="M49 30C46 23 38 26 35 33C39 36 46 35 49 30Z" fill="#F5EFE2" stroke="#C62839" strokeWidth="2" />
          {/* Electric blue corner sparks */}
          <path d="M8 14L14 18L10 22" stroke="#2D8EFF" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M56 14L50 18L54 22" stroke="#2D8EFF" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </>
      )}
    </svg>
  )
}
