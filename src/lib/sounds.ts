'use client'

// Звуковая система Гарден-стрит — синтез звуков через Web Audio API (без файлов)
// Все звуки генерируются программно, чтобы не тянуть аудиофайлы.

let ctx: AudioContext | null = null
let muted = false

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    } catch {
      return null
    }
  }
  // Браузеры требуют resume после жеста пользователя
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

type Tone = {
  freq: number
  start: number // сек от now
  dur: number
  type?: OscillatorType
  gain?: number
}

// Проиграть последовательность тонов
function playTones(tones: Tone[], masterGain = 0.18) {
  const c = getCtx()
  if (!c || muted) return
  const now = c.currentTime
  const out = c.createGain()
  out.gain.value = masterGain
  out.connect(c.destination)

  for (const t of tones) {
    const osc = c.createOscillator()
    const g = c.createGain()
    osc.type = t.type ?? 'sine'
    osc.frequency.value = t.freq
    const startAt = now + t.start
    const endAt = startAt + t.dur
    g.gain.setValueAtTime(0, startAt)
    g.gain.linearRampToValueAtTime(t.gain ?? 0.7, startAt + 0.01)
    g.gain.exponentialRampToValueAtTime(0.001, endAt)
    osc.connect(g)
    g.connect(out)
    osc.start(startAt)
    osc.stop(endAt + 0.05)
  }
}

// Шумовой всплеск (для кашля, шлепка и т.п.)
function playNoise(dur: number, startOffset = 0, masterGain = 0.12, filterFreq = 1200) {
  const c = getCtx()
  if (!c || muted) return
  const now = c.currentTime
  const bufferSize = Math.floor(c.sampleRate * dur)
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1
  const noise = c.createBufferSource()
  noise.buffer = buffer
  const filter = c.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = filterFreq
  const g = c.createGain()
  const startAt = now + startOffset
  g.gain.setValueAtTime(0, startAt)
  g.gain.linearRampToValueAtTime(masterGain, startAt + 0.02)
  g.gain.exponentialRampToValueAtTime(0.001, startAt + dur)
  noise.connect(filter)
  filter.connect(g)
  g.connect(c.destination)
  noise.start(startAt)
  noise.stop(startAt + dur + 0.05)
}

// ===== Публичные звуки =====

// Клик по кнопке/персонажу
export function sfxClick() {
  playTones([{ freq: 440, start: 0, dur: 0.05, type: 'square', gain: 0.3 }], 0.08)
}

// Открытие drawer'а (персонаж/локация)
export function sfxOpen() {
  playTones([
    { freq: 330, start: 0, dur: 0.06, type: 'sine', gain: 0.5 },
    { freq: 550, start: 0.05, dur: 0.08, type: 'sine', gain: 0.4 },
  ])
}

