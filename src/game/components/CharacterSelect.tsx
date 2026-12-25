import { ArrowLeft, Bell, Bot, Check, Copy, KeyRound, Link2, Lock, Sparkles, Unlock, UserCheck, Users, Wifi } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { APPROVED_CHARACTERS, CHARACTER_MAP } from '../characters'
import type { PlayerSetup } from '../engine'
import { TRANSLATIONS } from '../i18n'
import {
  copyTextSafely,
  extractRoomInvite,
  generateRoomCode,
  generateSecretKey,
  getInviteUrl,
  hasSupabaseConfig,
  RoomChannel,
  syncUrlRoomCode,
  type JoinRequestPayload,
} from '../multiplayer'
import HeroToken3D from '../scene3d/HeroToken3D'
import type { CharacterId, Lang } from '../types'
import HeroAvatar from './HeroAvatar'
import { Environment, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'

interface CharacterSelectProps {
  lang: Lang
  initialMode: 'local' | 'ai' | 'online'
  initialRoomCode?: string | null
  initialInviteKey?: string | null
  onBack: () => void
  onStartGame: (
    setups: PlayerSetup[],
    mode: 'local' | 'ai' | 'online',
    roomCode: string | null,
    allowDup: boolean,
    secretKey?: string | null,
  ) => void
}

export default function CharacterSelect({
  lang,
  initialMode,
  initialRoomCode = null,
  initialInviteKey = null,
  onBack,
  onStartGame,
}: CharacterSelectProps) {
  const t = TRANSLATIONS[lang]
  const [mode, setMode] = useState<'local' | 'ai' | 'online'>(initialMode)
  const [playerCount, setPlayerCount] = useState(mode === 'ai' ? 4 : 2)
  const [allowDuplicates, setAllowDuplicates] = useState(false)
  const [activeSlot, setActiveSlot] = useState(0)

  // Online personal identity (required username + ONLY own hero)
  const [username, setUsername] = useState('')
  const [myHero, setMyHero] = useState<CharacterId>('spider-man')
  const [usernameError, setUsernameError] = useState<string | null>(null)

  // Private invite-only room state
  const [roomCode, setRoomCode] = useState<string>(initialRoomCode || generateRoomCode())
  const [secretKey, setSecretKey] = useState<string>(initialInviteKey || generateSecretKey())
  const [roomLocked, setRoomLocked] = useState(false)
  const [isGuestView, setIsGuestView] = useState(Boolean(initialRoomCode && initialInviteKey))
  const [joinInput, setJoinInput] = useState(initialRoomCode || '')
  const [joinKeyInput, setJoinKeyInput] = useState(initialInviteKey || '')
  const [copiedUrl, setCopiedUrl] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)
  const [joinError, setJoinError] = useState<string | null>(null)
  const [joinStatus, setJoinStatus] = useState<'idle' | 'pending' | 'accepted' | 'rejected'>('idle')
  const [joinedFriends, setJoinedFriends] = useState<JoinRequestPayload[]>([])
  const [connStatus, setConnStatus] = useState<'connecting' | 'live' | 'local'>('connecting')
  const [toast, setToast] = useState<string | null>(null)
  const guestIdRef = useRef(`g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`)
  const lobbyChannelRef = useRef<RoomChannel | null>(null)
  const secretKeyRef = useRef(secretKey)
  secretKeyRef.current = secretKey
  const roomLockedRef = useRef(roomLocked)
  roomLockedRef.current = roomLocked

  // Local / AI multi-player slots
  const [slots, setSlots] = useState<PlayerSetup[]>([
    { name: lang === 'ar' ? 'البطل 1' : 'Hero 1', characterId: 'spider-man', isAI: false, isOnlineHost: true },
    { name: lang === 'ar' ? 'البطل 2' : 'Hero 2', characterId: 'iron-man', isAI: initialMode === 'ai' },
    { name: lang === 'ar' ? 'البطل 3' : 'Hero 3', characterId: 'wonder-woman', isAI: initialMode === 'ai' },
    { name: lang === 'ar' ? 'البطل 4' : 'Hero 4', characterId: 'batwoman', isAI: initialMode === 'ai' },
  ])

  const inviteUrl = getInviteUrl(roomCode, secretKey)
  const visibleSlots = slots.slice(0, playerCount)
  const selectedSlot = visibleSlots[activeSlot] ?? visibleSlots[0]
  const previewDef = CHARACTER_MAP[mode === 'online' ? myHero : selectedSlot.characterId]

  useEffect(() => {
    if (mode === 'online') syncUrlRoomCode(roomCode, secretKey)
    else syncUrlRoomCode(null)
  }, [mode, roomCode, secretKey])

  useEffect(() => {
    if (initialRoomCode) {
      setRoomCode(initialRoomCode)
      setJoinInput(initialRoomCode)
      if (initialInviteKey) {
        setSecretKey(initialInviteKey)
        setJoinKeyInput(initialInviteKey)
        setIsGuestView(true)
      }
      setMode('online')
    }
  }, [initialRoomCode, initialInviteKey])

  const showNotification = (message: string) => {
    setToast(message)
    setTimeout(() => setToast((cur) => (cur === message ? null : cur)), 5000)
  }

  // Live lobby channel for private join requests & host notifications
  useEffect(() => {
    if (mode !== 'online' || !roomCode) return
    const ch = new RoomChannel(
      roomCode,
      () => {},
      undefined,
      undefined,
      (req) => {
        if (isGuestView) return
        if (roomLockedRef.current) {
          ch.sendJoinResponse({ guestId: req.guestId, accepted: false, reason: 'room-locked' })
          return
        }
        if (!req.key || req.key.toUpperCase() !== secretKeyRef.current.toUpperCase()) {
          ch.sendJoinResponse({ guestId: req.guestId, accepted: false, reason: 'invalid-key' })
          return
        }
        ch.sendJoinResponse({ guestId: req.guestId, accepted: true })
        setJoinedFriends((prev) => {
          if (prev.some((f) => f.guestId === req.guestId)) return prev
          return [...prev, req]
        })
        showNotification(
          lang === 'ar'
            ? `انضم ${req.guestName} إلى الغرفة الخاصة!`
            : `${req.guestName} joined your private room!`,
        )
      },
      (res) => {
        if (!isGuestView || res.guestId !== guestIdRef.current) return
        if (res.accepted) {
          setJoinStatus('accepted')
          setJoinError(null)
          showNotification(
            lang === 'ar'
              ? 'تم قبول دخولك! بانتظار بدء المباراة من المضيف.'
              : 'Joined! Waiting for the host to start the match.',
          )
        } else {
          setJoinStatus('rejected')
          setJoinError(
            res.reason === 'room-locked'
              ? lang === 'ar'
                ? 'تم قفل هذه الغرفة من قِبل المضيف.'
                : 'This room has been locked by the host.'
              : lang === 'ar'
                ? 'المفتاح السري للغرفة غير صحيح.'
                : 'Invalid private invite key.',
          )
        }
      },
      !isGuestView,
      (status) => setConnStatus(status),
    )
    lobbyChannelRef.current = ch
    return () => {
      ch.close()
      lobbyChannelRef.current = null
    }
  }, [mode, roomCode, isGuestView, lang])

  const switchMode = (m: 'local' | 'ai' | 'online') => {
    setMode(m)
    setUsernameError(null)
    if (m !== 'online') {
      setSlots((prev) => prev.map((s, idx) => ({ ...s, isAI: m === 'ai' ? idx > 0 : false })))
    }
  }

  const pickCharacter = (charId: CharacterId) => {
    if (mode === 'online') {
      const takenByFriend = !isGuestView && joinedFriends.some((f) => f.characterId === charId)
      if (takenByFriend && !allowDuplicates) return
      setMyHero(charId)
      return
    }
    const takenByOther = visibleSlots.some((s, i) => i !== activeSlot && s.characterId === charId)
    if (takenByOther && !allowDuplicates) return
    setSlots((prev) => prev.map((s, i) => (i === activeSlot ? { ...s, characterId: charId } : s)))
  }

  const copyInvite = async () => {
    const ok = await copyTextSafely(inviteUrl)
    setCopiedUrl(ok)
    if (ok) setTimeout(() => setCopiedUrl(false), 1800)
  }

  const copyCodeAndKey = async () => {
    const text = `${roomCode} | KEY: ${secretKey}`
    const ok = await copyTextSafely(text)
    setCopiedCode(ok)
    if (ok) setTimeout(() => setCopiedCode(false), 1800)
  }

  const handleJoinRoom = () => {
    if (!username.trim()) {
      setUsernameError(
        lang === 'ar' ? 'يجب كتابة اسم المستخدم أولاً قبل الانضمام.' : 'Please enter your username first.',
      )
      return
    }
    setUsernameError(null)
    const parsed = extractRoomInvite(joinInput)
    const keyToUse = parsed.key || joinKeyInput.trim().toUpperCase()
    if (!parsed.code || parsed.code.length < 4) {
      setJoinError(
        lang === 'ar' ? 'يرجى إدخال رمز غرفة صحيح أو رابط دعوة صالح.' : 'Please enter a valid room code or invite link.',
      )
      return
    }
    if (!keyToUse) {
      setJoinError(
        lang === 'ar' ? 'هذه الغرفة خاصة — أدخل المفتاح السري (KEY).' : 'Private room — please enter the secret key.',
      )
      return
    }
    setJoinError(null)
    setIsGuestView(true)
    setRoomCode(parsed.code)
    setSecretKey(keyToUse)
    setJoinKeyInput(keyToUse)
    setJoinStatus('pending')
    syncUrlRoomCode(parsed.code, keyToUse)
    setTimeout(() => {
      lobbyChannelRef.current?.sendJoinRequest({
        guestId: guestIdRef.current,
        guestName: username.trim(),
        characterId: myHero,
        key: keyToUse,
        joinedAt: Date.now(),
      })
    }, 180)
  }

  const handleRequestJoinCurrent = () => {
    if (!username.trim()) {
      setUsernameError(
        lang === 'ar' ? 'يجب كتابة اسم المستخدم أولاً قبل الدخول.' : 'Please enter your username before joining.',
      )
      return
    }
    setUsernameError(null)
    setJoinStatus('pending')
    setJoinError(null)
    lobbyChannelRef.current?.sendJoinRequest({
      guestId: guestIdRef.current,
      guestName: username.trim(),
      characterId: myHero,
      key: secretKey,
      joinedAt: Date.now(),
    })
  }

  const handleHostStartOnline = () => {
    if (!username.trim()) {
      setUsernameError(
        lang === 'ar' ? 'يجب كتابة اسم المستخدم الخاص بك قبل بدء المباراة.' : 'Please enter your username before starting.',
      )
      return
    }
    setUsernameError(null)
    const setups: PlayerSetup[] = [
      { name: username.trim(), characterId: myHero, isAI: false, isOnlineHost: true },
      ...joinedFriends.map((f) => ({
        name: f.guestName,
        characterId: f.characterId,
        isAI: false,
      })),
    ]
    // Ensure at least 2 players if host wants to start solo immediately (adds 1 AI rival)
    if (setups.length === 1) {
      const fallbackHero = APPROVED_CHARACTERS.find((c) => c.id !== myHero)?.id ?? 'iron-man'
      setups.push({
        name: lang === 'ar' ? 'منافس ذكاء اصطناعي' : 'AI Rival',
        characterId: fallbackHero,
        isAI: true,
      })
    }
    onStartGame(setups, 'online', roomCode, allowDuplicates, secretKey)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <button type="button" onClick={onBack} className="btn-ghost flex items-center gap-2 rounded-lg px-4 py-2 text-sm">
          <ArrowLeft className={`h-4 w-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          {t.backHome}
        </button>

        <div className="text-center">
          <h1 className="font-display text-2xl font-bold tracking-[0.14em] gold-text sm:text-3xl">
            {t.selectCharacters}
          </h1>
          <p className="mt-1 text-xs text-ivory-muted">{t.approvedRoster}</p>
        </div>

        <div className="flex rounded-xl border border-gold/25 bg-navy/80 p-1">
          {(['local', 'ai', 'online'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className={[
                'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
                mode === m ? 'bg-gold text-charcoal' : 'text-ivory-muted hover:text-ivory',
              ].join(' ')}
            >
              {m === 'local' && <Users className="h-3.5 w-3.5" />}
              {m === 'ai' && <Bot className="h-3.5 w-3.5" />}
              {m === 'online' && <Wifi className="h-3.5 w-3.5" />}
              {m === 'local' ? t.playLocal : m === 'ai' ? t.playAI : t.playOnline}
            </button>
          ))}
        </div>
      </div>

      {/* Live Join Notification Toast */}
      {toast && (
        <div className="fixed bottom-5 end-5 z-50 flex items-center gap-2.5 rounded-xl border border-gold/60 bg-emerald-deep/95 px-4 py-3 text-xs font-semibold text-ivory shadow-2xl backdrop-blur-md">
          <Bell className="h-4 w-4 text-gold-light" />
          <span>{toast}</span>
        </div>
      )}

      {/* ONLINE MODE: Clean Host-Only & Friend Join Private Room */}
      {mode === 'online' && (
        <div className="luxury-card mb-6 space-y-4 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-deep text-gold-light">
                <Link2 className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-ivory-muted">
                  <span>{isGuestView ? (lang === 'ar' ? 'دخول غرفة خاصة' : 'Join Private Room') : t.roomReady}</span>
                  <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-semibold text-gold-light">
                    {hasSupabaseConfig()
                      ? t.supabaseLiveMode
                      : connStatus === 'live'
                        ? lang === 'ar'
                          ? '● متصل أونلاين (P2P مباشر)'
                          : '● Live Online (Direct P2P)'
                        : connStatus === 'connecting'
                          ? lang === 'ar'
                            ? 'جاري الاتصال بالغرفة...'
                            : 'Connecting to room...'
                          : t.supabaseLocalMode}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-3">
                  <span className="font-display text-lg font-bold tracking-widest text-gold-light">{roomCode}</span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-gold/30 bg-charcoal/70 px-2 py-0.5 text-[11px] font-bold tracking-widest text-ivory">
                    <KeyRound className="h-3 w-3 text-gold" />
                    {secretKey}
                  </span>
                </div>
              </div>
            </div>

            {!isGuestView && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRoomLocked((v) => !v)}
                  className={[
                    'flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition',
                    roomLocked
                      ? 'border-spidey/60 bg-spidey/20 text-red-200'
                      : 'border-gold/30 bg-charcoal/60 text-ivory hover:border-gold/60',
                  ].join(' ')}
                >
                  {roomLocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  {roomLocked ? (lang === 'ar' ? 'مقفلة' : 'Locked') : lang === 'ar' ? 'قفل الغرفة' : 'Lock Room'}
                </button>
                <button type="button" onClick={copyCodeAndKey} className="btn-ghost flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold">
                  {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <KeyRound className="h-3.5 w-3.5 text-gold" />}
                  {copiedCode ? t.copied : lang === 'ar' ? 'نسخ الكود' : 'Copy Code'}
                </button>
                <button type="button" onClick={copyInvite} className="btn-emerald flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs">
                  {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedUrl ? t.copied : t.copyInvite}
                </button>
              </div>
            )}
          </div>

          {/* Required Username Input */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gold-light">
                {lang === 'ar' ? 'اسم المستخدم (إجباري) *' : 'Username (Required) *'}
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value)
                  if (usernameError) setUsernameError(null)
                }}
                placeholder={lang === 'ar' ? 'اكتب اسمك الذي سيظهر للاعبين...' : 'Enter your display name...'}
                className="w-full rounded-xl border border-gold/40 bg-charcoal/80 px-3.5 py-2.5 text-sm font-semibold text-ivory placeholder:text-ivory-muted/50"
              />
              {usernameError && <p className="mt-1 text-xs font-medium text-spidey">{usernameError}</p>}
            </div>

            {!isGuestView && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-ivory-muted">
                  {lang === 'ar' ? 'رابط الدعوة الخاص (أرسله لأصدقائك فقط)' : 'Private Invite URL (Send only to friends)'}
                </label>
                <input
                  type="text"
                  readOnly
                  dir="ltr"
                  value={inviteUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="w-full rounded-xl border border-gold/25 bg-charcoal/60 px-3.5 py-2.5 text-xs text-ivory/90 outline-none"
                />
              </div>
            )}
          </div>

          {/* Guest Join Button */}
          {isGuestView ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/25 bg-navy/70 p-3">
              <div className="text-xs text-ivory-muted">
                {joinStatus === 'accepted'
                  ? lang === 'ar'
                    ? '✅ تم قبول دخولك! بانتظار بدء المباراة من منشئ الغرفة.'
                    : '✅ You joined the room! Waiting for the host to start.'
                  : lang === 'ar'
                    ? 'اختر اسمك وشخصيتك ثم اضغط انضمام ليصل إشعار للمضيف.'
                    : 'Enter your username & hero, then join to notify the host.'}
              </div>
              <button type="button" onClick={handleRequestJoinCurrent} className="btn-gold rounded-xl px-5 py-2.5 text-xs uppercase tracking-wider">
                {joinStatus === 'accepted' ? (lang === 'ar' ? 'تم الانضمام ✓' : 'Joined ✓') : lang === 'ar' ? 'انضم للغرفة الآن' : 'Join Room Now'}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 border-t border-gold/15 pt-3">
              <input
                type="text"
                value={joinInput}
                onChange={(e) => {
                  setJoinInput(e.target.value)
                  if (joinError) setJoinError(null)
                }}
                placeholder={lang === 'ar' ? 'أو الصق رابط/كود غرفة صديق للانضمام' : 'Or paste a friend invite link / code'}
                className="min-w-[200px] flex-1 rounded-lg border border-gold/25 bg-charcoal/70 px-3 py-2 text-xs text-ivory placeholder:text-ivory-muted/50"
              />
              <input
                type="text"
                value={joinKeyInput}
                onChange={(e) => setJoinKeyInput(e.target.value.toUpperCase())}
                placeholder="KEY"
                className="w-28 rounded-lg border border-gold/25 bg-charcoal/70 px-3 py-2 text-xs font-bold tracking-widest text-ivory placeholder:text-ivory-muted/50"
              />
              <button type="button" onClick={handleJoinRoom} className="btn-ghost rounded-lg px-4 py-2 text-xs font-semibold">
                {t.join}
              </button>
            </div>
          )}

          {joinError && <p className="text-xs font-medium text-spidey">{joinError}</p>}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive 3D Character Spotlight */}
        <div className="luxury-card flex flex-col overflow-hidden rounded-2xl lg:col-span-5">
          <div className="relative h-[300px] w-full bg-[#09111E] sm:h-[360px]">
            <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 1.5, 3.2], fov: 38 }}>
              <color attach="background" args={['#09111E']} />
              <ambientLight intensity={0.6} />
              <directionalLight position={[3, 5, 4]} intensity={1.8} color="#FFF3D6" castShadow />
              <pointLight position={[-3, 2, -2]} intensity={1.1} color={previewDef.accentColor} />
              <Environment preset="city" />
              <HeroToken3D characterId={previewDef.id} position={[0, -0.75, 0]} scale={1.18} autoRotate />
              <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={1.0} maxPolarAngle={1.65} />
            </Canvas>

            <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between">
              <span className="rounded-full border border-gold/35 bg-charcoal/80 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-gold-light">
                {previewDef.franchise}
              </span>
              <span className="flex items-center gap-1 rounded-full border border-white/15 bg-charcoal/80 px-3 py-1 text-[10px] text-ivory-muted">
                <Sparkles className="h-3 w-3 text-gold" />
                {t.cosmeticNotice}
              </span>
            </div>
          </div>

          <div className="flex-1 p-5">
            <div className="flex items-center gap-3">
              <HeroAvatar characterId={previewDef.id} size={46} />
              <div>
                <h2 className="font-display text-2xl font-bold text-ivory">
                  {lang === 'ar' ? previewDef.nameAr : previewDef.name}
                </h2>
                <p className="text-xs text-gold-light">
                  {lang === 'ar' ? previewDef.taglineAr : previewDef.taglineEn}
                </p>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-ivory-muted/80">{t.placeholderNotice}</p>
          </div>
        </div>

        {/* Right Side: Pick ONLY your hero (Online) OR all players (Local/AI) */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          <div className="luxury-card rounded-2xl p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold text-ivory">
                {mode === 'online'
                  ? lang === 'ar'
                    ? 'اختر شخصيتك فقط'
                    : 'Choose ONLY Your Hero'
                  : `${t.playerLabel} ${activeSlot + 1} — ${selectedSlot.name}`}
              </div>
              {!isGuestView && (
                <label className="flex cursor-pointer items-center gap-2 text-xs text-ivory-muted">
                  <input
                    type="checkbox"
                    checked={allowDuplicates}
                    onChange={(e) => setAllowDuplicates(e.target.checked)}
                    className="accent-gold"
                  />
                  {t.allowDuplicates}
                </label>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {APPROVED_CHARACTERS.map((char) => {
                const isSelected =
                  mode === 'online' ? myHero === char.id : selectedSlot.characterId === char.id
                const takenByOther =
                  mode === 'online'
                    ? !isGuestView && joinedFriends.some((f) => f.characterId === char.id)
                    : visibleSlots.some((s, i) => i !== activeSlot && s.characterId === char.id)
                const disabled = takenByOther && !allowDuplicates
                return (
                  <button
                    key={char.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => pickCharacter(char.id)}
                    className={[
                      'relative flex flex-col items-center rounded-xl border p-3 text-center transition-all',
                      isSelected
                        ? 'border-gold bg-gold/15 shadow-lg shadow-gold/10'
                        : disabled
                          ? 'cursor-not-allowed border-white/5 bg-charcoal/40 opacity-40'
                          : 'border-white/10 bg-navy/70 hover:border-gold/50',
                    ].join(' ')}
                  >
                    <HeroAvatar characterId={char.id} size={52} className="mb-2 ring-2 ring-gold/40" />
                    <span className="text-xs font-bold text-ivory">
                      {lang === 'ar' ? char.nameAr : char.name}
                    </span>
                    <span className="mt-0.5 text-[10px] text-ivory-muted">{char.franchise}</span>
                    {isSelected && (
                      <span className="absolute top-1.5 end-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-charcoal">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* ONLINE: Host Waiting Room (NO choosing characters for others!) */}
          {mode === 'online' ? (
            <div className="luxury-card rounded-2xl p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-gold-light">
                  <UserCheck className="h-4 w-4" />
                  {lang === 'ar'
                    ? `لاعبو الغرفة (${1 + joinedFriends.length})`
                    : `Room Players (${1 + joinedFriends.length})`}
                </div>
                <span className="text-[11px] text-ivory-muted">
                  {lang === 'ar' ? 'لا يتم تحديد شخصيات الآخرين' : 'Each friend picks their own hero'}
                </span>
              </div>

              <div className="space-y-2">
                {/* Current User Row */}
                <div className="flex items-center justify-between rounded-xl border border-gold/45 bg-gold/10 px-3.5 py-2.5">
                  <div className="flex items-center gap-3">
                    <HeroAvatar characterId={myHero} size={36} />
                    <div>
                      <div className="text-xs font-bold text-ivory">
                        {username.trim() || (lang === 'ar' ? 'أنت (اكتب اسمك بالأعلى)' : 'You (enter username above)')}
                      </div>
                      <div className="text-[10px] text-gold-light">
                        {lang === 'ar' ? CHARACTER_MAP[myHero].nameAr : CHARACTER_MAP[myHero].name}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-md bg-gold/20 px-2 py-0.5 text-[10px] font-bold text-gold-light">
                    {isGuestView ? (lang === 'ar' ? 'ضيف' : 'Guest') : lang === 'ar' ? 'المضيف' : 'Host'}
                  </span>
                </div>

                {/* Joined Friends Rows */}
                {!isGuestView &&
                  joinedFriends.map((f) => (
                    <div
                      key={f.guestId}
                      className="flex items-center justify-between rounded-xl border border-emerald-400/30 bg-emerald-deep/40 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <HeroAvatar characterId={f.characterId} size={36} />
                        <div>
                          <div className="text-xs font-bold text-ivory">{f.guestName}</div>
                          <div className="text-[10px] text-emerald-200">
                            {lang === 'ar' ? CHARACTER_MAP[f.characterId].nameAr : CHARACTER_MAP[f.characterId].name}
                          </div>
                        </div>
                      </div>
                      <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                        {lang === 'ar' ? 'جاهز' : 'Ready'}
                      </span>
                    </div>
                  ))}
              </div>

              {!isGuestView && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[11px] text-ivory-muted">
                    {lang === 'ar'
                      ? 'عندما يكتمل العدد الذي تريده، اضغط ابدأ المباراة ليدخل الجميع معاً.'
                      : 'Once your friends join, click Start Match to launch together.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleHostStartOnline}
                    className="btn-gold rounded-xl px-7 py-3 text-sm uppercase tracking-widest"
                  >
                    {t.startMatch}
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* LOCAL / AI MULTI-PLAYER SLOTS */
            <div className="luxury-card rounded-2xl p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm font-semibold text-ivory">{t.playersCount}</div>
                <div className="flex gap-1.5">
                  {[2, 3, 4].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setPlayerCount(n)
                        if (activeSlot >= n) setActiveSlot(n - 1)
                      }}
                      className={[
                        'h-8 w-10 rounded-lg border text-xs font-bold transition',
                        playerCount === n
                          ? 'border-gold bg-gold text-charcoal'
                          : 'border-white/15 bg-charcoal/60 text-ivory hover:border-gold/40',
                      ].join(' ')}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {visibleSlots.map((slot, idx) => {
                  const def = CHARACTER_MAP[slot.characterId]
                  const isEditing = activeSlot === idx
                  return (
                    <div
                      key={idx}
                      onClick={() => setActiveSlot(idx)}
                      className={[
                        'cursor-pointer rounded-xl border p-3 transition-all',
                        isEditing ? 'border-gold bg-gold/10' : 'border-white/10 bg-navy/60 hover:border-gold/40',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <HeroAvatar characterId={slot.characterId} size={32} />
                          <input
                            type="text"
                            value={slot.name}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              setSlots((prev) =>
                                prev.map((s, i) => (i === idx ? { ...s, name: e.target.value } : s)),
                              )
                            }
                            className="w-28 rounded bg-transparent text-xs font-semibold text-ivory focus:bg-charcoal/70 focus:px-1.5"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSlots((prev) =>
                              prev.map((s, i) => (i === idx ? { ...s, isAI: !s.isAI } : s)),
                            )
                          }}
                          className={[
                            'rounded-md px-2 py-1 text-[10px] font-semibold',
                            slot.isAI ? 'bg-electric/20 text-electric' : 'bg-emerald-deep text-emerald-200',
                          ].join(' ')}
                        >
                          {slot.isAI ? t.aiBot : t.human}
                        </button>
                      </div>
                      <div className="mt-1.5 text-[10px] text-ivory-muted">
                        {lang === 'ar' ? def.nameAr : def.name} • {def.franchise}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-ivory-muted">{t.aiDifficultyNote}</p>
                <button
                  type="button"
                  onClick={() => onStartGame(visibleSlots, mode, null, allowDuplicates, null)}
                  className="btn-gold rounded-xl px-7 py-3 text-sm uppercase tracking-widest"
                >
                  {t.startMatch}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
