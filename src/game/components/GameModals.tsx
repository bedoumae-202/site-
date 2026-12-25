import { ArrowRightLeft, Building2, Crown, Gavel, ShieldAlert, Sparkles, Trophy, X } from 'lucide-react'
import { useState } from 'react'
import { BOARD_SPACES, DISTRICT_LABELS } from '../boardData'
import { CHARACTER_MAP } from '../characters'
import { canBuildHouse } from '../engine'
import { formatDA, TRANSLATIONS } from '../i18n'
import type { BoardSpace, GameState, Lang, TradeOffer } from '../types'

/* -------------------------------------------------------------------------- */
/* Property Deed Inspection / Purchase Modal                                  */
/* -------------------------------------------------------------------------- */
export function PropertyDeedModal({
  space,
  state,
  lang,
  canBuy,
  isDecision,
  onBuy,
  onDecline,
  onClose,
}: {
  space: BoardSpace
  state: GameState
  lang: Lang
  canBuy: boolean
  isDecision: boolean
  onBuy: () => void
  onDecline: () => void
  onClose: () => void
}) {
  const t = TRANSLATIONS[lang]
  const prop = state.properties[space.id]
  const owner = prop?.ownerId ? state.players.find((p) => p.id === prop.ownerId) : null
  const districtLabel = space.district ? DISTRICT_LABELS[space.district][lang] : space.category.toUpperCase()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 p-4 backdrop-blur-sm">
      <div className="luxury-card w-full max-w-md overflow-hidden rounded-2xl">
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ backgroundColor: space.districtColor ?? '#183252' }}
        >
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80">
              {districtLabel}
            </div>
            <h3 className="font-display text-lg font-bold text-white">
              {lang === 'ar' ? space.nameAr : space.nameEn}
            </h3>
          </div>
          {!isDecision && (
            <button type="button" onClick={onClose} className="rounded-lg bg-black/25 p-1.5 text-white hover:bg-black/40">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="space-y-4 p-5 text-sm">
          {space.price && (
            <div className="flex items-center justify-between rounded-xl bg-charcoal/55 px-4 py-3">
              <span className="text-ivory-muted">{t.price}</span>
              <span className="font-display text-lg font-bold text-gold-light">
                {formatDA(space.price, lang)}
              </span>
            </div>
          )}

          {space.rent && (
            <div className="space-y-1.5 rounded-xl border border-gold/15 bg-navy/60 p-3 text-xs">
              <div className="mb-1.5 font-semibold text-gold-light">{t.rentSchedule}</div>
              <div className="flex justify-between">
                <span className="text-ivory-muted">{t.baseRent}</span>
                <span>{formatDA(space.rent[0], lang)}</span>
              </div>
              {space.category !== 'station' && (
                <>
                  <div className="flex justify-between">
                    <span className="text-ivory-muted">{t.monopolyRent}</span>
                    <span>{formatDA(space.rent[0] * 2, lang)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ivory-muted">1 {t.house}</span>
                    <span>{formatDA(space.rent[1], lang)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ivory-muted">2 {t.houses}</span>
                    <span>{formatDA(space.rent[2], lang)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ivory-muted">3 {t.houses}</span>
                    <span>{formatDA(space.rent[3], lang)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ivory-muted">4 {t.houses}</span>
                    <span>{formatDA(space.rent[4], lang)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-gold-light">
                    <span>{t.hotel}</span>
                    <span>{formatDA(space.rent[5], lang)}</span>
                  </div>
                </>
              )}
              {space.category === 'station' && (
                <>
                  <div className="flex justify-between"><span className="text-ivory-muted">2 Stations</span><span>{formatDA(50000, lang)}</span></div>
                  <div className="flex justify-between"><span className="text-ivory-muted">3 Stations</span><span>{formatDA(100000, lang)}</span></div>
                  <div className="flex justify-between font-bold text-gold-light"><span>4 Stations</span><span>{formatDA(200000, lang)}</span></div>
                </>
              )}
            </div>
          )}

          {space.category === 'utility' && (
            <div className="rounded-xl border border-gold/15 bg-navy/60 p-3 text-xs text-ivory-muted">
              {lang === 'ar'
                ? '1 شركة: 4,000 دج × مجموع النرد • 2 شركتان: 10,000 دج × مجموع النرد.'
                : '1 Utility: 4,000 DA × dice total • 2 Utilities: 10,000 DA × dice total.'}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 text-xs">
            {space.houseCost && (
              <div className="rounded-lg bg-charcoal/50 p-2.5">
                <div className="text-ivory-muted">{t.houseCost}</div>
                <div className="font-semibold text-ivory">{formatDA(space.houseCost, lang)}</div>
              </div>
            )}
            {space.mortgageValue && (
              <div className="rounded-lg bg-charcoal/50 p-2.5">
                <div className="text-ivory-muted">{t.mortgageValue}</div>
                <div className="font-semibold text-ivory">{formatDA(space.mortgageValue, lang)}</div>
              </div>
            )}
            <div className="rounded-lg bg-charcoal/50 p-2.5">
              <div className="text-ivory-muted">{t.owner}</div>
              <div className="font-semibold text-gold-light">
                {owner ? owner.name : t.unowned}
              </div>
            </div>
            {prop?.mortgaged && (
              <div className="rounded-lg bg-spidey/20 p-2.5 text-spidey font-bold flex items-center">
                {t.mortgaged}
              </div>
            )}
          </div>

          {isDecision ? (
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                disabled={!canBuy}
                onClick={onBuy}
                className="btn-gold flex-1 rounded-xl py-2.5 text-xs uppercase tracking-wider"
              >
                {t.buyProperty}
              </button>
              <button
                type="button"
                onClick={onDecline}
                className="btn-ghost flex-1 rounded-xl py-2.5 text-xs uppercase tracking-wider"
              >
                {state.config.enableAuctions ? t.declineAuction : t.declinePass}
              </button>
            </div>
          ) : (
            <button type="button" onClick={onClose} className="btn-ghost w-full rounded-xl py-2.5 text-xs">
              {t.close}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Event Card Modal (Chance / Community)                                      */
/* -------------------------------------------------------------------------- */
export function EventCardModal({
  state,
  lang,
  onContinue,
}: {
  state: GameState
  lang: Lang
  onContinue: () => void
}) {
  const card = state.activeEventCard
  if (!card) return null
  const t = TRANSLATIONS[lang]
  const isChance = card.deck === 'chance'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 p-4 backdrop-blur-sm">
      <div className="luxury-card w-full max-w-sm rounded-2xl border-gold/50 p-6 text-center">
        <div
          className={[
            'mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl',
            isChance ? 'bg-electric/20 text-electric' : 'bg-emerald-deep text-emerald-300',
          ].join(' ')}
        >
          <Sparkles className="h-6 w-6" />
        </div>
        <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold-light">
          {isChance ? t.chanceCard : t.communityCard}
        </div>
        <h3 className="mt-1 font-display text-xl font-bold text-ivory">
          {lang === 'ar' ? card.titleAr : card.titleEn}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-ivory-muted">
          {lang === 'ar' ? card.descAr : card.descEn}
        </p>
        <button type="button" onClick={onContinue} className="btn-gold mt-5 w-full rounded-xl py-2.5 text-xs uppercase tracking-widest">
          {t.continueBtn}
        </button>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Live Auction Modal                                                         */
/* -------------------------------------------------------------------------- */
export function AuctionModal({
  state,
  lang,
  onBid,
  onFold,
}: {
  state: GameState
  lang: Lang
  onBid: (bidderId: string, amount: number) => void
  onFold: (bidderId: string) => void
}) {
  const auction = state.auction
  if (!auction) return null
  const t = TRANSLATIONS[lang]
  const space = BOARD_SPACES[auction.spaceId]
  const currentBidderId = auction.activeBidderIds[auction.turnIndex]
  const currentBidder = state.players.find((p) => p.id === currentBidderId)
  const highest = auction.highestBidderId
    ? state.players.find((p) => p.id === auction.highestBidderId)
    : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 p-4 backdrop-blur-sm">
      <div className="luxury-card w-full max-w-md rounded-2xl p-5">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/20 text-gold-light">
            <Gavel className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-light">{t.auctionTitle}</div>
            <h3 className="font-display text-lg font-bold text-ivory">
              {lang === 'ar' ? space.nameAr : space.nameEn}
            </h3>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-charcoal/60 p-3">
            <div className="text-[10px] text-ivory-muted">{t.currentBid}</div>
            <div className="font-display text-lg font-bold text-gold-light">
              {formatDA(auction.currentBid, lang)}
            </div>
          </div>
          <div className="rounded-xl bg-charcoal/60 p-3">
            <div className="text-[10px] text-ivory-muted">{t.highestBidder}</div>
            <div className="text-sm font-bold text-ivory">{highest ? highest.name : '—'}</div>
          </div>
        </div>

        {currentBidder && (
          <div className="rounded-xl border border-gold/25 bg-navy/70 p-4">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="font-bold text-ivory">{currentBidder.name}</span>
              <span className="text-gold-light">{formatDA(currentBidder.money, lang)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[10000, 25000, 50000].map((step) => {
                const amt = auction.currentBid + step
                return (
                  <button
                    key={step}
                    type="button"
                    disabled={currentBidder.money < amt}
                    onClick={() => onBid(currentBidder.id, amt)}
                    className="btn-emerald flex-1 rounded-lg px-2 py-2 text-xs"
                  >
                    +{(step / 1000).toFixed(0)}k
                  </button>
                )
              })}
              <button
                type="button"
                onClick={() => onFold(currentBidder.id)}
                className="btn-ghost rounded-lg px-4 py-2 text-xs text-spidey"
              >
                {t.foldAuction}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Empire Management Modal (Houses, Hotels, Mortgages)                        */
/* -------------------------------------------------------------------------- */
export function EmpireModal({
  state,
  playerId,
  lang,
  onBuild,
  onSell,
  onToggleMortgage,
  onClose,
}: {
  state: GameState
  playerId: string
  lang: Lang
  onBuild: (spaceId: number) => void
  onSell: (spaceId: number) => void
  onToggleMortgage: (spaceId: number) => void
  onClose: () => void
}) {
  const t = TRANSLATIONS[lang]
  const owned = Object.values(state.properties).filter((p) => p.ownerId === playerId)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 p-4 backdrop-blur-sm">
      <div className="luxury-card flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between border-b border-gold/20 pb-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-gold" />
            <h3 className="font-display text-lg font-bold text-ivory">{t.manageEmpire}</h3>
          </div>
          <button type="button" onClick={onClose} className="btn-ghost rounded-lg p-1.5">
            <X className="h-4 w-4" />
          </button>
        </div>

        {owned.length === 0 ? (
          <div className="py-10 text-center text-sm text-ivory-muted">
            {lang === 'ar' ? 'لا تملك أي عقارات بعد.' : 'You do not own any properties yet.'}
          </div>
        ) : (
          <div className="thin-scroll space-y-2 overflow-y-auto pe-1">
            {owned.map((prop) => {
              const space = BOARD_SPACES[prop.spaceId]
              const buildAllowed = canBuildHouse(state, playerId, prop.spaceId)
              return (
                <div
                  key={prop.spaceId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-navy/70 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-8 w-2 rounded-full"
                      style={{ backgroundColor: space.districtColor ?? '#D4AF63' }}
                    />
                    <div>
                      <div className="text-xs font-bold text-ivory">
                        {lang === 'ar' ? space.nameAr : space.nameEn}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-ivory-muted">
                        {prop.mortgaged ? (
                          <span className="font-bold text-spidey">{t.mortgaged}</span>
                        ) : prop.houses === 5 ? (
                          <span className="flex items-center gap-1 font-bold text-gold-light">
                            <Crown className="h-3 w-3" /> {t.hotel}
                          </span>
                        ) : (
                          <span>
                            {prop.houses} {t.houses}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {space.district && (
                      <>
                        <button
                          type="button"
                          disabled={!buildAllowed}
                          onClick={() => onBuild(space.id)}
                          className="btn-emerald rounded-md px-2.5 py-1 text-[10px]"
                        >
                          {t.buildHouse} ({space.houseCost ? `${space.houseCost / 1000}k` : ''})
                        </button>
                        <button
                          type="button"
                          disabled={prop.houses <= 0}
                          onClick={() => onSell(space.id)}
                          className="btn-ghost rounded-md px-2.5 py-1 text-[10px]"
                        >
                          {t.sellHouse}
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      disabled={!prop.mortgaged && prop.houses > 0}
                      onClick={() => onToggleMortgage(space.id)}
                      className="btn-ghost rounded-md px-2.5 py-1 text-[10px]"
                    >
                      {prop.mortgaged ? t.unmortgage : t.mortgage}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Trade Negotiation Modal                                                    */
/* -------------------------------------------------------------------------- */
export function TradeModal({
  state,
  fromPlayerId,
  lang,
  onExecute,
  onClose,
}: {
  state: GameState
  fromPlayerId: string
  lang: Lang
  onExecute: (offer: TradeOffer) => void
  onClose: () => void
}) {
  const t = TRANSLATIONS[lang]
  const partners = state.players.filter((p) => !p.bankrupt && p.id !== fromPlayerId)
  const [partnerId, setPartnerId] = useState(partners[0]?.id ?? '')
  const [offerCash, setOfferCash] = useState(0)
  const [requestCash, setRequestCash] = useState(0)
  const [offerProps, setOfferProps] = useState<number[]>([])
  const [requestProps, setRequestProps] = useState<number[]>([])

  const myProps = Object.values(state.properties).filter((p) => p.ownerId === fromPlayerId && p.houses === 0)
  const theirProps = Object.values(state.properties).filter((p) => p.ownerId === partnerId && p.houses === 0)

  const toggle = (list: number[], id: number, setter: (n: number[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id])
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 p-4 backdrop-blur-sm">
      <div className="luxury-card w-full max-w-2xl rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between border-b border-gold/20 pb-3">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-gold" />
            <h3 className="font-display text-lg font-bold text-ivory">{t.tradeTitle}</h3>
          </div>
          <button type="button" onClick={onClose} className="btn-ghost rounded-lg p-1.5">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4">
          <label className="text-xs text-ivory-muted">{t.partner}</label>
          <select
            value={partnerId}
            onChange={(e) => {
              setPartnerId(e.target.value)
              setRequestProps([])
            }}
            className="mt-1 w-full rounded-lg border border-gold/30 bg-charcoal px-3 py-2 text-xs text-ivory"
          >
            {partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({formatDA(p.money, lang)})
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-400/20 bg-navy/60 p-3">
            <div className="mb-2 text-xs font-bold text-emerald-300">{t.offerSide}</div>
            <input
              type="number"
              min={0}
              step={10000}
              value={offerCash}
              onChange={(e) => setOfferCash(Math.max(0, Number(e.target.value)))}
              placeholder={t.amountDA}
              className="mb-2 w-full rounded-lg border border-white/15 bg-charcoal px-2.5 py-1.5 text-xs text-ivory"
            />
            <div className="thin-scroll max-h-36 space-y-1 overflow-y-auto">
              {myProps.map((p) => (
                <label key={p.spaceId} className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={offerProps.includes(p.spaceId)}
                    onChange={() => toggle(offerProps, p.spaceId, setOfferProps)}
                    className="accent-gold"
                  />
                  <span>{lang === 'ar' ? BOARD_SPACES[p.spaceId].nameAr : BOARD_SPACES[p.spaceId].nameEn}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-gold/25 bg-navy/60 p-3">
            <div className="mb-2 text-xs font-bold text-gold-light">{t.requestSide}</div>
            <input
              type="number"
              min={0}
              step={10000}
              value={requestCash}
              onChange={(e) => setRequestCash(Math.max(0, Number(e.target.value)))}
              placeholder={t.amountDA}
              className="mb-2 w-full rounded-lg border border-white/15 bg-charcoal px-2.5 py-1.5 text-xs text-ivory"
            />
            <div className="thin-scroll max-h-36 space-y-1 overflow-y-auto">
              {theirProps.map((p) => (
                <label key={p.spaceId} className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={requestProps.includes(p.spaceId)}
                    onChange={() => toggle(requestProps, p.spaceId, setRequestProps)}
                    className="accent-gold"
                  />
                  <span>{lang === 'ar' ? BOARD_SPACES[p.spaceId].nameAr : BOARD_SPACES[p.spaceId].nameEn}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost rounded-xl px-4 py-2 text-xs">
            {t.close}
          </button>
          <button
            type="button"
            disabled={!partnerId}
            onClick={() =>
              onExecute({
                id: `tr-${Date.now()}`,
                fromPlayerId,
                toPlayerId: partnerId,
                offerCash,
                requestCash,
                offerPropertyIds: offerProps,
                requestPropertyIds: requestProps,
                status: 'accepted',
              })
            }
            className="btn-gold rounded-xl px-5 py-2 text-xs uppercase tracking-wider"
          >
            {t.acceptTrade}
          </button>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Rules & Asset Notice Modal                                                 */
/* -------------------------------------------------------------------------- */
export function RulesModal({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const t = TRANSLATIONS[lang]
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 p-4 backdrop-blur-sm">
      <div className="luxury-card w-full max-w-lg rounded-2xl p-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold gold-text">{t.rules}</h3>
          <button type="button" onClick={onClose} className="btn-ghost rounded-lg p-1.5">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-2.5 text-xs leading-relaxed text-ivory-muted">
          <p>
            • {lang === 'ar'
              ? 'اللوحة تحتوي على 40 مربعاً بالكامل وجميع المعاملات بالدينار الجزائري (دج).'
              : '40-space square board with all finances denominated in Algerian Dinar (DA).'}
          </p>
          <p>
            • {lang === 'ar'
              ? 'جميع قدرات الأبطال الخمسة بصرية وتجميلية فقط ولا تعطي أي أفضلية في اللعب أو النرد.'
              : 'All 5 official character effects are strictly visual/cosmetic with zero gameplay advantage.'}
          </p>
          <p>
            • {lang === 'ar'
              ? 'محرك اللعبة هو المسؤول الوحيد عن نتائج النرد، والمجسم ثلاثي الأبعاد يعرض النتيجة بدقة.'
              : 'The game engine generates the authoritative dice result; 3D dice strictly reproduce it.'}
          </p>
          <p>
            • {lang === 'ar'
              ? 'عند امتلاك كامل أحياء مجموعة لونية يمكنك بناء المنازل (1–4) ثم الفنادق (5) لمضاعفة الإيجار.'
              : 'Owning a complete district lets you build 1–4 Houses and then a Hotel for maximum rent.'}
          </p>
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-gold/25 bg-charcoal/60 p-3 text-[11px] text-gold-light">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t.placeholderNotice}</span>
          </div>
        </div>
        <button type="button" onClick={onClose} className="btn-gold mt-5 w-full rounded-xl py-2.5 text-xs">
          {t.close}
        </button>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Victory Screen Modal                                                       */
/* -------------------------------------------------------------------------- */
export function VictoryModal({
  state,
  lang,
  onNewMatch,
}: {
  state: GameState
  lang: Lang
  onNewMatch: () => void
}) {
  const t = TRANSLATIONS[lang]
  const winner = state.players.find((p) => p.id === state.winnerId)
  if (!winner) return null
  const ch = CHARACTER_MAP[winner.characterId]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/85 p-4 backdrop-blur-md">
      <div className="luxury-card w-full max-w-md rounded-2xl border-gold/60 p-8 text-center">
        <Trophy className="mx-auto mb-3 h-14 w-14 text-gold" />
        <div className="text-xs font-bold uppercase tracking-[0.28em] text-gold-light">
          {t.victoryTitle}
        </div>
        <h2 className="mt-2 font-display text-3xl font-bold text-ivory">{winner.name}</h2>
        <p className="mt-1 text-sm text-ivory-muted">
          {lang === 'ar' ? ch.nameAr : ch.name} — {t.victorySub}
        </p>
        <div className="mt-5 rounded-xl bg-charcoal/60 py-3">
          <div className="text-xs text-ivory-muted">{t.cash}</div>
          <div className="font-display text-2xl font-bold text-gold-light">
            {formatDA(winner.money, lang)}
          </div>
        </div>
        <button type="button" onClick={onNewMatch} className="btn-gold mt-6 w-full rounded-xl py-3 text-sm uppercase tracking-widest">
          {t.playAgain}
        </button>
      </div>
    </div>
  )
}
