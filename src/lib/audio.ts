// Original, procedurally generated sound — no third-party recordings.
// Music: the public-domain türkü "Üsküdar'a Gider İken" played on synthesized oud, kanun, bass and darbuka.

type Listener = (s: AudioState) => void
export type AudioState = { ready: boolean; muted: boolean; volume: number; playing: boolean }

const HIJAZ = [146.83, 155.56, 185.0, 196.0, 220.0, 233.08, 261.63, 293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33] // used for sfx flourishes

class AudioEngine {
  private ctx: AudioContext | null = null
  private master!: GainNode
  private music!: GainNode
  private sfx!: GainNode
  private amb!: GainNode
  private reverb!: ConvolverNode
  private timer: number | null = null
  private nextTime = 0
  private step = 0
  private pluckCache = new Map<string, AudioBuffer>()
  private noiseBuf: AudioBuffer | null = null
  private listeners = new Set<Listener>()
  state: AudioState = { ready: false, muted: false, volume: 0.7, playing: false }

  subscribe(fn: Listener) {
    this.listeners.add(fn)
    fn(this.state)
    return () => void this.listeners.delete(fn)
  }
  private emit(patch: Partial<AudioState>) {
    this.state = { ...this.state, ...patch }
    this.listeners.forEach((l) => l(this.state))
  }

  /** Must be called from a user gesture. */
  init() {
    if (this.ctx) {
      void this.ctx.resume()
      return
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    const ctx = new AC()
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = this.state.muted ? 0 : this.state.volume
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -16
    this.master.connect(comp).connect(ctx.destination)

    this.reverb = ctx.createConvolver()
    this.reverb.buffer = this.impulse(2.6)
    const wet = ctx.createGain()
    wet.gain.value = 0.35
    this.reverb.connect(wet).connect(this.master)

    this.music = ctx.createGain()
    this.music.gain.value = 0.55
    this.music.connect(this.master)
    this.music.connect(this.reverb)
    this.sfx = ctx.createGain()
    this.sfx.gain.value = 0.8
    this.sfx.connect(this.master)
    this.sfx.connect(this.reverb)
    this.amb = ctx.createGain()
    this.amb.gain.value = 0
    this.amb.connect(this.master)
    this.emit({ ready: true })
  }

  setVolume(v: number) {
    this.emit({ volume: v, muted: v === 0 ? true : false })
    this.applyGain()
  }
  toggleMute() {
    if (!this.ctx) this.init()
    const muted = !this.state.muted
    this.emit({ muted })
    this.applyGain()
    if (!muted && !this.state.playing) this.startMusic()
  }
  private applyGain() {
    if (!this.ctx) return
    const target = this.state.muted ? 0 : this.state.volume
    this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15)
  }

