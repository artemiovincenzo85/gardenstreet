'use client'

import { create } from 'zustand'
import type { Character, EventItem, GameState } from './types'
import {
  sfxScandal,
  sfxMegaScandal,
  sfxGossip,
  sfxNextDay,
  sfxError,
  setMuted,
} from './sounds'

type FetchState = 'idle' | 'loading' | 'ready' | 'error'

type GossipResult = {
  gossip: string
  victims: Array<{ slug: string; name: string; avatar: string; color: string; portrait: string | null }>
  day: number
}

type StatsRanking = {
  slug: string
  name: string
  role: string
  avatar: string
  portrait: string | null
  color: string
  scandals: number
  avgIntensity: number
  maxIntensity: number
  topMood: string | null
  mood: number
  reputation: number
}

type StatsResult = {
  ranking: StatsRanking[]
  totalScandals: number
  avgTension: number
  topScandals: StatsRanking[]
}

type GameStore = {
  // данные
  state: GameState | null
  characters: Character[]
  events: EventItem[]
  gossip: GossipResult | null
  stats: StatsResult | null
  // UI
  selectedCharSlug: string | null
  selectedLocationSlug: string | null
  isGenerating: boolean
  isAdvancingDay: boolean
  isFetchingGossip: boolean
  fetchState: FetchState
  lastError: string | null
  muted: boolean
  // последние изменения настроений (для подсветки)
  moodFlashes: Record<string, { delta: number; ts: number }>

  // actions
  init: () => Promise<void>
  refreshState: () => Promise<void>
  refreshCharacters: () => Promise<void>
  refreshEvents: () => Promise<void>
  refreshStats: () => Promise<void>
  generateScandal: (opts?: { locationSlug?: string; focusMood?: string; participantSlugs?: string[]; megaScandal?: boolean }) => Promise<boolean>
  fetchGossip: () => Promise<boolean>
  nextDay: () => Promise<boolean>
  resetGame: () => Promise<boolean>
  selectChar: (slug: string | null) => void
  selectLocation: (slug: string | null) => void
  clearError: () => void
  toggleMute: () => void
}

const API = {
  state: '/api/state',
  characters: '/api/characters',
  locations: '/api/locations',
  events: '/api/events?limit=40',
  nextDay: '/api/next-day',
  generate: '/api/generate-event',
  seed: '/api/seed',
  gossip: '/api/gossip',
  stats: '/api/stats',
}

