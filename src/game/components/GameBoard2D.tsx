import { Crown, Flag, HelpCircle, Landmark, Lock, Shield, Sparkles, Train, Zap, Building2 } from 'lucide-react'
import { BOARD_SPACES } from '../boardData'
import { CHARACTER_MAP } from '../characters'
import { formatDA, TRANSLATIONS } from '../i18n'
import CityCenter3D from '../scene3d/CityCenter3D'
import type { BoardSpace, GameState, Lang } from '../types'
import HeroAvatar from './HeroAvatar'

interface GameBoard2DProps {
  state: GameState
  lang: Lang
  selectedSpaceId: number | null
  onSelectSpace: (spaceId: number) => void
  onRollDice: () => void
  onEndTurn: () => void
  isHumanTurn: boolean
}

function getGridPlacement(id: number): { gridRow: number; gridColumn: number; side: 'corner' | 'bottom' | 'left' | 'top' | 'right' } {
  if (id === 0) return { gridRow: 11, gridColumn: 11, side: 'corner' }
  if (id >= 1 && id <= 9) return { gridRow: 11, gridColumn: 11 - id, side: 'bottom' }
  if (id === 10) return { gridRow: 11, gridColumn: 1, side: 'corner' }
  if (id >= 11 && id <= 19) return { gridRow: 11 - (id - 10), gridColumn: 1, side: 'left' }
  if (id === 20) return { gridRow: 1, gridColumn: 1, side: 'corner' }
  if (id >= 21 && id <= 29) return { gridRow: 1, gridColumn: 1 + (id - 20), side: 'top' }
  if (id === 30) return { gridRow: 1, gridColumn: 11, side: 'corner' }
  return { gridRow: 1 + (id - 30), gridColumn: 11, side: 'right' }
}

function spaceIcon(space: BoardSpace) {
  switch (space.category) {
    case 'start':
      return <Flag className="h-5 w-5 text-gold" />
    case 'detention':
      return <Lock className="h-5 w-5 text-spidey" />
    case 'free-rest':
      return <Sparkles className="h-5 w-5 text-emerald-300" />
    case 'go-to-detention':
      return <Shield className="h-5 w-5 text-spidey" />
    case 'station':
      return <Train className="h-4 w-4 text-silver" />
    case 'utility':
      return <Zap className="h-4 w-4 text-electric" />
    case 'tax':
      return <Landmark className="h-4 w-4 text-gold-light" />
    case 'chance':
      return <HelpCircle className="h-4 w-4 text-electric" />
    case 'community':
      return <Building2 className="h-4 w-4 text-emerald-300" />
    default:
      return null
  }
}

