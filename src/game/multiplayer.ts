import type { CharacterId, ChatMessage, GameState } from './types'

/**
 * PRIVATE INVITE-ONLY REALTIME MULTIPLAYER & CHAT ADAPTER
 *
 * Dual-transport architecture (zero accounts / zero setup required):
 *  1. PeerJS (WebRTC over public PeerServer) -> REAL cross-device internet rooms
 *     connecting phones, PCs, and different browsers via ?room=CITY-XXXX&key=YYYY.
 *  2. BroadcastChannel -> instant local fallback across tabs on the same browser.
 *
 * Also remains Supabase-ready when VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are added.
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

/* -------------------------------------------------------------------------- */
/* Lightweight Runtime Loader for PeerJS (zero lockfile risk on GitHub Pages) */
/* -------------------------------------------------------------------------- */
type PeerConn = {
  open: boolean
  send: (data: unknown) => void
  on: (event: string, cb: (arg?: unknown) => void) => void
  close: () => void
}
type PeerInstance = {
  on: (event: string, cb: (arg?: unknown) => void) => void
  connect: (id: string, opts?: { reliable?: boolean }) => PeerConn
  destroy: () => void
}
type PeerCtor = new (id?: string, opts?: Record<string, unknown>) => PeerInstance

declare global {
  interface Window {
    Peer?: PeerCtor
  }
}

