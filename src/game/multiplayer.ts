import type { CharacterId, ChatMessage, GameState } from './types'

/**
 * SUPABASE-READY PRIVATE INVITE-ONLY MULTIPLAYER & CHAT ADAPTER
 *
 * Every online room has:
 *   - A unique room code: e.g. CITY-A7K2
 *   - A private secret invite key: e.g. 9F3X8Q2M
 *   - Full invite link: ?room=CITY-A7K2&key=9F3X8Q2M
 *
 * Guests without the matching secret key cannot join a locked/private room.
 * Hosts receive a live join notification whenever an invited friend enters.
 */

export function hasSupabaseConfig(): boolean {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)
}

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').trim()
}

export function normalizeInviteKey(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').trim()
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let suffix = ''
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)]
  }
  return `CITY-${suffix}`
}

export function generateSecretKey(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let key = ''
  const arr = new Uint8Array(8)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr)
    for (let i = 0; i < 8; i++) key += chars[arr[i] % chars.length]
  } else {
    for (let i = 0; i < 8; i++) key += chars[Math.floor(Math.random() * chars.length)]
  }
  return key
}

export function extractRoomInvite(input: string): { code: string; key: string | null } {
  const trimmed = input.trim()
  if (!trimmed) return { code: '', key: null }
  try {
    if (trimmed.includes('://') || trimmed.includes('?room=')) {
      const parsed = new URL(trimmed.includes('://') ? trimmed : `https://local.host/${trimmed}`)
      const paramCode = parsed.searchParams.get('room')
      const paramKey = parsed.searchParams.get('key')
      if (paramCode) {
        return {
          code: normalizeRoomCode(paramCode),
          key: paramKey ? normalizeInviteKey(paramKey) : null,
        }
      }
    }
  } catch {
    // Fall through to plain code
  }
  return { code: normalizeRoomCode(trimmed), key: null }
}

export function getInviteUrl(roomCode: string, secretKey?: string | null): string {
  const cleanCode = normalizeRoomCode(roomCode)
  if (typeof window === 'undefined' || !cleanCode) return ''
  const url = new URL(window.location.origin + window.location.pathname)
  url.searchParams.set('room', cleanCode)
  if (secretKey) {
    url.searchParams.set('key', normalizeInviteKey(secretKey))
  }
  return url.toString()
}

export function syncUrlRoomCode(roomCode: string | null, secretKey?: string | null) {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  if (roomCode) {
    url.searchParams.set('room', normalizeRoomCode(roomCode))
    if (secretKey) url.searchParams.set('key', normalizeInviteKey(secretKey))
    else url.searchParams.delete('key')
  } else {
    url.searchParams.delete('room')
    url.searchParams.delete('key')
  }
  window.history.replaceState({}, '', url.toString())
}

export function getRoomCodeFromUrl(): string | null {
  if (typeof window === 'undefined') return null
  const params = new URLSearchParams(window.location.search)
  const raw = params.get('room')
  const clean = raw ? normalizeRoomCode(raw) : ''
  return clean || null
}

export function getInviteKeyFromUrl(): string | null {
  if (typeof window === 'undefined') return null
  const params = new URLSearchParams(window.location.search)
  const raw = params.get('key')
  const clean = raw ? normalizeInviteKey(raw) : ''
  return clean || null
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (!text) return false
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Legacy fallback
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.left = '-9999px'
    ta.style.top = '0'
    ta.setAttribute('readonly', '')
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

export interface JoinRequestPayload {
  guestId: string
  guestName: string
  characterId: CharacterId
  key: string | null
  joinedAt: number
}

export interface JoinResponsePayload {
  guestId: string
  accepted: boolean
  reason?: 'invalid-key' | 'room-locked'
}

type ChannelPacket =
  | { type: 'chat'; payload: ChatMessage }
  | { type: 'state'; payload: GameState }
  | { type: 'sync-request' }
  | { type: 'join-request'; payload: JoinRequestPayload }
  | { type: 'join-response'; payload: JoinResponsePayload }

export class RoomChannel {
  private bc: BroadcastChannel | null = null
  private onChat: (msg: ChatMessage) => void
  private onState?: (state: GameState) => void
  private onSyncRequest?: () => void
  private onJoinRequest?: (req: JoinRequestPayload) => void
  private onJoinResponse?: (res: JoinResponsePayload) => void

  constructor(
    public roomCode: string,
    onChat: (msg: ChatMessage) => void,
    onState?: (state: GameState) => void,
    onSyncRequest?: () => void,
    onJoinRequest?: (req: JoinRequestPayload) => void,
    onJoinResponse?: (res: JoinResponsePayload) => void,
  ) {
    const clean = normalizeRoomCode(roomCode)
    this.roomCode = clean
    this.onChat = onChat
    this.onState = onState
    this.onSyncRequest = onSyncRequest
    this.onJoinRequest = onJoinRequest
    this.onJoinResponse = onJoinResponse
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window && clean) {
      this.bc = new BroadcastChannel(`superhero-city:${clean}`)
      this.bc.onmessage = (ev: MessageEvent<ChannelPacket>) => {
        if (!ev.data) return
        if (ev.data.type === 'chat') this.onChat(ev.data.payload)
        if (ev.data.type === 'state' && this.onState) this.onState(ev.data.payload)
        if (ev.data.type === 'sync-request' && this.onSyncRequest) this.onSyncRequest()
        if (ev.data.type === 'join-request' && this.onJoinRequest) this.onJoinRequest(ev.data.payload)
        if (ev.data.type === 'join-response' && this.onJoinResponse) this.onJoinResponse(ev.data.payload)
      }
    }
  }

  sendChat(msg: ChatMessage) {
    this.bc?.postMessage({ type: 'chat', payload: msg } satisfies ChannelPacket)
  }

  broadcastState(state: GameState) {
    this.bc?.postMessage({ type: 'state', payload: state } satisfies ChannelPacket)
  }

  requestSync() {
    this.bc?.postMessage({ type: 'sync-request' } satisfies ChannelPacket)
  }

  sendJoinRequest(payload: JoinRequestPayload) {
    this.bc?.postMessage({ type: 'join-request', payload } satisfies ChannelPacket)
  }

  sendJoinResponse(payload: JoinResponsePayload) {
    this.bc?.postMessage({ type: 'join-response', payload } satisfies ChannelPacket)
  }

  close() {
    this.bc?.close()
    this.bc = null
  }
}
