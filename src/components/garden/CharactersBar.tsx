'use client'

import { motion } from 'framer-motion'
import { useGame } from '@/lib/store'
import { CharacterAvatar } from './CharacterAvatar'

export function CharactersBar() {
  const characters = useGame((s) => s.characters)
  const selectChar = useGame((s) => s.selectChar)
  const selectedSlug = useGame((s) => s.selectedCharSlug)
  const moodFlashes = useGame((s) => s.moodFlashes)

  if (characters.length === 0) return null

  return (
    <div className="rounded-2xl border shadow-md p-3 garden-paper"
      style={{ borderColor: 'rgba(58,46,31,0.18)' }}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--garden-ink)' }}>
          👥 Жители Гарден-стрит
        </h2>
        <span className="text-[10px]" style={{ color: 'var(--garden-ink-soft)' }}>
          кольцо = настроение
        </span>
      </div>
      <div className="flex gap-3 overflow-x-auto garden-scroll pb-2">
        {characters.map((c, i) => {
          const flash = moodFlashes[c.slug]
          // Показываем флэш только свежий (последние 3 сек)
          const showFlash = flash && Date.now() - flash.ts < 3000
          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex shrink-0 flex-col items-center gap-1"
            >
              <CharacterAvatar
                name={c.name}
                avatar={c.avatar}
                portrait={c.portrait}
                color={c.color}
                slug={c.slug}
                mood={c.mood}
                size={56}
                selected={selectedSlug === c.slug}
                flashDelta={showFlash ? flash!.delta : undefined}
                onClick={() => selectChar(c.slug === selectedSlug ? null : c.slug)}
              />
              <span className="max-w-[64px] truncate text-[10px] font-medium" style={{ color: 'var(--garden-ink)' }}>
                {c.name}
              </span>
              <span className="text-[9px] tabular-nums" style={{ color: 'var(--garden-ink-soft)' }}>
                {c.mood}🧠 {c.reputation}★
              </span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
