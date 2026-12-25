import {
  ArrowRightLeft,
  BookOpen,
  Bot,
  Building2,
  Crown,
  Globe,
  Lock,
  Play,
  ScrollText,
  Sparkles,
  Users,
  Wifi,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { aiAuctionBid, aiManageEmpire, aiShouldBuy } from './game/ai'
import { BOARD_SPACES } from './game/boardData'
import { APPROVED_CHARACTERS, CHARACTER_MAP } from './game/characters'
import CharacterSelect from './game/components/CharacterSelect'
import ChatPanel from './game/components/ChatPanel'
import GameBoard2D from './game/components/GameBoard2D'
import {
  AuctionModal,
  EmpireModal,
  EventCardModal,
  PropertyDeedModal,
  RulesModal,
  TradeModal,
  VictoryModal,
} from './game/components/GameModals'
import {
  applyEventCard,
  applyRoll,
  buildHouse,
  buyPendingProperty,
  calculateNetWorth,
  createInitialGameState,
  declareBankruptcy,
  declinePendingProperty,
  endTurn,
  executeTrade,
  foldAuction,
  getCurrentPlayer,
  payBail,
  placeAuctionBid,
  sellHouse,
  toggleMortgage,
  useReleaseCard,
  type PlayerSetup,
} from './game/engine'
import { formatDA, TRANSLATIONS } from './game/i18n'
import { getInviteKeyFromUrl, getRoomCodeFromUrl, RoomChannel, syncUrlRoomCode } from './game/multiplayer'
import type { ChatMessage, GameState, Lang } from './game/types'

type Screen = 'home' | 'lobby' | 'game'

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [screen, setScreen] = useState<Screen>('home')
  const [lobbyMode, setLobbyMode] = useState<'local' | 'ai' | 'online'>('ai')
  const [urlRoomCode] = useState<string | null>(() => getRoomCodeFromUrl())
  const [urlInviteKey] = useState<string | null>(() => getInviteKeyFromUrl())
  const [roomSecretKey, setRoomSecretKey] = useState<string | null>(() => getInviteKeyFromUrl())
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [selectedSpaceId, setSelectedSpaceId] = useState<number | null>(null)
  const [showEmpire, setShowEmpire] = useState(false)
  const [showTrade, setShowTrade] = useState(false)
  const [showRules, setShowRules] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const channelRef = useRef<RoomChannel | null>(null)

  const t = TRANSLATIONS[lang]

  // Keep HTML dir & lang synced for full Arabic RTL / English LTR support
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = lang
  }, [lang])

  // If user opened an invite link (?room=CITY-XXXX), go straight to Online Lobby
  useEffect(() => {
    if (urlRoomCode) {
      setLobbyMode('online')
      setScreen('lobby')
    }
  }, [urlRoomCode])

  // Connect BroadcastChannel / Supabase-ready room sync (supports joining active rooms via invite URL)
  const activeRoomCode = gameState?.roomCode ?? (screen === 'lobby' ? urlRoomCode : null)
  const gameStateRef = useRef<GameState | null>(null)
  gameStateRef.current = gameState

  useEffect(() => {
    if (!activeRoomCode) return
    const ch = new RoomChannel(
      activeRoomCode,
      (msg) => setMessages((prev) => [...prev, msg]),
      (remoteState) => {
        setGameState(remoteState)
        setScreen('game')
      },
      () => {
        if (gameStateRef.current) {
          ch.broadcastState(gameStateRef.current)
        }
      },
    )
    channelRef.current = ch
    if (!gameStateRef.current) {
      ch.requestSync()
    }
    return () => {
      ch.close()
      channelRef.current = null
    }
  }, [activeRoomCode])

  const commitState = (next: GameState) => {
    setGameState(next)
    if (next.roomCode && channelRef.current) {
      channelRef.current.broadcastState(next)
    }
  }

  const startMatch = (
    setups: PlayerSetup[],
    mode: 'local' | 'ai' | 'online',
    roomCode: string | null,
    allowDup: boolean,
    secretKey?: string | null,
  ) => {
    const initial = createInitialGameState(setups, mode, roomCode, {
      allowDuplicateCharacters: allowDup,
    })
    setRoomSecretKey(secretKey ?? null)
    syncUrlRoomCode(roomCode, secretKey ?? null)
    setGameState(initial)
    if (roomCode && channelRef.current) {
      channelRef.current.broadcastState(initial)
    }
    setMessages([
      {
        id: `sys-${Date.now()}`,
        senderName: t.brand,
        text:
          lang === 'ar'
            ? `مرحباً بكم في الغرفة ${roomCode ?? 'المحلية'}. المحادثة النصية مفعلة.`
            : `Welcome to ${roomCode ?? 'Local Match'}. Text chat is live.`,
        timestamp: Date.now(),
        system: true,
      },
    ])
    setScreen('game')
  }

  const handleSendChat = (text: string) => {
    if (!gameState) return
    const current = getCurrentPlayer(gameState)
    const msg: ChatMessage = {
      id: `m-${Date.now()}-${Math.random()}`,
      senderName: current.name,
      characterId: current.characterId,
      text,
      timestamp: Date.now(),
    }
    setMessages((prev) => [...prev, msg])
    channelRef.current?.sendChat(msg)
  }

  // Automated Smart AI Turn Loop
  useEffect(() => {
    if (!gameState || screen !== 'game' || gameState.phase === 'game-over') return

    // Handle AI auction bids
    if (gameState.phase === 'auction' && gameState.auction) {
      const bidderId = gameState.auction.activeBidderIds[gameState.auction.turnIndex]
      const bidder = gameState.players.find((p) => p.id === bidderId)
      if (bidder?.isAI) {
        const timer = setTimeout(() => {
          const bid = aiAuctionBid(gameState, bidder.id)
          if (bid !== null) commitState(placeAuctionBid(gameState, bidder.id, bid))
          else commitState(foldAuction(gameState, bidder.id))
        }, 650)
        return () => clearTimeout(timer)
      }
      return
    }

    const active = getCurrentPlayer(gameState)
    if (!active?.isAI) return

    const timer = setTimeout(() => {
      if (gameState.activeEventCard) {
        commitState(applyEventCard(gameState))
        return
      }
      if (gameState.phase === 'pre-roll') {
        let next = gameState
        if (active.inDetention) {
          if (active.getOutCards > 0) next = useReleaseCard(next)
          else if (active.money >= next.config.bailAmount + 120000) next = payBail(next)
        }
        commitState(applyRoll(next))
        return
      }
      if (gameState.phase === 'decision' && gameState.pendingSpaceId !== null) {
        if (aiShouldBuy(gameState, active.id, gameState.pendingSpaceId)) {
          commitState(buyPendingProperty(gameState))
        } else {
          commitState(declinePendingProperty(gameState))
        }
        return
      }
      if (gameState.phase === 'post-roll') {
        let managed = aiManageEmpire(gameState, active.id)
        commitState(endTurn(managed))
      }
    }, 850)

    return () => clearTimeout(timer)
  }, [gameState, screen])

  const activePlayer = gameState ? getCurrentPlayer(gameState) : null
  const isHumanTurn = Boolean(activePlayer && !activePlayer.isAI)
  const pendingSpace =
    gameState?.phase === 'decision' && gameState.pendingSpaceId !== null
      ? BOARD_SPACES[gameState.pendingSpaceId]
      : null
  const inspectedSpace =
    selectedSpaceId !== null ? BOARD_SPACES[selectedSpaceId] : null

  return (
    <div className="min-h-screen">
      {/* Persistent Luxury Top Bar */}
      <header className="sticky top-0 z-40 border-b border-gold/20 bg-charcoal/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="flex items-center gap-2.5 text-start"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold/50 bg-emerald-deep text-gold-light shadow">
              <Crown className="h-5 w-5" />
            </span>
            <div>
              <div className="font-display text-sm font-bold tracking-[0.2em] gold-text sm:text-base">
                {t.brand}
              </div>
              <div className="hidden text-[9px] uppercase tracking-[0.22em] text-ivory-muted sm:block">
                {t.tagline}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRules(true)}
              className="btn-ghost flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
            >
              <BookOpen className="h-3.5 w-3.5 text-gold" />
              <span className="hidden sm:inline">{t.rules}</span>
            </button>
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
              className="btn-ghost flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              <Globe className="h-3.5 w-3.5 text-gold" />
              {lang === 'en' ? 'العربية' : 'EN'}
            </button>
          </div>
        </div>
      </header>

      {/* SCREEN 1: CINEMATIC HOME */}
      {screen === 'home' && (
        <main className="mx-auto flex max-w-6xl flex-col items-center px-4 py-14 text-center sm:py-20">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-emerald-deep/40 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-light">
            <Sparkles className="h-3.5 w-3.5" />
            40 Spaces • Hybrid 2D + 3D • Algerian Dinar (DA)
          </div>

          <h1 className="font-display text-4xl font-extrabold tracking-[0.14em] gold-text sm:text-6xl">
            {t.brand}
          </h1>
          <p className="mt-3 font-display text-sm uppercase tracking-[0.28em] text-ivory/90 sm:text-lg">
            {t.tagline}
          </p>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ivory-muted sm:text-base">
            {t.subtitle}
          </p>

          {/* Primary Mode Selection CTAs */}
          <div className="mt-10 grid w-full max-w-3xl gap-4 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => {
                setLobbyMode('ai')
                setScreen('lobby')
              }}
              className="luxury-card group flex flex-col items-center rounded-2xl p-6 transition hover:-translate-y-1 hover:border-gold/70"
            >
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-deep text-gold-light">
                <Bot className="h-6 w-6" />
              </span>
              <span className="font-display text-base font-bold text-ivory">{t.playAI}</span>
              <span className="mt-1 text-xs text-ivory-muted">1–3 Smart AI Rivals</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setLobbyMode('local')
                setScreen('lobby')
              }}
              className="luxury-card group flex flex-col items-center rounded-2xl border-gold/55 p-6 transition hover:-translate-y-1 hover:border-gold"
            >
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gold text-charcoal">
                <Users className="h-6 w-6" />
              </span>
              <span className="font-display text-base font-bold gold-text">{t.playLocal}</span>
              <span className="mt-1 text-xs text-ivory-muted">2–4 Pass & Play</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setLobbyMode('online')
                setScreen('lobby')
              }}
              className="luxury-card group flex flex-col items-center rounded-2xl p-6 transition hover:-translate-y-1 hover:border-gold/70"
            >
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-electric/20 text-electric">
                <Wifi className="h-6 w-6" />
              </span>
              <span className="font-display text-base font-bold text-ivory">{t.playOnline}</span>
              <span className="mt-1 text-xs text-ivory-muted">Invite Code • Text Chat</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setScreen('lobby')}
            className="btn-gold mt-8 inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm uppercase tracking-[0.2em]"
          >
            <Play className="h-4 w-4" />
            {t.enterLobby}
          </button>

          {/* Official 5 Approved Characters Preview Strip */}
          <div className="mt-14 w-full max-w-4xl">
            <div className="mb-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-ivory-muted">
              {t.approvedRoster}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {APPROVED_CHARACTERS.map((ch) => (
                <div key={ch.id} className="luxury-card flex flex-col items-center rounded-xl p-3">
                  <span
                    className="mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-gold/60 text-sm font-bold text-white"
                    style={{ backgroundColor: ch.primaryColor }}
                  >
                    {ch.name.charAt(0)}
                  </span>
                  <div className="text-xs font-bold text-ivory">{lang === 'ar' ? ch.nameAr : ch.name}</div>
                  <div className="text-[10px] text-ivory-muted">{ch.franchise}</div>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* SCREEN 2: LOBBY & 3D CHARACTER SELECT */}
      {screen === 'lobby' && (
        <CharacterSelect
          lang={lang}
          initialMode={lobbyMode}
          initialRoomCode={urlRoomCode}
          initialInviteKey={urlInviteKey}
          onBack={() => setScreen('home')}
          onStartGame={startMatch}
        />
      )}

      {/* SCREEN 3: LIVE HYBRID 2D + 3D GAME BOARD */}
      {screen === 'game' && gameState && activePlayer && (
        <main className="mx-auto grid max-w-[1440px] gap-4 px-3 py-4 sm:px-5 lg:grid-cols-12">
          {/* Left Panel: Players Standings & Turn Actions */}
          <aside className="flex flex-col gap-3 lg:col-span-3">
            <div className="luxury-card rounded-2xl p-3.5">
              <div className="mb-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gold-light">
                <span>{t.playersCount}</span>
                <span>{t.round} {gameState.turnNumber}</span>
              </div>
              <div className="space-y-2">
                {gameState.players.map((p, idx) => {
                  const ch = CHARACTER_MAP[p.characterId]
                  const isActive = idx === gameState.currentPlayerIndex
                  const ownedCount = Object.values(gameState.properties).filter((x) => x.ownerId === p.id).length
                  return (
                    <div
                      key={p.id}
                      className={[
                        'rounded-xl border p-2.5 transition-all',
                        isActive ? 'border-gold bg-gold/12 shadow' : 'border-white/10 bg-navy/60',
                        p.bankrupt ? 'opacity-40 grayscale' : '',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/60 text-xs font-bold text-white"
                            style={{ backgroundColor: ch.primaryColor }}
                          >
                            {ch.name.charAt(0)}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5 text-xs font-bold text-ivory">
                              <span>{p.name}</span>
                              {p.isAI && <Bot className="h-3 w-3 text-electric" />}
                              {p.inDetention && <Lock className="h-3 w-3 text-spidey" />}
                            </div>
                            <div className="text-[10px] text-ivory-muted">
                              {lang === 'ar' ? ch.nameAr : ch.name} • {ownedCount} {t.propertiesOwned}
                            </div>
                          </div>
                        </div>
                        <div className="text-end">
                          <div className={`text-xs font-bold ${p.money < 0 ? 'text-spidey' : 'text-gold-light'}`}>
                            {p.bankrupt ? t.bankrupt : formatDA(p.money, lang)}
                          </div>
                          {!p.bankrupt && (
                            <div className="text-[9px] text-ivory-muted">
                              {t.netWorth}: {(calculateNetWorth(gameState, p.id) / 1000).toFixed(0)}k
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Active Human Turn Controls */}
            {isHumanTurn && (
              <div className="luxury-card space-y-2 rounded-2xl p-3.5">
                {activePlayer.inDetention && (
                  <div className="rounded-lg border border-spidey/40 bg-spidey/15 px-3 py-2 text-xs text-ivory">
                    <div className="mb-1.5 font-bold text-spidey">{t.detainedBanner}</div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={activePlayer.money < gameState.config.bailAmount}
                        onClick={() => commitState(payBail(gameState))}
                        className="btn-gold flex-1 rounded-md py-1 text-[10px]"
                      >
                        {t.payBail} ({gameState.config.bailAmount / 1000}k)
                      </button>
                      {activePlayer.getOutCards > 0 && (
                        <button
                          type="button"
                          onClick={() => commitState(useReleaseCard(gameState))}
                          className="btn-emerald flex-1 rounded-md py-1 text-[10px]"
                        >
                          {t.useCard}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEmpire(true)}
                    className="btn-emerald flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs"
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    {t.manageEmpire}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTrade(true)}
                    className="btn-ghost flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs"
                  >
                    <ArrowRightLeft className="h-3.5 w-3.5 text-gold" />
                    {t.trade}
                  </button>
                </div>

                {activePlayer.money < 0 && (
                  <button
                    type="button"
                    onClick={() => commitState(declareBankruptcy(gameState, activePlayer.id))}
                    className="w-full rounded-xl border border-spidey/60 bg-spidey/20 py-2 text-xs font-bold text-spidey hover:bg-spidey/30"
                  >
                    {t.declareBankruptcy}
                  </button>
                )}
              </div>
            )}

            <p className="px-1 text-[11px] text-ivory-muted">{t.freeHint}</p>
          </aside>

          {/* Center: Hybrid 2D + 3D 40-Space Board */}
          <section className="flex flex-col items-center lg:col-span-6">
            <GameBoard2D
              state={gameState}
              lang={lang}
              selectedSpaceId={selectedSpaceId}
              onSelectSpace={setSelectedSpaceId}
              onRollDice={() => commitState(applyRoll(gameState))}
              onEndTurn={() => commitState(endTurn(gameState))}
              isHumanTurn={isHumanTurn}
            />
          </section>

          {/* Right Panel: Activity Log & Realtime Text Chat */}
          <aside className="flex flex-col gap-3 lg:col-span-3">
            <div className="luxury-card flex h-[280px] flex-col rounded-2xl p-3">
              <div className="mb-2 flex items-center gap-2 border-b border-gold/15 pb-2 text-xs font-bold text-gold-light">
                <ScrollText className="h-4 w-4" />
                {t.logTitle}
              </div>
              <div className="thin-scroll flex-1 space-y-1.5 overflow-y-auto pe-1">
                {gameState.logs.map((entry) => (
                  <div
                    key={entry.id}
                    className={[
                      'rounded-lg px-2.5 py-1.5 text-[11px] leading-snug',
                      entry.tone === 'gold'
                        ? 'bg-gold/15 text-gold-light'
                        : entry.tone === 'alert'
                          ? 'bg-spidey/15 text-red-200'
                          : entry.tone === 'event'
                            ? 'bg-electric/15 text-blue-200'
                            : 'bg-charcoal/50 text-ivory/85',
                    ].join(' ')}
                  >
                    {lang === 'ar' ? entry.textAr : entry.textEn}
                  </div>
                ))}
              </div>
            </div>

            <ChatPanel
              lang={lang}
              roomCode={gameState.roomCode}
              messages={messages}
              onSend={handleSendChat}
            />
          </aside>
        </main>
      )}

      {/* Interactive Modals */}
      {gameState && pendingSpace && isHumanTurn && (
        <PropertyDeedModal
          space={pendingSpace}
          state={gameState}
          lang={lang}
          canBuy={Boolean(pendingSpace.price && activePlayer && activePlayer.money >= pendingSpace.price)}
          isDecision
          onBuy={() => commitState(buyPendingProperty(gameState))}
          onDecline={() => commitState(declinePendingProperty(gameState))}
          onClose={() => {}}
        />
      )}

      {gameState && inspectedSpace && !pendingSpace && (
        <PropertyDeedModal
          space={inspectedSpace}
          state={gameState}
          lang={lang}
          canBuy={false}
          isDecision={false}
          onBuy={() => {}}
          onDecline={() => {}}
          onClose={() => setSelectedSpaceId(null)}
        />
      )}

      {gameState?.activeEventCard && isHumanTurn && (
        <EventCardModal
          state={gameState}
          lang={lang}
          onContinue={() => commitState(applyEventCard(gameState))}
        />
      )}

      {gameState?.phase === 'auction' && (
        <AuctionModal
          state={gameState}
          lang={lang}
          onBid={(id, amt) => commitState(placeAuctionBid(gameState, id, amt))}
          onFold={(id) => commitState(foldAuction(gameState, id))}
        />
      )}

      {gameState && showEmpire && activePlayer && (
        <EmpireModal
          state={gameState}
          playerId={activePlayer.id}
          lang={lang}
          onBuild={(id) => commitState(buildHouse(gameState, activePlayer.id, id))}
          onSell={(id) => commitState(sellHouse(gameState, activePlayer.id, id))}
          onToggleMortgage={(id) => commitState(toggleMortgage(gameState, activePlayer.id, id))}
          onClose={() => setShowEmpire(false)}
        />
      )}

      {gameState && showTrade && activePlayer && (
        <TradeModal
          state={gameState}
          fromPlayerId={activePlayer.id}
          lang={lang}
          onExecute={(offer) => {
            commitState(executeTrade(gameState, offer))
            setShowTrade(false)
          }}
          onClose={() => setShowTrade(false)}
        />
      )}

      {showRules && <RulesModal lang={lang} onClose={() => setShowRules(false)} />}

      {gameState?.phase === 'game-over' && (
        <VictoryModal
          state={gameState}
          lang={lang}
          onNewMatch={() => {
            setGameState(null)
            setScreen('lobby')
          }}
        />
      )}
    </div>
  )
}