// Сгенерирован скандал — драматичный аккорд + свисток
export function sfxScandal() {
  // «Свисток» (восходящий глиссандо)
  playTones([
    { freq: 600, start: 0, dur: 0.25, type: 'sine', gain: 0.5 },
    { freq: 600, start: 0, dur: 0.25, type: 'sine', gain: 0.3 },
  ])
  // глиссандо вверх
  const c = getCtx()
  if (!c || muted) return
  const now = c.currentTime
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(600, now)
  osc.frequency.exponentialRampToValueAtTime(1400, now + 0.25)
  g.gain.setValueAtTime(0.18, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
  osc.connect(g)
  g.connect(c.destination)
  osc.start(now)
  osc.stop(now + 0.35)
  // Драм-удар после
  playTones([
    { freq: 110, start: 0.3, dur: 0.18, type: 'triangle', gain: 0.8 },
    { freq: 220, start: 0.3, dur: 0.12, type: 'square', gain: 0.3 },
  ], 0.2)
}

// МЕГА-СКАНДАЛ (ПРОСТИТУУУТКА) — тревожная сирена + хаос
export function sfxMegaScandal() {
  // Сирена: два тона попеременно
  const c = getCtx()
  if (!c || muted) return
  const now = c.currentTime
  for (let i = 0; i < 4; i++) {
    const osc = c.createOscillator()
    const g = c.createGain()
    osc.type = 'sawtooth'
    const t0 = now + i * 0.18
    osc.frequency.setValueAtTime(i % 2 === 0 ? 440 : 660, t0)
    osc.frequency.linearRampToValueAtTime(i % 2 === 0 ? 660 : 440, t0 + 0.18)
    g.gain.setValueAtTime(0, t0)
    g.gain.linearRampToValueAtTime(0.15, t0 + 0.02)
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18)
    osc.connect(g)
    g.connect(c.destination)
    osc.start(t0)
    osc.stop(t0 + 0.2)
  }
  // Крик Валеры (искажённый тон)
  playTones([
    { freq: 180, start: 0.7, dur: 0.5, type: 'sawtooth', gain: 0.6 },
    { freq: 200, start: 0.7, dur: 0.5, type: 'square', gain: 0.3 },
  ], 0.22)
  // Финальный «удар»
  playTones([{ freq: 80, start: 1.25, dur: 0.3, type: 'triangle', gain: 0.9 }], 0.25)
}

// Сплетня — шёпот (отфильтрованный шум)
export function sfxGossip() {
  playNoise(0.35, 0, 0.08, 800)
  playNoise(0.35, 0.2, 0.08, 1000)
  playTones([
    { freq: 300, start: 0.4, dur: 0.1, type: 'sine', gain: 0.4 },
    { freq: 350, start: 0.5, dur: 0.1, type: 'sine', gain: 0.3 },
  ])
}

// Следующий день — петух + колокол
export function sfxNextDay() {
  // Петух (короткий восходящий писк + трель)
  playTones([
    { freq: 900, start: 0, dur: 0.08, type: 'square', gain: 0.4 },
    { freq: 1200, start: 0.08, dur: 0.06, type: 'square', gain: 0.4 },
    { freq: 1000, start: 0.14, dur: 0.1, type: 'square', gain: 0.4 },
  ], 0.12)
  // Колокол (низкий долгий)
  const c = getCtx()
  if (!c || muted) return
  const now = c.currentTime
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(220, now + 0.25)
  g.gain.setValueAtTime(0, now + 0.25)
  g.gain.linearRampToValueAtTime(0.2, now + 0.27)
  g.gain.exponentialRampToValueAtTime(0.001, now + 1.0)
  osc.connect(g)
  g.connect(c.destination)
  osc.start(now + 0.25)
  osc.stop(now + 1.1)
}

// Ошибка — низкий «бзз»
export function sfxError() {
  playTones([
    { freq: 200, start: 0, dur: 0.15, type: 'sawtooth', gain: 0.5 },
    { freq: 150, start: 0.12, dur: 0.2, type: 'sawtooth', gain: 0.5 },
  ], 0.15)
}

export function setMuted(m: boolean) {
  muted = m
}
export function isMuted() {
  return muted
}

// ===== Персональные смешные звуки персонажей =====
// Каждый персонаж при клике издаёт свой коронный звук.

