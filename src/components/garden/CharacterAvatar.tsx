'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { sfxClick, sfxChar } from '@/lib/sounds'

type Props = {
  name: string
  avatar: string // emoji
  portrait?: string | null
  color: string
  slug?: string // для персонального звука персонажа
  size?: number
  mood?: number
  onClick?: (e?: React.MouseEvent) => void
  selected?: boolean
  flashDelta?: number
  className?: string
  showMoodRing?: boolean
}

export function CharacterAvatar({
  name,
  avatar,
  portrait,
  color,
  slug,
  size = 48,
  mood,
  onClick,
  selected,
  flashDelta,
  className,
  showMoodRing = true,
}: Props) {
  // Цвет кольца по настроению
  const moodColor =
    mood === undefined ? color : mood >= 66 ? '#6b7a4a' : mood >= 33 ? '#b8860b' : '#a8542a'

  return (
    <motion.button
      type="button"
      onClick={(e) => {
        if (onClick) {
          // Персональный звук персонажа (если есть slug), иначе обычный клик
          if (slug) sfxChar(slug)
          else sfxClick()
          onClick(e)
        }
      }}
      whileHover={onClick ? { scale: 1.08, y: -2 } : undefined}
      whileTap={onClick ? { scale: 0.95 } : undefined}
      className={cn(
        'relative rounded-full flex items-center justify-center overflow-visible group',
        onClick && 'cursor-pointer',
        className,
      )}
      style={{ width: size, height: size }}
      title={name}
      aria-label={name}
    >
      {/* Кольцо настроения */}
      {showMoodRing && (
        <span
          className="absolute inset-0 rounded-full"
          style={{
            border: `3px solid ${moodColor}`,
            boxShadow: selected ? `0 0 0 3px ${color}66` : 'none',
          }}
        />
      )}
      {/* Кружок с портретом/эмодзи */}
      <span
        className="absolute inset-[3px] rounded-full overflow-hidden flex items-center justify-center"
        style={{ backgroundColor: color }}
      >
        {portrait ? (
          <Image
            src={portrait}
            alt={name}
            fill
            sizes={`${size}px`}
            className="object-cover"
            unoptimized
          />
        ) : (
          <span style={{ fontSize: size * 0.5 }}>{avatar}</span>
        )}
      </span>
      {/* Флэш изменения настроения */}
      {flashDelta !== undefined && flashDelta !== 0 && (
        <motion.span
          key={flashDelta}
          initial={{ opacity: 0, y: 0, scale: 0.8 }}
          animate={{ opacity: [0, 1, 0], y: [-12, -20, -28], scale: 1 }}
          transition={{ duration: 1.8, ease: 'easeOut' }}
          className="absolute -top-1 left-1/2 -translate-x-1/2 text-xs font-bold whitespace-nowrap pointer-events-none"
          style={{
            color: flashDelta > 0 ? '#6b7a4a' : '#c0392b',
            textShadow: '0 1px 2px rgba(255,255,255,0.8)',
          }}
        >
          {flashDelta > 0 ? '+' : ''}
          {flashDelta} 🧠
        </motion.span>
      )}
      {/* Подпись при ховере */}
      {onClick && (
        <span className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/75 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
          {name}
        </span>
      )}
    </motion.button>
  )
}
