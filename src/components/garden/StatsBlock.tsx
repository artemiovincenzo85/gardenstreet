'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import { useGame } from '@/lib/store'
import { MOOD_META } from '@/lib/types'
import { Trophy, Flame, Activity } from 'lucide-react'

const MEDALS = ['🥇', '🥈', '🥉']

export function StatsBlock() {
  const stats = useGame((s) => s.stats)

  if (!stats) return null
  const top = stats.topScandals.slice(0, 3)
  const hasScandals = top.length > 0

  return (
    <div
      className="rounded-2xl border shadow-md overflow-hidden garden-paper"
      style={{ borderColor: 'rgba(58,46,31,0.18)' }}
    >
      {/* Шапка */}
      <div
        className="flex items-center justify-between gap-2 border-b px-4 py-2.5"
        style={{
          borderColor: 'rgba(58,46,31,0.15)',
          background: 'linear-gradient(90deg, rgba(184,134,11,0.15), rgba(184,134,11,0.05))',
        }}
      >
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4" style={{ color: 'var(--garden-ochre)' }} />
          <h3 className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--garden-ink)' }}>
            Рейтинг скандалистов
          </h3>
        </div>
        <div className="flex items-center gap-3 text-[11px]" style={{ color: 'var(--garden-ink-soft)' }}>
          <span className="flex items-center gap-1">
            <Flame className="h-3 w-3" />
            {stats.totalScandals}
          </span>
          <span className="flex items-center gap-1">
            <Activity className="h-3 w-3" />
            {stats.avgTension}°
          </span>
        </div>
      </div>

      {/* Тело */}
      <div className="p-3">
        {!hasScandals ? (
          <div className="py-3 text-center text-sm" style={{ color: 'var(--garden-ink-soft)' }}>
            Пока никто не наследил в хронике.<br />
            Жми «Сгенерировать скандал»! 🔥
          </div>
        ) : (
          <div className="space-y-2">
            {top.map((r, i) => {
              const moodMeta = r.topMood ? MOOD_META[r.topMood] : null
              return (
                <motion.div
                  key={r.slug}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-center gap-3 rounded-lg border p-2"
                  style={{
                    borderColor: 'rgba(58,46,31,0.12)',
                    backgroundColor: i === 0 ? 'rgba(184,134,11,0.08)' : 'rgba(250,244,230,0.5)',
                  }}
                >
                  {/* Медаль */}
                  <span className="text-xl">{MEDALS[i]}</span>
                  {/* Аватар */}
                  <span
                    className="relative inline-block h-10 w-10 overflow-hidden rounded-full"
                    style={{ border: `2px solid ${r.color}`, backgroundColor: r.color }}
                  >
                    {r.portrait ? (
                      <Image src={r.portrait} alt={r.name} fill sizes="40px" className="object-cover" unoptimized />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-base">{r.avatar}</span>
                    )}
                  </span>
                  {/* Имя и статы */}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold" style={{ color: 'var(--garden-ink)' }}>
                      {r.name}
                    </div>
                    <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--garden-ink-soft)' }}>
                      <span className="flex items-center gap-0.5">
                        <Flame className="h-3 w-3" style={{ color: 'var(--garden-rust)' }} />
                        {r.scandals} {pluralScandals(r.scandals)}
                      </span>
                      <span>·</span>
                      <span>ср. {r.avgIntensity}°</span>
                      <span>·</span>
                      <span>макс {r.maxIntensity}°</span>
                    </div>
                  </div>
                  {/* Любимый жанр */}
                  {moodMeta && (
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{ backgroundColor: `${moodMeta.color}22`, color: moodMeta.color, border: `1px solid ${moodMeta.color}55` }}
                      title={`Любимый жанр: ${moodMeta.label}`}
                    >
                      {moodMeta.emoji} {moodMeta.label}
                    </span>
                  )}
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function pluralScandals(n: number) {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'скандал'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'скандала'
  return 'скандалов'
}