export function sfxChar(slug: string) {
  const c = getCtx()
  if (!c || muted) return
  const now = c.currentTime

  switch (slug) {
    case 'valera': {
      // «ПРОСТИТУУУТКА!» — искажённый нисходящий крик
      const osc = c.createOscillator()
      const g = c.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(380, now)
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.5)
      g.gain.setValueAtTime(0.25, now)
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55)
      osc.connect(g)
      g.connect(c.destination)
      osc.start(now)
      osc.stop(now + 0.6)
      break
    }
    case 'valentina': {
      // Ворчливый низкий голос «ирод»
      playTones([
        { freq: 160, start: 0, dur: 0.18, type: 'sawtooth', gain: 0.5 },
        { freq: 140, start: 0.15, dur: 0.2, type: 'sawtooth', gain: 0.4 },
      ], 0.14)
      break
    }
    case 'mikhail': {
      // Самодовольный хмык «бизнес-гений»
      playTones([
        { freq: 280, start: 0, dur: 0.08, type: 'sine', gain: 0.5 },
        { freq: 320, start: 0.08, dur: 0.1, type: 'sine', gain: 0.4 },
      ], 0.16)
      break
    }
    case 'anatoly': {
      // Хитрое хмыканье «канает»
      playTones([
        { freq: 240, start: 0, dur: 0.06, type: 'triangle', gain: 0.5 },
        { freq: 300, start: 0.06, dur: 0.08, type: 'triangle', gain: 0.4 },
        { freq: 360, start: 0.14, dur: 0.06, type: 'triangle', gain: 0.3 },
      ], 0.14)
      break
    }
    case 'vika': {
      // Кашель — два коротких bursts шума
      playNoise(0.12, 0, 0.18, 700)
      playNoise(0.1, 0.15, 0.15, 600)
      break
    }
    case 'olya': {
      // Таинственный перезвон (ведьма) — высокие тоны
      playTones([
        { freq: 880, start: 0, dur: 0.15, type: 'sine', gain: 0.4 },
        { freq: 1100, start: 0.12, dur: 0.15, type: 'sine', gain: 0.35 },
        { freq: 1320, start: 0.24, dur: 0.2, type: 'sine', gain: 0.3 },
      ], 0.12)
      break
    }
    case 'yaroslav': {
      // Подростковый вздох «мам, ну...»
      playTones([
        { freq: 220, start: 0, dur: 0.12, type: 'sine', gain: 0.4 },
        { freq: 180, start: 0.1, dur: 0.18, type: 'sine', gain: 0.35 },
      ], 0.1)
      break
    }
    case 'olga-shvyreva': {
      // Болтовня — быстрая трель тонов (сплетница)
      playTones([
        { freq: 400, start: 0, dur: 0.05, type: 'square', gain: 0.3 },
        { freq: 450, start: 0.05, dur: 0.05, type: 'square', gain: 0.3 },
        { freq: 420, start: 0.1, dur: 0.05, type: 'square', gain: 0.3 },
        { freq: 480, start: 0.15, dur: 0.06, type: 'square', gain: 0.3 },
        { freq: 440, start: 0.21, dur: 0.06, type: 'square', gain: 0.3 },
      ], 0.1)
      break
    }
    case 'ivan-shvyrev': {
      // Ревнивое ворчание «ты кому сыр продаёшь»
      playTones([
        { freq: 130, start: 0, dur: 0.2, type: 'sawtooth', gain: 0.5 },
        { freq: 120, start: 0.18, dur: 0.25, type: 'sawtooth', gain: 0.45 },
      ], 0.16)
      break
    }
    case 'nika': {
      // Смущённое «ой»
      playTones([
        { freq: 500, start: 0, dur: 0.08, type: 'sine', gain: 0.4 },
        { freq: 460, start: 0.07, dur: 0.12, type: 'sine', gain: 0.35 },
      ], 0.12)
      break
    }
    case 'priprava': {
      // Безумный хихик — хаотичные высокие тоны
      playTones([
        { freq: 700, start: 0, dur: 0.06, type: 'square', gain: 0.35 },
        { freq: 900, start: 0.06, dur: 0.06, type: 'square', gain: 0.35 },
        { freq: 750, start: 0.12, dur: 0.06, type: 'square', gain: 0.35 },
        { freq: 950, start: 0.18, dur: 0.06, type: 'square', gain: 0.35 },
        { freq: 800, start: 0.24, dur: 0.08, type: 'square', gain: 0.3 },
      ], 0.12)
      break
    }
    case 'bubyir': {
      // Блатной «ну шо, фраера» — низкий с вибрато
      const osc = c.createOscillator()
      const g = c.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(110, now)
      // вибрато
      const lfo = c.createOscillator()
      const lfoGain = c.createGain()
      lfo.frequency.value = 8
      lfoGain.gain.value = 6
      lfo.connect(lfoGain)
      lfoGain.connect(osc.frequency)
      g.gain.setValueAtTime(0.22, now)
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.4)
      osc.connect(g)
      g.connect(c.destination)
      osc.start(now)
      osc.stop(now + 0.45)
      lfo.start(now)
      lfo.stop(now + 0.45)
      break
    }
    default:
      sfxClick()
  }
}