let peerLoadPromise: Promise<PeerCtor | null> | null = null
function loadPeerJS(): Promise<PeerCtor | null> {
  if (typeof window === 'undefined') return Promise.resolve(null)
  if (window.Peer) return Promise.resolve(window.Peer)
  if (peerLoadPromise) return peerLoadPromise

  peerLoadPromise = new Promise((resolve) => {
    const script = document.createElement('script')
    script.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'
    script.async = true
    script.onload = () => resolve(window.Peer ?? null)
    script.onerror = () => resolve(null)
    document.head.appendChild(script)
  })
  return peerLoadPromise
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
  private peer: PeerInstance | null = null
  private hostConn: PeerConn | null = null
  private guestConns: PeerConn[] = []
  private pendingPackets: ChannelPacket[] = []
  private disposed = false

  private onChat: (msg: ChatMessage) => void
  private onState?: (state: GameState) => void
  private onSyncRequest?: () => void
  private onJoinRequest?: (req: JoinRequestPayload) => void
  private onJoinResponse?: (res: JoinResponsePayload) => void
  private onStatus?: (status: 'connecting' | 'live' | 'local') => void

  constructor(
    public roomCode: string,
    onChat: (msg: ChatMessage) => void,
    onState?: (state: GameState) => void,
    onSyncRequest?: () => void,
    onJoinRequest?: (req: JoinRequestPayload) => void,
    onJoinResponse?: (res: JoinResponsePayload) => void,
    private isHost = true,
    onStatus?: (status: 'connecting' | 'live' | 'local') => void,
  ) {
    const clean = normalizeRoomCode(roomCode)
    this.roomCode = clean
    this.onChat = onChat
    this.onState = onState
    this.onSyncRequest = onSyncRequest
    this.onJoinRequest = onJoinRequest
    this.onJoinResponse = onJoinResponse
    this.onStatus = onStatus

    // 1. Always open instant same-browser BroadcastChannel
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window && clean) {
      this.bc = new BroadcastChannel(`superhero-city:${clean}`)
      this.bc.onmessage = (ev: MessageEvent<ChannelPacket>) => {
        if (ev.data) this.handlePacket(ev.data, true)
      }
    }

    // 2. Also open real cross-device WebRTC / PeerJS connection
    if (clean) {
      this.initPeer(clean)
    }
  }

  private hostPeerId(cleanCode: string) {
    return `superhero-city-room-${cleanCode.toLowerCase().replace(/[^a-z0-9-]/g, '')}`
  }

  private async initPeer(cleanCode: string) {
    this.onStatus?.('connecting')
    const PeerCtor = await loadPeerJS()
    if (this.disposed || !PeerCtor) {
      this.onStatus?.('local')
      return
    }

    try {
      const targetHostId = this.hostPeerId(cleanCode)
      const peer = this.isHost
        ? new PeerCtor(targetHostId, { debug: 0 })
        : new PeerCtor(undefined, { debug: 0 })

      this.peer = peer

      peer.on('open', () => {
        if (this.disposed) return
        if (this.isHost) {
          this.onStatus?.('live')
        } else {
          // Guest dials the host room directly over WebRTC
          const conn = peer.connect(targetHostId, { reliable: true })
          this.hostConn = conn
          conn.on('open', () => {
            if (this.disposed) return
            this.onStatus?.('live')
            this.flushPending()
            conn.send({ type: 'sync-request' } satisfies ChannelPacket)
          })
          conn.on('data', (raw) => {
            if (raw && typeof raw === 'object') {
              this.handlePacket(raw as ChannelPacket, false)
            }
          })
          conn.on('error', () => {
            if (!this.disposed) this.onStatus?.('local')
          })
        }
      })

      peer.on('connection', (rawConn) => {
        const conn = rawConn as PeerConn
        this.guestConns.push(conn)
        conn.on('data', (raw) => {
          if (raw && typeof raw === 'object') {
            const pkt = raw as ChannelPacket
            this.handlePacket(pkt, false)
            // Host relays chat & state to all other connected guests
            if (this.isHost && (pkt.type === 'chat' || pkt.type === 'state')) {
              this.guestConns.forEach((other) => {
                if (other !== conn && other.open) other.send(pkt)
              })
            }
          }
        })
        conn.on('close', () => {
          this.guestConns = this.guestConns.filter((c) => c !== conn)
        })
      })

      peer.on('error', () => {
        if (!this.disposed) this.onStatus?.('local')
      })
    } catch {
      this.onStatus?.('local')
    }
  }

  private flushPending() {
    while (this.pendingPackets.length > 0) {
      const pkt = this.pendingPackets.shift()!
      if (this.hostConn?.open) this.hostConn.send(pkt)
    }
  }

  private handlePacket(pkt: ChannelPacket, _fromLocal: boolean) {
    if (pkt.type === 'chat') this.onChat(pkt.payload)
    if (pkt.type === 'state' && this.onState) this.onState(pkt.payload)
    if (pkt.type === 'sync-request' && this.onSyncRequest) this.onSyncRequest()
    if (pkt.type === 'join-request' && this.onJoinRequest) this.onJoinRequest(pkt.payload)
    if (pkt.type === 'join-response' && this.onJoinResponse) this.onJoinResponse(pkt.payload)
  }

  private emit(pkt: ChannelPacket) {
    // Send over same-browser BroadcastChannel
    this.bc?.postMessage(pkt)

    // Send over cross-device WebRTC / PeerJS
    if (this.isHost) {
      this.guestConns.forEach((c) => {
        if (c.open) c.send(pkt)
      })
    } else if (this.hostConn?.open) {
      this.hostConn.send(pkt)
    } else {
      this.pendingPackets.push(pkt)
    }
  }

  sendChat(msg: ChatMessage) {
    this.emit({ type: 'chat', payload: msg })
  }

  broadcastState(state: GameState) {
    this.emit({ type: 'state', payload: state })
  }

  requestSync() {
    this.emit({ type: 'sync-request' })
  }

  sendJoinRequest(payload: JoinRequestPayload) {
    this.emit({ type: 'join-request', payload })
  }

  sendJoinResponse(payload: JoinResponsePayload) {
    this.emit({ type: 'join-response', payload })
  }

  close() {
    this.disposed = true
    this.bc?.close()
    this.bc = null
    this.hostConn?.close()
    this.hostConn = null
    this.guestConns.forEach((c) => c.close())
    this.guestConns = []
    this.peer?.destroy()
    this.peer = null
  }
}