export const useGame = create<GameStore>((set, get) => ({
  state: null,
  characters: [],
  events: [],
  gossip: null,
  stats: null,
  selectedCharSlug: null,
  selectedLocationSlug: null,
  isGenerating: false,
  isAdvancingDay: false,
  isFetchingGossip: false,
  fetchState: 'idle',
  lastError: null,
  muted: false,
  moodFlashes: {},

  init: async () => {
    set({ fetchState: 'loading', lastError: null })
    try {
      const results = await Promise.allSettled([
        fetch(API.state).then((r) => (r.ok ? r.json() : Promise.reject(new Error('state API error')))),
        fetch(API.characters).then((r) => (r.ok ? r.json() : Promise.reject(new Error('characters API error')))),
        fetch(API.events).then((r) => (r.ok ? r.json() : Promise.reject(new Error('events API error')))),
        fetch(API.stats).then((r) => (r.ok ? r.json() : Promise.reject(new Error('stats API error')))),
      ])
      const stateRes = results[0].status === 'fulfilled' ? results[0].value : null
      const charsRes = results[1].status === 'fulfilled' ? results[1].value : null
      const eventsRes = results[2].status === 'fulfilled' ? results[2].value : []
      const statsRes = results[3].status === 'fulfilled' ? results[3].value : null

      // Если ВСЕ упали — показываем ошибку БД
      const failed = results.filter((r) => r.status === 'rejected')
      if (failed.length === results.length) {
        set({
          fetchState: 'error',
          lastError: 'База данных недоступна. Проверьте DATABASE_URL и DATABASE_AUTH_TOKEN на Vercel, и что схема применена (bun run db:push).',
        })
        return
      }

      set({
        state: stateRes,
        characters: Array.isArray(charsRes) ? charsRes : [],
        events: Array.isArray(eventsRes) ? eventsRes : [],
        stats: statsRes,
        fetchState: 'ready',
      })
    } catch (e) {
      set({ fetchState: 'error', lastError: e instanceof Error ? e.message : 'init error' })
    }
  },

  refreshState: async () => {
    try {
      const s = await fetch(API.state).then((r) => r.json())
      set({ state: s })
    } catch {
      /* noop */
    }
  },

  refreshCharacters: async () => {
    try {
      const c = await fetch(API.characters).then((r) => r.json())
      set({ characters: c })
    } catch {
      /* noop */
    }
  },

  refreshEvents: async () => {
    try {
      const e = await fetch(API.events).then((r) => r.json())
      set({ events: e })
    } catch {
      /* noop */
    }
  },

  refreshStats: async () => {
    try {
      const s = await fetch(API.stats).then((r) => r.json())
      set({ stats: s })
    } catch {
      /* noop */
    }
  },

  fetchGossip: async () => {
    set({ isFetchingGossip: true, lastError: null })
    try {
      const res = await fetch(API.gossip, { method: 'POST' })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'request failed' }))
        throw new Error(err.error || `HTTP ${res.status}`)
      }
      const data = await res.json()
      set({ gossip: data, isFetchingGossip: false })
      sfxGossip()
      return true
    } catch (e) {
      sfxError()
      set({
        isFetchingGossip: false,
        lastError: e instanceof Error ? e.message : 'gossip error',
      })
      return false
    }
  },

  generateScandal: async (opts) => {
    set({ isGenerating: true, lastError: null })
    try {
      const res = await fetch(API.generate, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(opts ?? {}),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'request failed' }))
        throw new Error(err.error || `HTTP ${res.status}`)
      }
      const data = await res.json()
      // подсветка изменений настроения
      const flashes: Record<string, { delta: number; ts: number }> = {}
      for (const eff of data.event.effects ?? []) {
        const moodDelta = eff.moodDelta ?? 0
        const repDelta = eff.reputationDelta ?? 0
        if (moodDelta || repDelta) {
          flashes[eff.slug] = { delta: moodDelta, ts: Date.now() }
        }
      }
      set({ moodFlashes: flashes })
      // звук скандала (мега или обычный)
      if (opts?.megaScandal) sfxMegaScandal()
      else sfxScandal()
      // обновляем всё
      await Promise.all([
        get().refreshState(),
        get().refreshCharacters(),
        get().refreshEvents(),
        get().refreshStats(),
      ])
      set({ isGenerating: false })
      return true
    } catch (e) {
      set({
        isGenerating: false,
        lastError: e instanceof Error ? e.message : 'generate error',
      })
      return false
    }
  },

  nextDay: async () => {
    set({ isAdvancingDay: true, lastError: null })
    try {
      await fetch(API.nextDay, { method: 'POST' })
      await Promise.all([
        get().refreshState(),
        get().refreshCharacters(),
        get().refreshEvents(),
        get().refreshStats(),
      ])
      // Сбрасываем устаревшую сплетню при смене дня
      set({ gossip: null })
      set({ isAdvancingDay: false })
      sfxNextDay()
      return true
    } catch (e) {
      sfxError()
      set({
        isAdvancingDay: false,
        lastError: e instanceof Error ? e.message : 'next-day error',
      })
      return false
    }
  },

  resetGame: async () => {
    try {
      await fetch(API.seed, { method: 'POST' })
      await get().init()
      set({ gossip: null })
      return true
    } catch {
      return false
    }
  },

  selectChar: (slug) => set({ selectedCharSlug: slug }),
  selectLocation: (slug) => set({ selectedLocationSlug: slug }),
  clearError: () => set({ lastError: null }),
  toggleMute: () => {
    const next = !get().muted
    set({ muted: next })
    setMuted(next)
  },
}))
