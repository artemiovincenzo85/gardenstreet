'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useGame } from '@/lib/store'
import type { Character } from '@/lib/types'
import { CharacterAvatar } from './CharacterAvatar'
import { sfxLocation } from '@/lib/sounds'

type LocWithChars = {
  id: string
  slug: string
  name: string
  type: string
  description: string
  posX: number
  posY: number
  emoji: string
  residents: Character[]
  workers: Character[]
}

export function StreetMap() {
  const [locs, setLocs] = useState<LocWithChars[]>([])
  const selectLocation = useGame((s) => s.selectLocation)
  const selectChar = useGame((s) => s.selectChar)
  const characters = useGame((s) => s.characters)

  useEffect(() => {
    fetch('/api/locations')
      .then((r) => r.json())
      .then((data) => setLocs(data))
      .catch(() => setLocs([]))
  }, [characters])

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border shadow-lg garden-paper"
      style={{ borderColor: 'rgba(58,46,31,0.18)' }}>
      <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full">
        <Image
          src="/street-map.png"
          alt="Карта улицы Гарден-стрит"
          fill
          className="object-cover"
          unoptimized
          priority
        />
        {/* Лёгкая виньетка для читаемости пинов */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/30 pointer-events-none" />

        {/* Пины локаций */}
        {locs.map((loc, i) => {
          const people = [...loc.residents, ...loc.workers]
          return (
            <motion.div
              key={loc.id}
              role="button"
              tabIndex={0}
              initial={{ opacity: 0, scale: 0.5, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08, type: 'spring', stiffness: 200 }}
              onClick={() => {
                sfxLocation(loc.slug)
                selectLocation(loc.slug)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  sfxLocation(loc.slug)
                  selectLocation(loc.slug)
                }
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none cursor-pointer"
              style={{ left: `${loc.posX}%`, top: `${loc.posY}%` }}
              aria-label={`Локация: ${loc.name}`}
            >
              <div className="flex flex-col items-center gap-1">
                {/* Бейдж с людьми */}
                {people.length > 0 && (
                  <div className="flex -space-x-2 mb-0.5">
                    {people.slice(0, 4).map((p) => (
                      <CharacterAvatar
                        key={p.id}
                        name={p.name}
                        avatar={p.avatar}
                        portrait={p.portrait}
                        color={p.color}
                        slug={p.slug}
                        size={26}
                        mood={p.mood}
                        showMoodRing={false}
                        onClick={(e) => {
                          e?.stopPropagation()
                          selectChar(p.slug)
                        }}
                      />
                    ))}
                  </div>
                )}
                {/* Сам пин */}
                <div className="pin-wobble relative flex flex-col items-center">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-full text-2xl shadow-lg border-2 border-white"
                    style={{ backgroundColor: 'rgba(250,244,230,0.95)' }}
                  >
                    {loc.emoji}
                  </div>
                  {/* Хвостик пина */}
                  <div
                    className="h-3 w-3 -mt-1 rotate-45 border-r-2 border-b-2 border-white"
                    style={{ backgroundColor: 'rgba(250,244,230,0.95)' }}
                  />
                </div>
                {/* Название */}
                <div className="mt-1 max-w-[140px] rounded-md px-2 py-0.5 text-center text-[11px] font-semibold leading-tight shadow-md"
                  style={{
                    backgroundColor: 'rgba(58,46,31,0.85)',
                    color: '#faf4e6',
                  }}>
                  {loc.name}
                </div>
              </div>
            </motion.div>
          )
        })}

        {/* Подсказка */}
        <div className="absolute bottom-2 left-2 rounded-md px-2 py-1 text-[11px] bg-black/60 text-white/90 backdrop-blur-sm">
          📍 Тыкни на локацию — увидишь жителей и события
        </div>
      </div>
    </div>
  )
}