// ===== Звуки локаций на карте =====
export function sfxLocation(slug: string) {
  const c = getCtx()
  if (!c || muted) return
  const now = c.currentTime

  switch (slug) {
    case 'dom-valery': {
      // Бутылочный звон — звонкий тон + лёгкое эхо
      playTones([
        { freq: 660, start: 0, dur: 0.12, type: 'sine', gain: 0.4 },
        { freq: 880, start: 0.08, dur: 0.15, type: 'sine', gain: 0.3 },
        { freq: 1320, start: 0.16, dur: 0.2, type: 'sine', gain: 0.2 },
      ], 0.12)
      break
    }
    case 'villa-tvarina': {
      // Псевдоэлитные фанфары — 3 восходящих тона
      playTones([
        { freq: 392, start: 0, dur: 0.1, type: 'square', gain: 0.3 },
        { freq: 523, start: 0.1, dur: 0.1, type: 'square', gain: 0.3 },
        { freq: 659, start: 0.2, dur: 0.2, type: 'square', gain: 0.35 },
      ], 0.14)
      break
    }
    case 'dom-oli': {
      // Таинственный перезвон (дом ведьмы)
      playTones([
        { freq: 740, start: 0, dur: 0.2, type: 'sine', gain: 0.35 },
        { freq: 988, start: 0.15, dur: 0.2, type: 'sine', gain: 0.3 },
        { freq: 1245, start: 0.3, dur: 0.25, type: 'sine', gain: 0.25 },
      ], 0.12)
      break
    }
    case 'ferma-shvyrevyh': {
      // Мычание коровы Зинаиды — низкий тон с глиссандо
      const osc = c.createOscillator()
      const g = c.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(90, now)
      osc.frequency.linearRampToValueAtTime(75, now + 0.3)
      osc.frequency.linearRampToValueAtTime(95, now + 0.6)
      g.gain.setValueAtTime(0, now)
      g.gain.linearRampToValueAtTime(0.2, now + 0.05)
      g.gain.setValueAtTime(0.2, now + 0.5)
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.7)
      osc.connect(g)
      g.connect(c.destination)
      osc.start(now)
      osc.stop(now + 0.75)
      break
    }
    case 'dom-shvyrevyh': {
      // Звук мотора «Газелиона» — низкое гудение + треск
      playNoise(0.3, 0, 0.1, 400)
      playTones([
        { freq: 80, start: 0, dur: 0.3, type: 'sawtooth', gain: 0.4 },
        { freq: 100, start: 0.05, dur: 0.25, type: 'square', gain: 0.2 },
      ], 0.14)
      break
    }
    case 'okraina': {
      // Зловещий шум (окраина Приправы)
      playNoise(0.4, 0, 0.08, 500)
      playTones([
        { freq: 150, start: 0.1, dur: 0.2, type: 'sawtooth', gain: 0.3 },
        { freq: 130, start: 0.2, dur: 0.25, type: 'sawtooth', gain: 0.25 },
      ], 0.1)
      break
    }
    case 'perekryostok': {
      // Городской гул перекрёстка — смесь шума и тонов
      playNoise(0.25, 0, 0.06, 1000)
      playTones([
        { freq: 330, start: 0.05, dur: 0.1, type: 'sine', gain: 0.25 },
        { freq: 440, start: 0.12, dur: 0.1, type: 'sine', gain: 0.2 },
      ], 0.1)
      break
    }
    default:
      sfxClick()
  }
}
