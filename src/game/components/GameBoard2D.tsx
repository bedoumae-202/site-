import { Building2, Crown, Flag, HelpCircle, Landmark, Lock, Shield, Sparkles, Train, Zap } from 'lucide-react'
import { BOARD_SPACES } from '../boardData'
import { CHARACTER_MAP } from '../characters'
import { formatDA, TRANSLATIONS } from '../i18n'
import CityCenter3D from '../scene3d/CityCenter3D'
import type { BoardSpace, GameState, Lang } from '../types'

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
      return <Flag className="h-4 w-4 text-gold" />
    case 'detention':
      return <Lock className="h-4 w-4 text-spidey" />
    case 'free-rest':
      return <Sparkles className="h-4 w-4 text-emerald-300" />
    case 'go-to-detention':
      return <Shield className="h-4 w-4 text-spidey" />
    case 'station':
      return <Train className="h-3.5 w-3.5 text-silver" />
    case 'utility':
      return <Zap className="h-3.5 w-3.5 text-electric" />
    case 'tax':
      return <Landmark className="h-3.5 w-3.5 text-gold-light" />
    case 'chance':
      return <HelpCircle className="h-3.5 w-3.5 text-electric" />
    case 'community':
      return <Building2 className="h-3.5 w-3.5 text-emerald-300" />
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
    <div className="luxury-card relative mx-auto aspect-square w-full max-w-[820px] rounded-2xl p-2 sm:p-3">
      {/* Always keep 11x11 board LTR geometrically so space indices align consistently */}
      <div
        dir="ltr"
        className="grid h-full w-full gap-[2px] rounded-xl bg-[#070B13] p-[2px]"
        style={{
          gridTemplateColumns: '1.55fr repeat(9, 1fr) 1.55fr',
          gridTemplateRows: '1.55fr repeat(9, 1fr) 1.55fr',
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
              ? 'top-0 left-0 right-0 h-[20%]'
              : side === 'top'
                ? 'bottom-0 left-0 right-0 h-[20%]'
                : side === 'left'
                  ? 'top-0 bottom-0 right-0 w-[20%]'
                  : 'top-0 bottom-0 left-0 w-[20%]'

          return (
            <button
              key={space.id}
              type="button"
              onClick={() => onSelectSpace(space.id)}
              style={{ gridRow, gridColumn }}
              className={[
                'group relative flex flex-col items-center justify-center overflow-hidden rounded-[4px] border text-center transition-all',
                isCorner
                  ? 'border-gold/45 bg-gradient-to-br from-[#142037] to-[#0B1220]'
                  : 'border-white/10 bg-[#10192A] hover:border-gold/60 hover:bg-[#16233A]',
                isSelected ? 'z-20 ring-2 ring-gold' : '',
                prop?.mortgaged ? 'opacity-55' : '',
              ].join(' ')}
            >
              {/* District Color Strip */}
              {space.districtColor && !isCorner && (
                <span
                  className={`pointer-events-none absolute ${bandStyle}`}
                  style={{ backgroundColor: space.districtColor }}
                />
              )}

              {/* Ownership Corner Dot */}
              {ownerChar && (
                <span
                  className="pointer-events-none absolute top-0.5 right-0.5 z-10 h-2.5 w-2.5 rounded-full border border-white/80 shadow"
                  style={{ backgroundColor: ownerChar.primaryColor }}
                  title={owner?.name}
                />
              )}

              {/* Houses / Hotel Indicator */}
              {prop && prop.houses > 0 && (
                <div className="pointer-events-none absolute bottom-0.5 left-0.5 z-10 flex items-center gap-[1px]">
                  {prop.houses === 5 ? (
                    <span className="flex h-3 items-center rounded bg-gold px-1 text-[7px] font-bold text-charcoal">
                      <Crown className="h-2.5 w-2.5" />
                    </span>
                  ) : (
                    Array.from({ length: prop.houses }).map((_, idx) => (
                      <span
                        key={idx}
                        className="h-2 w-2 rounded-[2px] border border-charcoal/40 bg-emerald-400"
                      />
                    ))
                  )}
                </div>
              )}

              {/* Tile Label */}
              <div
                className={[
                  'relative z-10 flex flex-col items-center justify-center px-0.5 leading-tight',
                  side === 'bottom' ? 'pt-2' : side === 'top' ? 'pb-2' : '',
                ].join(' ')}
              >
                {spaceIcon(space)}
                <span
                  className={[
                    'line-clamp-2 font-semibold text-ivory/95',
                    isCorner ? 'mt-0.5 text-[8px] sm:text-[9px]' : 'text-[6.5px] sm:text-[7.5px]',
                  ].join(' ')}
                >
                  {lang === 'ar' ? space.nameAr : space.nameEn}
                </span>
                {space.price && (
                  <span className="mt-[1px] text-[6px] font-medium text-gold-light sm:text-[7px]">
                    {(space.price / 1000).toFixed(0)}k
                  </span>
                )}
                {space.taxAmount && (
                  <span className="mt-[1px] text-[6px] font-medium text-spidey sm:text-[7px]">
                    -{(space.taxAmount / 1000).toFixed(0)}k
                  </span>
                )}
              </div>

              {/* Player Position Badges */}
              {playersHere.length > 0 && (
                <div className="pointer-events-none absolute inset-0 z-20 flex flex-wrap items-center justify-center gap-0.5 bg-charcoal/25 p-0.5">
                  {playersHere.map((p) => {
                    const ch = CHARACTER_MAP[p.characterId]
                    const isActive = p.id === activePlayer.id
                    return (
                      <span
                        key={p.id}
                        className={[
                          'flex h-4 w-4 items-center justify-center rounded-full border text-[7px] font-bold text-white shadow-lg sm:h-5 sm:w-5 sm:text-[8px]',
                          isActive ? 'scale-110 ring-2 ring-gold' : 'border-white/80',
                        ].join(' ')}
                        style={{ backgroundColor: ch.primaryColor }}
                        title={`${p.name} — ${ch.name}`}
                      >
                        {ch.name.charAt(0)}
                      </span>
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

          {/* Floating Brand Header inside Center */}
          <div
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2"
          >
            <div className="rounded-lg border border-gold/25 bg-charcoal/70 px-3 py-1.5 backdrop-blur-md">
              <div className="font-display text-xs font-bold tracking-[0.18em] gold-text sm:text-sm">
                {t.brand}
              </div>
              <div className="text-[9px] text-ivory-muted">
                {t.round} {state.turnNumber} • {t.turnOf}:{' '}
                <span className="font-semibold text-ivory">{activePlayer.name}</span>
              </div>
            </div>

            {state.config.freeRestPot && state.freeRestPool > 0 && (
              <div className="rounded-lg border border-emerald-400/30 bg-emerald-deep/80 px-2.5 py-1 text-end backdrop-blur-md">
                <div className="text-[9px] text-emerald-200">{t.freeRestPot}</div>
                <div className="text-xs font-bold text-gold-light">
                  {formatDA(state.freeRestPool, lang)}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Interactive Action Overlay inside 3D Center */}
          <div
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="rounded-lg border border-white/10 bg-charcoal/75 px-3 py-1.5 text-xs backdrop-blur-md">
              <span className="text-ivory-muted">{lang === 'ar' ? 'النرد:' : 'Dice:'} </span>
              <span className="font-bold text-gold-light">
                {state.dice[0]} + {state.dice[1]} = {state.dice[0] + state.dice[1]}
              </span>
              {state.canRollAgain && (
                <span className="ms-2 rounded bg-gold/20 px-1.5 py-0.5 text-[10px] font-semibold text-gold-light">
                  {t.doublesExtra}
                </span>
              )}
            </div>

            {isHumanTurn && (
              <div className="flex items-center gap-2">
                {state.phase === 'pre-roll' && (
                  <button
                    type="button"
                    onClick={onRollDice}
                    className="btn-gold rounded-lg px-4 py-2 text-xs uppercase tracking-wider sm:text-sm"
                  >
                    {t.rollDice}
                  </button>
                )}
                {state.phase === 'post-roll' && !state.activeEventCard && (
                  <button
                    type="button"
                    onClick={onEndTurn}
                    className="btn-emerald rounded-lg px-4 py-2 text-xs uppercase tracking-wider sm:text-sm"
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
