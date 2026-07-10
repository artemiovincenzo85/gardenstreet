'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useGame } from '@/lib/store'
import { GameHeader } from '@/components/garden/GameHeader'
import { GameFooter } from '@/components/garden/GameFooter'
import { StreetMap } from '@/components/garden/StreetMap'
import { CharactersBar } from '@/components/garden/CharactersBar'
import { EventFeed } from '@/components/garden/EventFeed'
import { CharacterSheet } from '@/components/garden/CharacterSheet'
import { LocationSheet } from '@/components/garden/LocationSheet'
import { GossipCard } from '@/components/garden/GossipCard'
import { StatsBlock } from '@/components/garden/StatsBlock'
import { useToast } from '@/hooks/use-toast'
import { Info, Flame } from 'lucide-react'

export default function Home() {
  const init = useGame((s) => s.init)
  const fetchState = useGame((s) => s.fetchState)
  const lastError = useGame((s) => s.lastError)
  const clearError = useGame((s) => s.clearError)
  const { toast } = useToast()

  useEffect(() => {
    init()
  }, [init])

  // Реакция на ошибку
  useEffect(() => {
    if (lastError) {
      toast({
        title: 'Ой, Вика опять укурилась',
        description: lastError,
        variant: 'destructive',
      })
      const t = setTimeout(() => clearError(), 100)
      return () => clearTimeout(t)
    }
  }, [lastError, toast, clearError])

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        backgroundColor: 'var(--garden-bg)',
        color: 'var(--garden-ink)',
        backgroundImage:
          'radial-gradient(circle at 10% 20%, rgba(184,134,11,0.08) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(107,122,74,0.08) 0%, transparent 40%)',
      }}
    >
      <GameHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-4">
        {/* Вступление */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 rounded-2xl border p-4 shadow-sm garden-paper"
          style={{ borderColor: 'rgba(58,46,31,0.15)' }}
        >
          <div className="flex items-start gap-3">
            <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl"
              style={{ backgroundColor: 'var(--garden-rust)', color: '#faf4e6' }}>
              <Flame className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="mb-1 text-base font-bold sm:text-lg" style={{ color: 'var(--garden-ink)' }}>
                Добро пожаловать на улицу Гарден-стрит 🍻
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--garden-ink-soft)' }}>
                Здесь живёт алкаш Валера (похож на Карла Маркса) со своей худой Валентиной, напротив — псевдоэлитная база «Вилла Тварина», где тупой хозяин Михаил и хитрожопый управляющий Анатолий обдувают гостей, а администратор Вика вечно в тумане. По бокам — фигуристая ведьма красотка Оля с сыном Ярославом и ферма Швыревых, где Ольга молочница знает про всех всё. Тыкай на локации, узнавай героев и жми <strong style={{ color: 'var(--garden-rust)' }}>«Сгенерировать скандал»</strong> — ИИ напишет свежую главу хроники.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Основной грид: карта + панель героев слева, хроника справа */}
        <div className="grid gap-4 lg:grid-cols-[1fr_400px] xl:grid-cols-[1fr_440px]">
          {/* Левая колонка */}
          <div className="flex flex-col gap-4">
            <StreetMap />
            <CharactersBar />
            <div className="grid gap-4 sm:grid-cols-2">
              <GossipCard />
              <StatsBlock />
            </div>
            <InstructionsCard />
          </div>

          {/* Правая колонка — хроника */}
          <div className="lg:sticky lg:top-[88px] lg:self-start">
            <EventFeed />
          </div>
        </div>
      </main>

      <GameFooter />

      {/* Drawer'ы */}
      <CharacterSheet />
      <LocationSheet />
    </div>
  )
}

function InstructionsCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="rounded-2xl border p-4 garden-paper"
      style={{ borderColor: 'rgba(58,46,31,0.15)' }}
    >
      <div className="mb-2 flex items-center gap-2">
        <Info className="h-4 w-4" style={{ color: 'var(--garden-rust)' }} />
        <h3 className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--garden-ink)' }}>
          Как играть
        </h3>
      </div>
      <ol className="space-y-1.5 text-sm" style={{ color: 'var(--garden-ink-soft)' }}>
        <li>
          <span className="font-bold" style={{ color: 'var(--garden-rust)' }}>1.</span> Тыкай на
          пины на карте — откроется локация с жителями и событиями.
        </li>
        <li>
          <span className="font-bold" style={{ color: 'var(--garden-rust)' }}>2.</span> Кликай по
          аватару героя — узнаешь его характер, настроение и коронную фразу.
        </li>
        <li>
          <span className="font-bold" style={{ color: 'var(--garden-rust)' }}>3.</span> Жми{' '}
          <strong>«Сгенерировать скандал»</strong> — ИИ придумает свежую главу хроники (можно выбрать место и жанр).
        </li>
        <li>
          <span className="font-bold" style={{ color: 'var(--garden-rust)' }}>4.</span> Кнопка{' '}
          <strong>«Следующий день»</strong> переводит улицу в новый день — напряжение спадает, герои остывают.
        </li>
        <li>
          <span className="font-bold" style={{ color: 'var(--garden-rust)' }}>5.</span> Кольцо вокруг
          аватара = настроение (зелёное/жёлтое/красное). Цифры: 🧠 настроение, ★ репутация.
        </li>
      </ol>
    </motion.div>
  )
}