export default function GameBoard2D({
  state,
  lang,
  selectedSpaceId,
  onSelectSpace,
  onRollDice,
  onEndTurn,
  isHumanTurn,
}: GameBoard2DProps) {
  const t = TRANSLATIONS[lang]
  const activePlayer = state.players[state.currentPlayerIndex]

  return (
    <div className="luxury-card relative mx-auto aspect-square w-full max-w-[940px] rounded-2xl p-2 sm:p-3">
      {/* Keep 11x11 square board geometrically LTR so clockwise space order stays exact */}
      <div
        dir="ltr"
        className="grid h-full w-full gap-[3px] rounded-xl bg-[#070B13] p-[3px]"
        style={{
          gridTemplateColumns: '1.6fr repeat(9, 1fr) 1.6fr',
          gridTemplateRows: '1.6fr repeat(9, 1fr) 1.6fr',
        }}
      >
        {BOARD_SPACES.map((space) => {
          const { gridRow, gridColumn, side } = getGridPlacement(space.id)
          const prop = state.properties[space.id]
          const owner = prop?.ownerId ? state.players.find((p) => p.id === prop.ownerId) : null
          const ownerChar = owner ? CHARACTER_MAP[owner.characterId] : null
          const playersHere = state.players.filter((p) => !p.bankrupt && p.position === space.id)
          const isSelected = selectedSpaceId === space.id
          const isCorner = side === 'corner'

          const bandStyle =
            side === 'bottom'
              ? 'top-0 left-0 right-0 h-[18%]'
              : side === 'top'
                ? 'bottom-0 left-0 right-0 h-[18%]'
                : side === 'left'
                  ? 'top-0 bottom-0 right-0 w-[18%]'
                  : 'top-0 bottom-0 left-0 w-[18%]'

          return (
            <button
              key={space.id}
              type="button"
              onClick={() => onSelectSpace(space.id)}
              style={{ gridRow, gridColumn }}
              className={[
                'group relative flex flex-col items-center justify-center overflow-hidden rounded-[6px] border text-center transition-all',
                isCorner
                  ? 'border-gold/50 bg-[#142038]'
                  : 'border-white/15 bg-[#101B2E] hover:border-gold/70 hover:bg-[#192842]',
                isSelected ? 'z-20 ring-2 ring-gold' : '',
                prop?.mortgaged ? 'opacity-50' : '',
              ].join(' ')}
            >
              {/* Clean Solid District Band */}
              {space.districtColor && !isCorner && (
                <span
                  className={`pointer-events-none absolute ${bandStyle}`}
                  style={{ backgroundColor: space.districtColor }}
                />
              )}

              {/* Ownership Indicator Dot */}
              {ownerChar && (
                <span
                  className="pointer-events-none absolute top-1 right-1 z-10 h-3 w-3 rounded-full border-2 border-white shadow"
                  style={{ backgroundColor: ownerChar.primaryColor }}
                  title={owner?.name}
                />
              )}

              {/* Compact Houses / Hotel */}
              {prop && prop.houses > 0 && (
                <div className="pointer-events-none absolute bottom-1 left-1 z-10 flex items-center gap-[2px]">
                  {prop.houses === 5 ? (
                    <span className="flex h-3.5 items-center rounded bg-gold px-1 text-charcoal">
                      <Crown className="h-2.5 w-2.5" />
                    </span>
                  ) : (
                    Array.from({ length: prop.houses }).map((_, idx) => (
                      <span key={idx} className="h-2 w-2 rounded-[2px] bg-emerald-400" />
                    ))
                  )}
                </div>
              )}

              {/* Simple, High-Contrast Tile Text */}
              <div
                className={[
                  'relative z-10 flex flex-col items-center justify-center px-1 leading-tight',
                  side === 'bottom' ? 'pt-2.5' : side === 'top' ? 'pb-2.5' : '',
                ].join(' ')}
              >
                {spaceIcon(space)}
                <span
                  className={[
                    'line-clamp-2 font-bold text-ivory',
                    isCorner ? 'mt-1 text-[9px] sm:text-[11px]' : 'text-[7.5px] sm:text-[9px]',
                  ].join(' ')}
                >
                  {lang === 'ar' ? space.nameAr : space.nameEn}
                </span>
                {space.price && (
                  <span className="mt-0.5 text-[7px] font-bold text-gold-light sm:text-[8.5px]">
                    {(space.price / 1000).toFixed(0)}k
                  </span>
                )}
                {space.taxAmount && (
                  <span className="mt-0.5 text-[7px] font-bold text-spidey sm:text-[8.5px]">
                    -{(space.taxAmount / 1000).toFixed(0)}k
                  </span>
                )}
              </div>

              {/* Authentic Character Avatars on Tile */}
              {playersHere.length > 0 && (
                <div className="pointer-events-none absolute inset-0 z-20 flex flex-wrap items-center justify-center gap-0.5 bg-charcoal/30 p-0.5">
                  {playersHere.map((p) => {
                    const isActive = p.id === activePlayer.id
                    return (
                      <HeroAvatar
                        key={p.id}
                        characterId={p.characterId}
                        size={isActive ? 26 : 22}
                        className={isActive ? 'ring-2 ring-gold scale-110' : 'ring-1 ring-white/80'}
                      />
                    )
                  })}
                </div>
              )}
            </button>
          )
        })}

        {/* CENTER 9x9 HYBRID 3D METROPOLIS & DICE */}
        <div
          className="relative overflow-hidden rounded-xl border border-gold/30 bg-[#09111E]"
          style={{ gridRow: '2 / 11', gridColumn: '2 / 11' }}
        >
          <CityCenter3D state={state} />

          {/* Clean Floating Header */}
          <div
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2"
          >
            <div className="rounded-lg border border-gold/25 bg-charcoal/75 px-3 py-1.5 backdrop-blur-md">
              <div className="font-display text-xs font-bold tracking-[0.16em] gold-text sm:text-sm">
                {t.brand}
              </div>
              <div className="text-[10px] text-ivory-muted">
                {t.turnOf}: <span className="font-bold text-ivory">{activePlayer.name}</span>
              </div>
            </div>

            {state.config.freeRestPot && state.freeRestPool > 0 && (
              <div className="rounded-lg border border-emerald-400/30 bg-emerald-deep/85 px-3 py-1.5 text-end backdrop-blur-md">
                <div className="text-[9px] text-emerald-200">{t.freeRestPot}</div>
                <div className="text-xs font-bold text-gold-light">{formatDA(state.freeRestPool, lang)}</div>
              </div>
            )}
          </div>

          {/* Simple Primary Action Bar */}
          <div
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="rounded-lg border border-white/10 bg-charcoal/80 px-3 py-1.5 text-xs backdrop-blur-md">
              <span className="text-ivory-muted">{lang === 'ar' ? 'النرد:' : 'Dice:'} </span>
              <span className="font-bold text-gold-light">
                {state.dice[0]} + {state.dice[1]} = {state.dice[0] + state.dice[1]}
              </span>
            </div>

            {isHumanTurn && (
              <div className="flex items-center gap-2">
                {state.phase === 'pre-roll' && (
                  <button
                    type="button"
                    onClick={onRollDice}
                    className="btn-gold rounded-xl px-5 py-2.5 text-xs uppercase tracking-wider sm:text-sm"
                  >
                    {t.rollDice}
                  </button>
                )}
                {state.phase === 'post-roll' && !state.activeEventCard && (
                  <button
                    type="button"
                    onClick={onEndTurn}
                    className="btn-emerald rounded-xl px-5 py-2.5 text-xs uppercase tracking-wider sm:text-sm"
                  >
                    {state.canRollAgain ? t.rollDice : t.endTurn}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
