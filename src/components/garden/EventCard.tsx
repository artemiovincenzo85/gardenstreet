'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import { MoodBadge } from './MoodBadge'
import type { EventItem } from '@/lib/types'

const timeFmt = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
  day: '2-digit',
  month: '2-digit',
})

export function EventCard({ event, isNew }: { event: EventItem; isNew?: boolean }) {
  return (
    <motion.article
      layout
      initial={isNew ? { opacity: 0, y: -16, scale: 0.97 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 22 }}
      className={`relative rounded-xl border p-3 shadow-sm garden-paper ${
        isNew ? 'scandal-flash' : ''
      }`}
      style={{ borderColor: 'rgba(58,46,31,0.15)' }}
    >
      {/* Шапка карточки */}
      <div className="mb-1.5 flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide"
            style={{ backgroundColor: 'rgba(58,46,31,0.85)', color: '#faf4e6' }}>
            День {event.day}
          </span>
          <MoodBadge mood={event.mood} intensity={event.intensity} />
        </div>
        <time className="text-[10px] tabular-nums" style={{ color: 'var(--garden-ink-soft)' }}>
          {timeFmt.format(new Date(event.createdAt))}
        </time>
      </div>

      {/* Заголовок */}
      <h3 className="mb-1 font-bold leading-tight" style={{ color: 'var(--garden-ink)', fontSize: 15 }}>
        {event.title}
      </h3>

      {/* Описание */}
      <p className="text-sm leading-relaxed" style={{ color: 'var(--garden-ink-soft)' }}>
        {event.content}
      </p>

      {/* Локация */}
      {event.location && (
        <div className="mt-2 inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--garden-ink-soft)' }}>
          <span>{event.location.emoji}</span>
          <span className="italic">{event.location.name}</span>
        </div>
      )}

      {/* Участники */}
      {event.participants.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t pt-2" style={{ borderColor: 'rgba(58,46,31,0.1)' }}>
          <span className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--garden-ink-soft)' }}>
            В деле:
          </span>
          {event.participants.map((p) => (
            <div
              key={p.slug}
              className="flex items-center gap-1 rounded-full pl-0.5 pr-2 py-0.5"
              style={{ backgroundColor: `${p.color}22`, border: `1px solid ${p.color}55` }}
            >
              <span className="relative inline-block h-5 w-5 overflow-hidden rounded-full" style={{ backgroundColor: p.color }}>
                {p.portrait ? (
                  <Image src={p.portrait} alt={p.name} fill sizes="20px" className="object-cover" unoptimized />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-[10px]">{p.avatar}</span>
                )}
              </span>
              <span className="text-[10px] font-medium" style={{ color: 'var(--garden-ink)' }}>
                {p.name}
              </span>
            </div>
          ))}
        </div>
      )}
    </motion.article>
  )
}
