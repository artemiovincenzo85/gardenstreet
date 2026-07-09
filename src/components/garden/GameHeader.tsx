'use client'

import { Button } from '@/components/ui/button'
import { useGame } from '@/lib/store'
import { TensionMeter } from './TensionMeter'
import { ScandalButton } from './ScandalButton'
import { MegaScandalButton } from './MegaScandalButton'
import { WeatherBadge } from './WeatherBadge'
import { Sun, RotateCw, Loader2, Volume2, VolumeX } from 'lucide-react'

export function GameHeader() {
  const state = useGame((s) => s.state)
  const nextDay = useGame((s) => s.nextDay)
  const isAdvancingDay = useGame((s) => s.isAdvancingDay)
  const resetGame = useGame((s) => s.resetGame)
  const muted = useGame((s) => s.muted)
  const toggleMute = useGame((s) => s.toggleMute)

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'rgba(250,244,230,0.92)',
        borderColor: 'rgba(58,46,31,0.15)',
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-3 py-2.5 sm:px-4">
        {/* Логотип */}
        <div className="flex items-center gap-2">
          <span className="text-2xl">🍾</span>
          <div className="leading-tight">
            <h1 className="text-lg font-black tracking-tight sm:text-xl" style={{ color: 'var(--garden-ink)' }}>
              Гарден-стрит
            </h1>
            <p className="hidden text-[10px] uppercase tracking-widest sm:block" style={{ color: 'var(--garden-ink-soft)' }}>
              хроника одной улицы
            </p>
          </div>
        </div>

        {/* Погода + градус напряжения (десктоп) */}
        {state && (
          <div className="hidden md:flex items-center gap-3">
            <WeatherBadge weather={state.weather} />
            <TensionMeter value={state.tension} day={state.day} />
          </div>
        )}

        {/* Кнопки действий */}
        <div className="ml-auto flex items-center gap-2">
          {/* Мобильный индикатор: погода + день + градус */}
          {state && (
            <div className="md:hidden flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold"
              style={{ backgroundColor: 'rgba(58,46,31,0.08)', color: 'var(--garden-ink)' }}>
              <span>{weatherEmoji(state.weather)}</span>
              <span>Д{state.day}</span>
              <span style={{ color: 'var(--garden-rust)' }}>·</span>
              <span>{state.tension}🔥</span>
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            disabled={isAdvancingDay}
            onClick={() => nextDay()}
            className="gap-1.5"
            style={{ borderColor: 'var(--garden-moss-dark)', color: 'var(--garden-moss-dark)' }}
          >
            {isAdvancingDay ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sun className="h-4 w-4" />}
            <span className="hidden sm:inline">Следующий день</span>
            <span className="sm:hidden">День +1</span>
          </Button>

          <ScandalButton />

          {/* Пасхалка: мега-скандал всех со всеми */}
          <MegaScandalButton />

          {/* Сброс (мелкая кнопка) */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (confirm('Сбросить всю хронику и начать заново с Дня 1?')) resetGame()
            }}
            className="gap-1.5"
            title="Сбросить игру"
            style={{ color: 'var(--garden-ink-soft)' }}
          >
            <RotateCw className="h-3.5 w-3.5" />
          </Button>

          {/* Mute / Unmute */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => toggleMute()}
            className="gap-1.5"
            title={muted ? 'Включить звук' : 'Выключить звук'}
            style={{ color: 'var(--garden-ink-soft)' }}
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>

      {/* Нижняя полоска с градусом для мобилки */}
      {state && (
        <div className="block md:hidden border-t px-3 py-1.5" style={{ borderColor: 'rgba(58,46,31,0.1)' }}>
          <TensionMeter value={state.tension} day={state.day} />
        </div>
      )}
    </header>
  )
}

function weatherEmoji(weather: string): string {
  const map: Record<string, string> = {
    sun: '☀️', cloud: '☁️', rain: '🌧️', snow: '❄️', storm: '⛈️', heat: '🥵',
  }
  return map[weather] ?? '☀️'
}
