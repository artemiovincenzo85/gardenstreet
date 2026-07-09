'use client'

import { motion, AnimatePresence } from 'framer-motion'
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
import { Home, Briefcase, Heart, Star, Quote, Skull } from 'lucide-react'

export function CharacterSheet() {
  const slug = useGame((s) => s.selectedCharSlug)
  const close = () => useGame.getState().selectChar(null)
  const characters = useGame((s) => s.characters)
  const char = characters.find((c) => c.slug === slug) ?? null

  return (
    <Sheet open={!!char} onOpenChange={(o) => !o && close()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md overflow-y-auto garden-scroll"
        aria-describedby={undefined}
        style={{
          backgroundColor: 'var(--garden-bg)',
          color: 'var(--garden-ink)',
          borderLeft: `4px solid ${char?.color ?? 'var(--garden-ochre)'}`,
        }}
      >
        {/* Скрытый заголовок для доступности (Radix требует DialogTitle) */}
        <SheetHeader className="sr-only">
          <SheetTitle>{char?.name ?? 'Карточка жителя'}</SheetTitle>
          <SheetDescription>Подробности о персонаже улицы Гарден-стрит</SheetDescription>
        </SheetHeader>
        {char && (
          <>
            <SheetHeader className="pb-2">
              <div className="flex items-start gap-3">
                <div
                  className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full"
                  style={{ border: `3px solid ${char.color}` }}
                >
                  {char.portrait ? (
                    <Image src={char.portrait} alt={char.name} fill className="object-cover" unoptimized />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-4xl" style={{ backgroundColor: char.color }}>
                      {char.avatar}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <SheetTitle className="text-2xl leading-tight" style={{ color: 'var(--garden-ink)' }}>
                    {char.name}
                  </SheetTitle>
                  <p className="text-sm font-semibold" style={{ color: char.color }}>
                    {char.role}
                  </p>
                  {char.catchphrase && (
                    <div className="mt-2 flex items-start gap-1 text-xs italic" style={{ color: 'var(--garden-ink-soft)' }}>
                      <Quote className="h-3 w-3 shrink-0 mt-0.5" />
                      <span>«{char.catchphrase}»</span>
                    </div>
                  )}
                </div>
              </div>
            </SheetHeader>

            <SheetDescription asChild>
              <div className="space-y-4 px-1 pb-6">
                {/* Описание */}
                <p className="text-sm leading-relaxed" style={{ color: 'var(--garden-ink)' }}>
                  {char.description}
                </p>

                {/* Статы */}
                <div className="grid grid-cols-2 gap-3">
                  <Stat
                    icon={<Heart className="h-4 w-4" />}
                    label="Настроение"
                    value={char.mood}
                    color={char.mood >= 66 ? '#6b7a4a' : char.mood >= 33 ? '#b8860b' : '#a8542a'}
                  />
                  <Stat
                    icon={<Star className="h-4 w-4" />}
                    label="Репутация"
                    value={char.reputation}
                    color={char.reputation >= 66 ? '#6b7a4a' : char.reputation >= 33 ? '#b8860b' : '#a8542a'}
                  />
                </div>

                {/* Где живёт / работает */}
                <div className="space-y-1.5 text-sm">
                  {char.home && (
                    <div className="flex items-center gap-2" style={{ color: 'var(--garden-ink-soft)' }}>
                      <Home className="h-4 w-4" />
                      <span>Живёт: <strong style={{ color: 'var(--garden-ink)' }}>{char.home.name}</strong></span>
                    </div>
                  )}
                  {char.work && (
                    <div className="flex items-center gap-2" style={{ color: 'var(--garden-ink-soft)' }}>
                      <Briefcase className="h-4 w-4" />
                      <span>Работает: <strong style={{ color: 'var(--garden-ink)' }}>{char.work.name}</strong></span>
                    </div>
                  )}
                </div>

                {/* Черты и слабости */}
                {char.traits && (
                  <div className="space-y-3">
                    <div>
                      <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--garden-rust)' }}>
                        Черты характера
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {char.traits.черты?.map((t, i) => (
                          <span
                            key={i}
                            className="rounded-full px-2 py-0.5 text-xs"
                            style={{ backgroundColor: `${char.color}22`, color: 'var(--garden-ink)', border: `1px solid ${char.color}55` }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="mb-1.5 flex items-center gap-1 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--garden-rust)' }}>
                        <Skull className="h-3 w-3" /> Слабости
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {char.traits.слабости?.map((t, i) => (
                          <span
                            key={i}
                            className="rounded-full px-2 py-0.5 text-xs"
                            style={{ backgroundColor: 'rgba(192,57,43,0.1)', color: '#a8542a', border: '1px solid rgba(192,57,43,0.3)' }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Кнопка: сделать главным героем скандала */}
                <ScandalAction charSlug={char.slug} charName={char.name} charRole={char.role} />

                {/* Пасхалка: Валера орёт ПРОСТИТУТКА */}
                {char.slug === 'valera' && <ValeraScreamButton />}
              </div>
            </SheetDescription>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function Stat({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div className="rounded-lg border p-2.5" style={{ borderColor: 'rgba(58,46,31,0.15)', backgroundColor: 'rgba(250,244,230,0.5)' }}>
      <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--garden-ink-soft)' }}>
        <span style={{ color }}>{icon}</span>
        {label}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-xl font-bold tabular-nums" style={{ color }}>{value}</span>
        <span className="text-[10px]" style={{ color: 'var(--garden-ink-soft)' }}>/100</span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'rgba(58,46,31,0.1)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
        />
      </div>
    </div>
  )
}

function ScandalAction({ charSlug, charName, charRole }: { charSlug: string; charName: string; charRole: string }) {
  const generateScandal = useGame((s) => s.generateScandal)
  const isGenerating = useGame((s) => s.isGenerating)
  const close = () => useGame.getState().selectChar(null)
  const firstName = charName.split(' ')[0]

  return (
    <Button
      disabled={isGenerating}
      onClick={async () => {
        close()
        await generateScandal({ participantSlugs: [charSlug] })
      }}
      className="w-full"
      style={{
        backgroundColor: 'var(--garden-rust)',
        color: '#faf4e6',
        border: 'none',
      }}
    >
      🔥 Впутать {firstName} в скандал
    </Button>
  )
}

// Пасхалка: Валера орёт «ПРОСТИТУТКА!» — каноничный мгновенный скандал с фокусом на скандал
function ValeraScreamButton() {
  const generateScandal = useGame((s) => s.generateScandal)
  const isGenerating = useGame((s) => s.isGenerating)
  const close = () => useGame.getState().selectChar(null)

  return (
    <Button
      disabled={isGenerating}
      onClick={async () => {
        close()
        await generateScandal({
          participantSlugs: ['valera'],
          focusMood: 'скандал',
        })
      }}
      variant="outline"
      className="w-full gap-2 scandal-pulse"
      style={{
        borderColor: 'var(--garden-rust)',
        color: 'var(--garden-rust)',
        fontWeight: 700,
      }}
      title="Каноничный крик Валеры в воздух или на гостей базы"
    >
      🔊 Валера орёт «ПРОСТИТУТКА!»
    </Button>
  )
}
