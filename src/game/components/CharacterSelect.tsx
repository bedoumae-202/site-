import { Environment, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { ArrowLeft, Bell, Bot, Check, Copy, KeyRound, Link2, Lock, Sparkles, Unlock, Users, Wifi } from 'lucide-react'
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
  const [toast, setToast] = useState<string | null>(null)
  const guestIdRef = useRef(`g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`)
  const lobbyChannelRef = useRef<RoomChannel | null>(null)
  const secretKeyRef = useRef(secretKey)
  secretKeyRef.current = secretKey
  const roomLockedRef = useRef(roomLocked)
  roomLockedRef.current = roomLocked

  const inviteUrl = getInviteUrl(roomCode, secretKey)

  useEffect(() => {
    if (mode === 'online') {
      syncUrlRoomCode(roomCode, secretKey)
    } else {
      syncUrlRoomCode(null)
    }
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
        // Verify private invite key & lock status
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
          const updated = [...prev, req]
          // Automatically place newly joined friend into next open player slot
          setSlots((old) =>
            old.map((s, idx) =>
              idx === Math.min(updated.length, 3)
                ? { ...s, name: req.guestName, characterId: req.characterId, isAI: false }
                : s,
            ),
          )
          setPlayerCount((cnt) => Math.max(cnt, Math.min(updated.length + 1, 4)))
          return updated
        })
        showNotification(
          lang === 'ar'
            ? `انضم ${req.guestName} إلى الغرفة الخاصة عبر رابط الدعوة!`
            : `${req.guestName} joined your private room via invite link!`,
        )
      },
      (res) => {
        if (!isGuestView || res.guestId !== guestIdRef.current) return
        if (res.accepted) {
          setJoinStatus('accepted')
          setJoinError(null)
          showNotification(
            lang === 'ar'
              ? 'تم قبول دخولك! بانتظار بدء المباراة من منشئ الغرفة.'
              : 'Joined! Waiting for the host to start the match.',
          )
        } else {
          setJoinStatus('rejected')
          setJoinError(
            res.reason === 'room-locked'
              ? lang === 'ar'
                ? 'تم قفل هذه الغرفة من قِبل المنشئ.'
                : 'This room has been locked by the host.'
              : lang === 'ar'
                ? 'رمز الدعوة السري غير صحيح.'
                : 'Invalid private invite key.',
          )
        }
      },
    )
    lobbyChannelRef.current = ch
    return () => {
      ch.close()
      lobbyChannelRef.current = null
    }
  }, [mode, roomCode, isGuestView, lang])

  const [slots, setSlots] = useState<PlayerSetup[]>([
    { name: lang === 'ar' ? 'البطل 1' : 'Hero 1', characterId: 'spider-man', isAI: false, isOnlineHost: true },
    { name: lang === 'ar' ? 'البطل 2' : 'Hero 2', characterId: 'iron-man', isAI: initialMode === 'ai' },
    { name: lang === 'ar' ? 'البطل 3' : 'Hero 3', characterId: 'wonder-woman', isAI: initialMode === 'ai' },
    { name: lang === 'ar' ? 'البطل 4' : 'Hero 4', characterId: 'batwoman', isAI: initialMode === 'ai' },
  ])

  const visibleSlots = slots.slice(0, playerCount)
  const selectedSlot = visibleSlots[activeSlot] ?? visibleSlots[0]
  const previewDef = CHARACTER_MAP[selectedSlot.characterId]

  const switchMode = (m: 'local' | 'ai' | 'online') => {
    setMode(m)
    setSlots((prev) =>
      prev.map((s, idx) => ({
        ...s,
        isAI: m === 'ai' ? idx > 0 : false,
      })),
    )
  }

  const pickCharacter = (charId: CharacterId) => {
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
    const parsed = extractRoomInvite(joinInput)
    const keyToUse = parsed.key || joinKeyInput.trim().toUpperCase()
    if (!parsed.code || parsed.code.length < 4) {
      setJoinError(
        lang === 'ar'
          ? 'يرجى إدخال رمز غرفة صحيح أو رابط دعوة صالح.'
          : 'Please enter a valid room code or invite link.',
      )
      return
    }
    if (!keyToUse) {
      setJoinError(
        lang === 'ar'
          ? 'هذه الغرفة خاصة — أدخل المفتاح السري (KEY) الموجود مع الرابط.'
          : 'This room is private — please enter the secret invite key.',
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
        guestName: selectedSlot.name,
        characterId: selectedSlot.characterId,
        key: keyToUse,
        joinedAt: Date.now(),
      })
    }, 150)
  }

  const handleRequestJoinCurrent = () => {
    setJoinStatus('pending')
    setJoinError(null)
    lobbyChannelRef.current?.sendJoinRequest({
      guestId: guestIdRef.current,
      guestName: selectedSlot.name,
      characterId: selectedSlot.characterId,
      key: secretKey,
      joinedAt: Date.now(),
    })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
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

      {/* Online Private Invite-Only Room Panel */}
      {mode === 'online' && (
        <div className="luxury-card mb-6 space-y-4 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-deep text-gold-light">
                <Link2 className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-ivory-muted">
                  <span>{isGuestView ? (lang === 'ar' ? 'انضمام لغرفة خاصة' : 'Joining Private Room') : t.roomReady}</span>
                  <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-semibold text-gold-light">
                    {hasSupabaseConfig() ? t.supabaseLiveMode : t.supabaseLocalMode}
                  </span>
                  <span className="rounded-full bg-emerald-deep px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                    {lang === 'ar' ? 'بالدعوة فقط' : 'Invite Only'}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-3">
                  <span className="font-display text-lg font-bold tracking-widest text-gold-light">
                    {roomCode}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-gold/30 bg-charcoal/70 px-2 py-0.5 text-[11px] font-bold tracking-widest text-ivory">
                    <KeyRound className="h-3 w-3 text-gold" />
                    {secretKey}
                  </span>
                </div>
              </div>
            </div>

            {!isGuestView ? (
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
                  {roomLocked
                    ? lang === 'ar'
                      ? 'الغرفة مقفلة'
                      : 'Room Locked'
                    : lang === 'ar'
                      ? 'قفل الغرفة'
                      : 'Lock Room'}
                </button>
                <button
                  type="button"
                  onClick={copyCodeAndKey}
                  className="btn-ghost flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold"
                >
                  {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <KeyRound className="h-3.5 w-3.5 text-gold" />}
                  {copiedCode ? t.copied : lang === 'ar' ? 'نسخ الكود' : 'Copy Code'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextCode = generateRoomCode()
                    const nextKey = generateSecretKey()
                    setRoomCode(nextCode)
                    setSecretKey(nextKey)
                    setJoinInput(nextCode)
                    setJoinKeyInput(nextKey)
                    setJoinedFriends([])
                    setRoomLocked(false)
                    setJoinError(null)
                  }}
                  className="btn-ghost rounded-lg px-3 py-2 text-xs font-semibold"
                >
                  {t.createRoom}
                </button>
                <button
                  type="button"
                  onClick={copyInvite}
                  className="btn-emerald flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs"
                >
                  {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedUrl ? t.copied : t.copyInvite}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleRequestJoinCurrent}
                className="btn-gold rounded-lg px-4 py-2 text-xs uppercase tracking-wider"
              >
                {joinStatus === 'accepted'
                  ? lang === 'ar'
                    ? 'تم الانضمام ✓'
                    : 'Joined ✓'
                  : lang === 'ar'
                    ? 'إرسال إشعار دخول للمنشئ'
                    : 'Join Host Room'}
              </button>
            )}
          </div>

          {/* Join another room by code/key OR full link */}
          {!isGuestView && (
            <div className="flex flex-wrap items-center gap-2 border-t border-gold/15 pt-3">
              <input
                type="text"
                value={joinInput}
                onChange={(e) => {
                  setJoinInput(e.target.value)
                  if (joinError) setJoinError(null)
                }}
                placeholder={lang === 'ar' ? 'رمز الغرفة أو رابط الدعوة الكامل' : 'Room code or full invite link'}
                className="flex-1 min-w-[200px] rounded-lg border border-gold/30 bg-charcoal/80 px-3 py-2 text-xs font-semibold tracking-wider text-ivory placeholder:text-ivory-muted/50"
              />
              <input
                type="text"
                value={joinKeyInput}
                onChange={(e) => setJoinKeyInput(e.target.value.toUpperCase())}
                placeholder={lang === 'ar' ? 'المفتاح السري (KEY)' : 'Secret KEY'}
                className="w-36 rounded-lg border border-gold/30 bg-charcoal/80 px-3 py-2 text-xs font-semibold tracking-wider text-ivory placeholder:text-ivory-muted/50"
              />
              <button type="button" onClick={handleJoinRoom} className="btn-ghost rounded-lg px-4 py-2 text-xs font-semibold">
                {t.join}
              </button>
            </div>
          )}

          {joinError && <p className="text-xs font-medium text-spidey">{joinError}</p>}

          {/* Always-visible private invite URL */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gold/20 bg-charcoal/60 px-3 py-2">
            <span className="text-[11px] font-semibold text-gold-light">
              {lang === 'ar' ? 'رابط الدعوة الخاص:' : 'Private Invite URL:'}
            </span>
            <input
              type="text"
              readOnly
              dir="ltr"
              value={inviteUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 bg-transparent text-[11px] text-ivory/90 outline-none"
            />
          </div>

          {/* Host Live Notification List of Joined Friends */}
          {!isGuestView && (
            <div className="rounded-xl border border-emerald-400/20 bg-navy/60 p-3">
              <div className="mb-1.5 flex items-center gap-2 text-xs font-bold text-gold-light">
                <Bell className="h-3.5 w-3.5" />
                {lang === 'ar'
                  ? `الأصدقاء المنضمون عبر الرابط (${joinedFriends.length})`
                  : `Friends Joined via Invite (${joinedFriends.length})`}
              </div>
              {joinedFriends.length === 0 ? (
                <p className="text-[11px] text-ivory-muted">
                  {lang === 'ar'
                    ? 'بانتظار دخول الأصدقاء... سيصلك إشعار فوري هنا كلما دخل صديق باستخدام الرابط السري.'
                    : 'Waiting for invited friends... You will get an instant notification here every time someone joins.'}
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {joinedFriends.map((f) => {
                    const ch = CHARACTER_MAP[f.characterId]
                    return (
                      <span
                        key={f.guestId}
                        className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-emerald-deep/70 px-3 py-1 text-[11px] font-semibold text-ivory"
                      >
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: ch.primaryColor }} />
                        {f.guestName} ({lang === 'ar' ? ch.nameAr : ch.name})
                      </span>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {!hasSupabaseConfig() && (
            <p className="text-[11px] text-ivory-muted">
              {lang === 'ar'
                ? 'ملاحظة: نظام المفتاح السري وإشعارات الدخول يعمل فوراً بين تبويبات المتصفح. للربط بين أجهزة وهواتف مختلفة عبر الإنترنت يلزم إضافة مفاتيح Supabase واستضافة عامة.'
                : 'Note: Private key verification and join notifications work immediately across browser tabs. Cross-device internet play requires Supabase credentials and public hosting.'}
            </p>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive 3D Character Spotlight */}
        <div className="luxury-card flex flex-col overflow-hidden rounded-2xl lg:col-span-5">
          <div className="relative h-[320px] w-full bg-[#09111E] sm:h-[380px]">
            <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 1.5, 3.2], fov: 38 }}>
              <color attach="background" args={['#09111E']} />
              <ambientLight intensity={0.55} />
              <directionalLight position={[3, 5, 4]} intensity={1.7} color="#FFF3D6" castShadow />
              <pointLight position={[-3, 2, -2]} intensity={1.0} color={previewDef.accentColor} />
              <Environment preset="city" />
              <HeroToken3D characterId={previewDef.id} position={[0, -0.75, 0]} scale={1.15} autoRotate />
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
            <h2 className="font-display text-2xl font-bold text-ivory">
              {lang === 'ar' ? previewDef.nameAr : previewDef.name}
            </h2>
            <p className="mt-1 text-sm text-gold-light">
              {lang === 'ar' ? previewDef.taglineAr : previewDef.taglineEn}
            </p>
            <div className="mt-3 rounded-xl border border-gold/20 bg-charcoal/50 p-3 text-xs text-ivory-muted">
              <span className="font-semibold text-ivory">{lang === 'ar' ? 'تأثير بصري حصري: ' : 'Cosmetic Effect: '}</span>
              {lang === 'ar' ? previewDef.effectLabelAr : previewDef.effectLabelEn}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-ivory-muted/75">{t.placeholderNotice}</p>
          </div>
        </div>

        {/* Right Side: Approved 5 Characters + Player Slots */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          {/* 5 Official Character Cards */}
          <div className="luxury-card rounded-2xl p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold text-ivory">
                {t.playerLabel} {activeSlot + 1} — {selectedSlot.name}
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-ivory-muted">
                <input
                  type="checkbox"
                  checked={allowDuplicates}
                  onChange={(e) => setAllowDuplicates(e.target.checked)}
                  className="accent-gold"
                />
                {t.allowDuplicates}
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {APPROVED_CHARACTERS.map((char) => {
                const isSelectedByActive = selectedSlot.characterId === char.id
                const takenByOther = visibleSlots.some((s, i) => i !== activeSlot && s.characterId === char.id)
                const disabled = takenByOther && !allowDuplicates
                return (
                  <button
                    key={char.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => pickCharacter(char.id)}
                    className={[
                      'relative flex flex-col items-center rounded-xl border p-3 text-center transition-all',
                      isSelectedByActive
                        ? 'border-gold bg-gold/15 shadow-lg shadow-gold/10'
                        : disabled
                          ? 'cursor-not-allowed border-white/5 bg-charcoal/40 opacity-40'
                          : 'border-white/10 bg-navy/70 hover:border-gold/50',
                    ].join(' ')}
                  >
                    <span
                      className="mb-2 flex h-12 w-12 items-center justify-center rounded-full border-2 border-gold/50 text-lg font-bold text-white shadow-inner"
                      style={{ backgroundColor: char.primaryColor }}
                    >
                      {char.name.charAt(0)}
                    </span>
                    <span className="text-xs font-bold text-ivory">
                      {lang === 'ar' ? char.nameAr : char.name}
                    </span>
                    <span className="mt-0.5 text-[10px] text-ivory-muted">{char.franchise}</span>
                    {isSelectedByActive && (
                      <span className="absolute top-1.5 end-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-charcoal">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Player Slots Configuration */}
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
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: def.primaryColor }}
                        >
                          {def.name.charAt(0)}
                        </span>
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
                          slot.isAI
                            ? 'bg-electric/20 text-electric'
                            : 'bg-emerald-deep text-emerald-200',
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
                onClick={() =>
                  onStartGame(
                    visibleSlots,
                    mode,
                    mode === 'online' ? roomCode : null,
                    allowDuplicates,
                    mode === 'online' ? secretKey : null,
                  )
                }
                className="btn-gold rounded-xl px-7 py-3 text-sm uppercase tracking-widest"
              >
                {t.startMatch}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
