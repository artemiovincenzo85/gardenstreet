'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { useGame } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { CharacterAvatar } from './CharacterAvatar'
import { MoodBadge } from './MoodBadge'
import { sfxChar } from '@/lib/sounds'
import { Users, MapPin, Calendar } from 'lucide-react'

type LocDetail = {
  id: string
  slug: string
  name: string
  type: string
  description: string
  emoji: string
  residents: Array<{ id: string; slug: string; name: string; role: string; avatar: string; color: string; portrait: string | null; mood: number }>
  workers: Array<{ id: string; slug: string; name: string; role: string; avatar: string; color: string; portrait: string | null; mood: number }>
  events: Array<{ id: string; day: number; title: string; content: string; mood: string; intensity: number }>
}

export function LocationSheet() {
  const slug = useGame((s) => s.selectedLocationSlug)
  const close = () => {
    useGame.getState().selectLocation(null)
    setLoc(null)
  }
  const [loc, setLoc] = useState<LocDetail | null>(null)
  // Загрузка = slug выбран, но данные ещё не пришли (и не сброшены)
  const loading = !!slug && !loc

  useEffect(() => {
    if (!slug) return
    let cancelled = false
    fetch('/api/locations')
      .then((r) => r.json())
      .then((data: LocDetail[]) => {
        if (cancelled) return
        setLoc(data.find((l) => l.slug === slug) ?? null)
      })
      .catch(() => {
        if (!cancelled) setLoc(null)
      })
    return () => {
      cancelled = true
    }
  }, [slug])

  return (
    <Sheet open={!!slug} onOpenChange={(o) => !o && close()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md overflow-y-auto garden-scroll"
        aria-describedby={undefined}
        style={{
          backgroundColor: 'var(--garden-bg)',
          color: 'var(--garden-ink)',
          borderLeft: '4px solid var(--garden-moss-dark)',
        }}
      >
        {/* Скрытый заголовок для доступности (Radix требует DialogTitle) */}
        <SheetHeader className="sr-only">
          <SheetTitle>{loc?.name ?? 'Карточка локации'}</SheetTitle>
          <SheetDescription>Подробности о локации на улице Гарден-стрит</SheetDescription>
        </SheetHeader>
        {loading && <div className="p-6 text-sm">Загрузка локации...</div>}
        {loc && (
          <>
            <SheetHeader className="pb-2">
              <div className="flex items-start gap-3">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-4xl shadow-md"
                  style={{ backgroundColor: 'rgba(107,122,74,0.2)', border: '2px solid var(--garden-moss-dark)' }}>
                  {loc.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <SheetTitle className="text-2xl leading-tight" style={{ color: 'var(--garden-ink)' }}>
                    {loc.name}
                  </SheetTitle>
                  <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--garden-moss-dark)' }}>
                    {loc.type}
                  </p>
                </div>
              </div>
            </SheetHeader>

            <SheetDescription asChild>
              <div className="space-y-4 px-1 pb-6">
                <p className="text-sm leading-relaxed" style={{ color: 'var(--garden-ink)' }}>
                  {loc.description}
                </p>

                {/* Жители */}
                {loc.residents.length > 0 && (
                  <div>
                    <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--garden-rust)' }}>
                      <Users className="h-3.5 w-3.5" /> Жильцы
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {loc.residents.map((r) => (
                        <ResidentChip key={r.id} c={r} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Работники */}
                {loc.workers.length > 0 && (
                  <div>
                    <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--garden-rust)' }}>
                      <Users className="h-3.5 w-3.5" /> Работники
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {loc.workers.map((r) => (
                        <ResidentChip key={r.id} c={r} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Недавние события тут */}
                {loc.events.length > 0 && (
                  <div>
                    <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--garden-rust)' }}>
                      <Calendar className="h-3.5 w-3.5" /> Тут уже было
                    </h4>
                    <div className="space-y-2">
                      {loc.events.map((e) => (
                        <div key={e.id} className="rounded-lg border p-2.5 garden-paper"
                          style={{ borderColor: 'rgba(58,46,31,0.12)' }}>
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase" style={{ color: 'var(--garden-ink-soft)' }}>
                              День {e.day}
                            </span>
                            <MoodBadge mood={e.mood} intensity={e.intensity} />
                          </div>
                          <p className="text-sm font-semibold leading-tight" style={{ color: 'var(--garden-ink)' }}>
                            {e.title}
                          </p>
                          <p className="mt-0.5 text-xs" style={{ color: 'var(--garden-ink-soft)' }}>
                            {e.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Кнопка: скандал здесь */}
                <ScandalHere locSlug={loc.slug} locName={loc.name} />
              </div>
            </SheetDescription>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function ResidentChip({ c }: { c: LocDetail['residents'][number] }) {
  const selectChar = useGame((s) => s.selectChar)
  const selectLocation = useGame((s) => s.selectLocation)
  const open = () => {
    sfxChar(c.slug)
    selectLocation(null)
    selectChar(c.slug)
  }
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          open()
        }
      }}
      className="flex w-full cursor-pointer items-center gap-2 rounded-lg border p-2 text-left transition-colors hover:bg-black/5"
      style={{ borderColor: 'rgba(58,46,31,0.12)' }}
    >
      <CharacterAvatar
        name={c.name}
        avatar={c.avatar}
        portrait={c.portrait}
        color={c.color}
        mood={c.mood}
        size={44}
      />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-bold" style={{ color: 'var(--garden-ink)' }}>{c.name}</div>
        <div className="truncate text-xs" style={{ color: 'var(--garden-ink-soft)' }}>{c.role}</div>
        <div className="text-[10px] tabular-nums" style={{ color: 'var(--garden-ink-soft)' }}>
          {c.mood}🧠 · {c.reputation ?? '?'}★
        </div>
      </div>
    </div>
  )
}

function ScandalHere({ locSlug, locName }: { locSlug: string; locName: string }) {
  const generateScandal = useGame((s) => s.generateScandal)
  const isGenerating = useGame((s) => s.isGenerating)
  const close = () => useGame.getState().selectLocation(null)

  return (
    <Button
      disabled={isGenerating}
      onClick={async () => {
        close()
        await generateScandal({ locationSlug: locSlug })
      }}
      className="w-full"
      style={{
        backgroundColor: 'var(--garden-moss-dark)',
        color: '#faf4e6',
        border: 'none',
      }}
    >
      🔥 Закатить скандал на «{locName}»
    </Button>
  )
}
