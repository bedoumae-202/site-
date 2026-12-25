import { Check, Copy, MessageSquare, Send } from 'lucide-react'
import { useState } from 'react'
import { CHARACTER_MAP } from '../characters'
import { TRANSLATIONS } from '../i18n'
import { copyTextSafely, getInviteUrl, hasSupabaseConfig } from '../multiplayer'
import type { ChatMessage, Lang } from '../types'

interface ChatPanelProps {
  lang: Lang
  roomCode: string | null
  messages: ChatMessage[]
  onSend: (text: string) => void
}

export default function ChatPanel({ lang, roomCode, messages, onSend }: ChatPanelProps) {
  const t = TRANSLATIONS[lang]
  const [draft, setDraft] = useState('')
  const [copied, setCopied] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.trim()) return
    onSend(draft.trim())
    setDraft('')
  }

  const copyLink = async () => {
    if (!roomCode) return
    const ok = await copyTextSafely(getInviteUrl(roomCode))
    setCopied(ok)
    if (ok) {
      setTimeout(() => setCopied(false), 1600)
    }
  }

  return (
    <div className="luxury-card flex h-[320px] flex-col rounded-2xl p-3">
      <div className="mb-2 flex items-center justify-between gap-2 border-b border-gold/15 pb-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-gold" />
          <div>
            <div className="text-xs font-bold text-ivory">{t.chatTitle}</div>
            <div className="text-[10px] text-ivory-muted">
              {hasSupabaseConfig() ? t.supabaseLiveMode : t.supabaseLocalMode}
            </div>
          </div>
        </div>
        {roomCode && (
          <button
            type="button"
            onClick={copyLink}
            className="btn-ghost flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
            {roomCode}
          </button>
        )}
      </div>

      <div className="thin-scroll flex-1 space-y-2 overflow-y-auto pe-1">
        {messages.map((m) => {
          const ch = m.characterId ? CHARACTER_MAP[m.characterId] : null
          return (
            <div key={m.id} className="rounded-lg bg-charcoal/50 px-2.5 py-1.5 text-xs">
              <div className="flex items-center gap-1.5">
                {ch && (
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: ch.primaryColor }}
                  />
                )}
                <span className="font-semibold text-gold-light">{m.senderName}</span>
              </div>
              <p className="mt-0.5 text-ivory/90">{m.text}</p>
            </div>
          )
        })}
      </div>

      <form onSubmit={handleSubmit} className="mt-2 flex gap-1.5">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.typeMessage}
          className="flex-1 rounded-lg border border-gold/25 bg-charcoal/80 px-3 py-1.5 text-xs text-ivory placeholder:text-ivory-muted/50"
        />
        <button type="submit" className="btn-gold flex items-center justify-center rounded-lg px-3 py-1.5">
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  )
}