  // ---------- buffers ----------
  private impulse(seconds: number) {
    const ctx = this.ctx!
    const len = Math.floor(ctx.sampleRate * seconds)
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2)
    }
    return buf
  }
  private noise() {
    if (this.noiseBuf) return this.noiseBuf
    const ctx = this.ctx!
    const len = ctx.sampleRate * 3
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      last = (last + 0.04 * w) / 1.04 // brown-ish
      d[i] = w * 0.5 + last * 6
    }
    this.noiseBuf = buf
    return buf
  }
  /** Karplus–Strong plucked string, rendered once per pitch. */
  private pluckBuffer(freq: number, bright: number) {
    const key = `${freq}-${bright}`
    const hit = this.pluckCache.get(key)
    if (hit) return hit
    const ctx = this.ctx!
    const sr = ctx.sampleRate
    const len = Math.floor(sr * 2.2)
    const buf = ctx.createBuffer(1, len, sr)
    const d = buf.getChannelData(0)
    const period = Math.round(sr / freq)
    const ring = new Float32Array(period)
    for (let i = 0; i < period; i++) ring[i] = Math.random() * 2 - 1
    let idx = 0
    for (let i = 0; i < len; i++) {
      const next = (idx + 1) % period
      const v = bright * ring[idx] + (1 - bright) * 0.5 * (ring[idx] + ring[next])
      ring[idx] = v * 0.996
      d[i] = v
      idx = next
    }
    this.pluckCache.set(key, buf)
    return buf
  }

  // ---------- instruments ----------
  private pluck(freq: number, t: number, gain: number, bright = 0.08, pan = 0) {
    const ctx = this.ctx!
    const src = ctx.createBufferSource()
    src.buffer = this.pluckBuffer(freq, bright)
    const g = ctx.createGain()
    g.gain.setValueAtTime(gain, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2)
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 2600
    const p = ctx.createStereoPanner()
    p.pan.value = pan
    src.connect(lp).connect(g).connect(p).connect(this.music)
    src.start(t)
    src.stop(t + 2.1)
  }
  private ney(freq: number, t: number, dur: number) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    o.type = 'sine'
    o.frequency.value = freq
    const vib = ctx.createOscillator()
    vib.frequency.value = 5
    const vg = ctx.createGain()
    vg.gain.value = freq * 0.006
    vib.connect(vg).connect(o.frequency)
    const breath = ctx.createBufferSource()
    breath.buffer = this.noise()
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = freq * 2
    bp.Q.value = 3
    const bg = ctx.createGain()
    bg.gain.value = 0.05
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.07, t + dur * 0.35)
    g.gain.linearRampToValueAtTime(0, t + dur)
    o.connect(g)
    breath.connect(bp).connect(bg).connect(g)
    g.connect(this.music)
    ;[o, vib, breath].forEach((n) => {
      n.start(t)
      n.stop(t + dur + 0.05)
    })
  }
  private drum(t: number, low: boolean) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    o.frequency.setValueAtTime(low ? 90 : 180, t)
    o.frequency.exponentialRampToValueAtTime(low ? 48 : 110, t + 0.18)
    const g = ctx.createGain()
    g.gain.setValueAtTime(low ? 0.22 : 0.07, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + (low ? 0.35 : 0.12))
    o.connect(g).connect(this.music)
    o.start(t)
    o.stop(t + 0.4)
  }

  // "Üsküdar'a Gider İken (Kâtibim)" — 19th-century Turkish türkü, public domain.
  // Transcribed from the CC0 LilyPond score on Wikimedia Commons (File:Katibim.svg). [midi, sixteenths]; 0 = rest.
  private song(): [number, number][] {
    const o = (...n: number[]) => n.map((m) => [m, 1] as [number, number])
    const I1 = o(74, 75, 74, 72, 70, 69, 70, 72)
    const I2: [number, number][] = [...o(74, 75, 74, 72, 70, 69), [67, 2]]
    const A: [number, number][] = [[62, 1], [67, 2], [69, 1], [70, 2], [72, 2], ...o(74, 75, 74, 72, 70, 69), [67, 2]]
    const A1: [number, number][] = [...o(69, 72, 70, 69, 69, 67, 66, 67, 69, 70, 69, 67, 65, 63), [62, 2]]
    const A2: [number, number][] = [...o(69, 72, 70, 69, 69, 67, 67, 66), [67, 3], [67, 1], [67, 2], [67, 2]]
    const B: [number, number][] = [[67, 3], [74, 1], [74, 2], [74, 2], ...o(75, 74, 75, 78), [74, 2], [74, 2]]
    const cad: [number, number][] = [[72, 2], [72, 2], [70, 2], [72, 2]]
    const run: [number, number][] = [...o(74, 75, 74, 72, 70, 69), [67, 2]]
    const stop: [number, number][] = [[74, 2], [0, 2], [74, 2], [74, 2]]
    const line: [number, number][] = [[67, 3], [69, 1], [70, 2], [72, 2], ...run]
    const C: [number, number][] = [...line, ...o(69, 72, 70, 69, 69, 67, 66, 67), [69, 8], ...line, ...o(69, 72, 70, 69, 69, 67, 66, 67), [67, 8]]
    return [...I1, ...I1, ...I1, ...I2, ...A, ...A1, ...A, ...A2, ...B, ...cad, ...run, ...B, ...cad, ...stop, ...C, ...B, ...cad, ...stop, ...B, ...cad, ...run, ...C, [0, 8]]
  }
  private score: [number, number][] = []
  private idx = 0
  private track: HTMLAudioElement | null = null

  startMusic() {
    if (!this.ctx || this.state.playing) return
    this.emit({ playing: true })
    // A licensed studio recording can be dropped in at /audio/music.mp3 and will be preferred.
    const musicUrl = `${import.meta.env.BASE_URL}audio/music.mp3`
    fetch(musicUrl, { method: 'HEAD' })
      .then((r) => {
        if (r.ok && (r.headers.get('content-type') ?? '').startsWith('audio')) this.playTrack(musicUrl)
        else this.playScore()
      })
      .catch(() => this.playScore())
  }
  private playTrack(src: string) {
    const el = new Audio(src)
    el.loop = true
    el.crossOrigin = 'anonymous'
    this.ctx!.createMediaElementSource(el).connect(this.music)
    this.track = el
    void el.play().catch(() => this.playScore())
  }
  private playScore() {
    if (!this.ctx || this.timer !== null) return
    const sixteenth = 60 / 76 / 4
    const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
    this.score = this.song()
    this.idx = 0
    this.step = 0
    this.nextTime = this.ctx.currentTime + 0.15
    const schedule = () => {
      const ctx = this.ctx!
      while (this.nextTime < ctx.currentTime + 0.5) {
        const [m, d] = this.score[this.idx]
        const t = this.nextTime
        if (m > 0) {
          // oud melody, with tremolo on long notes as an oud player would
          this.pluck(mtof(m), t, 0.34, 0.1, -0.1)
          if (d >= 4) for (let k = 1; k < d; k++) this.pluck(mtof(m), t + k * sixteenth, 0.16 - k * 0.012, 0.1, -0.1)
          // kanun doubles an octave higher, softly
          if (this.step % 64 > 31) this.pluck(mtof(m + 12), t, 0.1, 0.02, 0.35)
          // a breathy ney sustains the long cadence notes
          if (d >= 8) this.ney(mtof(m + 12), t, d * sixteenth)
        }
        // bass + darbuka per sixteenth inside the note
        for (let k = 0; k < d; k++) {
          const pos = (this.step + k) % 8
          const tt = t + k * sixteenth
          if (pos === 0) this.drum(tt, true), this.pluck(mtof(43), tt, 0.24, 0.14, 0)
          else if (pos === 4) this.drum(tt, false), this.pluck(mtof(50), tt, 0.16, 0.14, 0)
          else if (pos === 6 || pos === 7) this.drum(tt, false)
        }
        this.step += d
        this.nextTime += d * sixteenth
        this.idx = (this.idx + 1) % this.score.length
      }
    }
    schedule()
    this.timer = window.setInterval(schedule, 120)
  }
  stopMusic() {
    if (this.timer !== null) window.clearInterval(this.timer)
    this.timer = null
    this.track?.pause()
    this.track = null
    this.emit({ playing: false })
  }

  // ---------- ambience & sfx ----------
  ambience(on: boolean) {
    if (!this.ctx) return
    const ctx = this.ctx
    if (on && !this.ambSrc) {
      const src = ctx.createBufferSource()
      src.buffer = this.noise()
      src.loop = true
      const lp = ctx.createBiquadFilter()
      lp.type = 'bandpass'
      lp.frequency.value = 450
      lp.Q.value = 0.6
      src.connect(lp).connect(this.amb)
      src.start()
      this.ambSrc = src
    }
    this.amb.gain.setTargetAtTime(on ? 0.05 : 0, ctx.currentTime, 0.8)
  }
  private ambSrc: AudioBufferSourceNode | null = null

  private noiseBurst(t: number, dur: number, type: BiquadFilterType, f0: number, f1: number, gain: number, q = 1) {
    const ctx = this.ctx!
    const src = ctx.createBufferSource()
    src.buffer = this.noise()
    const f = ctx.createBiquadFilter()
    f.type = type
    f.Q.value = q
    f.frequency.setValueAtTime(f0, t)
    f.frequency.exponentialRampToValueAtTime(f1, t + dur)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.08, dur / 4))
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(f).connect(g).connect(this.sfx)
    src.start(t, Math.random() * 2)
    src.stop(t + dur + 0.05)
  }

  door() {
    if (!this.ctx) return
    const ctx = this.ctx
    const t = ctx.currentTime
    // creak: wobbling saw through a resonant band
    const o = ctx.createOscillator()
    o.type = 'sawtooth'
    o.frequency.setValueAtTime(95, t)
    o.frequency.linearRampToValueAtTime(140, t + 0.6)
    o.frequency.linearRampToValueAtTime(85, t + 1.6)
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 23
    const lg = ctx.createGain()
    lg.gain.value = 30
    lfo.connect(lg).connect(o.frequency)
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 900
    bp.Q.value = 6
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.09, t + 0.25)
    g.gain.linearRampToValueAtTime(0.05, t + 1.2)
    g.gain.linearRampToValueAtTime(0, t + 1.7)
    o.connect(bp).connect(g).connect(this.sfx)
    ;[o, lfo].forEach((n) => {
      n.start(t)
      n.stop(t + 1.8)
    })
    this.noiseBurst(t + 0.05, 0.4, 'lowpass', 600, 200, 0.25)
    this.ambience(true)
  }
  pour(duration = 2.4) {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    this.noiseBurst(t, duration, 'bandpass', 700, 2300, 0.32, 4)
    this.noiseBurst(t, duration, 'highpass', 3000, 5000, 0.04)
  }
  clink() {
    if (!this.ctx) return
    const ctx = this.ctx
    const t = ctx.currentTime
    ;[2400, 3720, 5130, 6900].forEach((f, i) => {
      const o = ctx.createOscillator()
      o.frequency.value = f
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.06 / (i + 1), t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7 - i * 0.1)
      o.connect(g).connect(this.sfx)
      o.start(t)
      o.stop(t + 0.8)
    })
  }
  plate() {
    if (!this.ctx) return
    const ctx = this.ctx
    const t = ctx.currentTime
    this.noiseBurst(t, 0.25, 'lowpass', 900, 150, 0.35)
    ;[420, 633, 1210].forEach((f, i) => {
      const o = ctx.createOscillator()
      o.frequency.value = f
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.05 / (i + 1), t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2)
      o.connect(g).connect(this.sfx)
      o.start(t)
      o.stop(t + 1.3)
    })
    // a short golden flourish on the kanun
    ;[7, 9, 11, 14].forEach((n, i) => this.pluck(HIJAZ[n] * 2, t + 0.15 + i * 0.09, 0.14, 0.02, 0.3))
  }
  tick() {
    if (!this.ctx || this.state.muted) return
    const ctx = this.ctx
    const t = ctx.currentTime
    const o = ctx.createOscillator()
    o.frequency.setValueAtTime(1500, t)
    o.frequency.exponentialRampToValueAtTime(900, t + 0.05)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.04, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08)
    o.connect(g).connect(this.sfx)
    o.start(t)
    o.stop(t + 0.1)
  }
  paper() {
    if (!this.ctx) return
    this.noiseBurst(this.ctx.currentTime, 0.35, 'highpass', 2500, 5000, 0.12)
  }
}

export const audio = new AudioEngine()
