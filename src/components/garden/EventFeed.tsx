'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useGame } from '@/lib/store'
import { EventCard } from './EventCard'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Newspaper } from 'lucide-react'

export function EventFeed() {
  const events = useGame((s) => s.events)
  const isGenerating = useGame((s) => s.isGenerating)

  // Новейшее событие — помечаем как "новое" для анимации
  const newestId = events[0]?.id

  return (
    <div className="flex h-full flex-col rounded-2xl border shadow-lg overflow-hidden"
      style={{ borderColor: 'rgba(58,46,31,0.18)', backgroundColor: 'var(--garden-bg)' }}>
      {/* Заголовок */}
      <div className="flex items-center justify-between gap-2 border-b px-4 py-3"
        style={{ borderColor: 'rgba(58,46,31,0.15)', backgroundColor: 'rgba(58,46,31,0.04)' }}>
        <div className="flex items-center gap-2">
          <Newspaper className="h-5 w-5" style={{ color: 'var(--garden-rust)' }} />
          <h2 className="font-bold uppercase tracking-wide" style={{ color: 'var(--garden-ink)', fontSize: 14 }}>
            Хроника Гарден-стрит
          </h2>
        </div>
        <span className="text-[11px] tabular-nums" style={{ color: 'var(--garden-ink-soft)' }}>
          {events.length} {pluralEvents(events.length)}
        </span>
      </div>

      {/* Лента */}
      <ScrollArea className="garden-scroll flex-1" style={{ maxHeight: 'calc(100vh - 280px)', minHeight: 320 }}>
        <div className="space-y-3 p-3">
          {isGenerating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-xl border-2 border-dashed p-4 text-center text-sm"
              style={{ borderColor: 'var(--garden-ochre)', color: 'var(--garden-ink-soft)' }}
            >
              <motion.span
                animate={{ rotate: [0, 360] }}
                transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                className="mr-2 inline-block"
              >
                🎬
              </motion.span>
              Анатолий придумывает очередную схему, Вика докуривает, Валера набирает воздух...
            </motion.div>
          )}
          {events.length === 0 && !isGenerating && (
            <div className="py-10 text-center text-sm" style={{ color: 'var(--garden-ink-soft)' }}>
              Пока тихо. Жми «Сгенерировать скандал»! 🔥
            </div>
          )}
          <AnimatePresence initial={false}>
            {events.map((e) => (
              <EventCard key={e.id} event={e} isNew={e.id === newestId && !isGenerating} />
            ))}
          </AnimatePresence>
        </div>
      </ScrollArea>
    </div>
  )
}

function pluralEvents(n: number) {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'запись'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'записи'
  return 'записей'
}
