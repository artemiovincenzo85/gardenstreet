'use client'

import { useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { useGame } from '@/lib/store'
import { MOOD_META } from '@/lib/types'
import { Sparkles, Loader2 } from 'lucide-react'

const LOC_PRESETS = [
  { slug: '', name: '🎲 Где угодно' },
  { slug: 'dom-valery', name: '🏚️ Дом Валеры' },
  { slug: 'villa-tvarina', name: '🏨 Вилла Тварина' },
  { slug: 'dom-oli', name: '🏡 Дом Оли' },
  { slug: 'ferma-shvyrevyh', name: '🌾 Ферма Швыревых' },
  { slug: 'perekryostok', name: '🛤️ Перекрёсток' },
]

export function ScandalButton() {
  const [open, setOpen] = useState(false)
  const generateScandal = useGame((s) => s.generateScandal)
  const isGenerating = useGame((s) => s.isGenerating)
  const [locSlug, setLocSlug] = useState('')
  const [mood, setMood] = useState('')

  const run = async () => {
    setOpen(false)
    await generateScandal({
      locationSlug: locSlug || undefined,
      focusMood: mood || undefined,
    })
    setMood('')
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          disabled={isGenerating}
          className={`gap-2 ${!isGenerating ? 'scandal-pulse' : ''}`}
          style={{
            backgroundColor: 'var(--garden-rust)',
            color: '#faf4e6',
            border: 'none',
            fontWeight: 700,
          }}
        >
          {isGenerating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {isGenerating ? 'Сценарий пишется...' : 'Сгенерировать скандал'}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-72 p-3 garden-paper"
        style={{ borderColor: 'rgba(58,46,31,0.2)' }}
      >
        <div className="space-y-3">
          <div>
            <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--garden-rust)' }}>
              🎬 Режиссёрская
            </h4>
            <p className="text-xs" style={{ color: 'var(--garden-ink-soft)' }}>
              Выбери сцену и закати скандал. Или жми наобум — улица сама подскажет.
            </p>
          </div>

          {/* Локация */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--garden-ink-soft)' }}>
              Место действия
            </label>
            <div className="flex flex-wrap gap-1">
              {LOC_PRESETS.map((l) => (
                <button
                  key={l.slug || 'any'}
                  type="button"
                  onClick={() => setLocSlug(l.slug)}
                  className="rounded-full px-2 py-1 text-[11px] font-medium transition-colors"
                  style={{
                    backgroundColor: locSlug === l.slug ? 'var(--garden-rust)' : 'rgba(58,46,31,0.06)',
                    color: locSlug === l.slug ? '#faf4e6' : 'var(--garden-ink)',
                  }}
                >
                  {l.name}
                </button>
              ))}
            </div>
          </div>

          {/* Настроение */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--garden-ink-soft)' }}>
              Жанр скандала
            </label>
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setMood('')}
                className="rounded-full px-2 py-1 text-[11px] font-medium transition-colors"
                style={{
                  backgroundColor: mood === '' ? 'var(--garden-rust)' : 'rgba(58,46,31,0.06)',
                  color: mood === '' ? '#faf4e6' : 'var(--garden-ink)',
                }}
              >
                🎲 Любой
              </button>
              {Object.entries(MOOD_META).map(([key, m]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMood(key)}
                  className="rounded-full px-2 py-1 text-[11px] font-medium transition-colors"
                  style={{
                    backgroundColor: mood === key ? m.color : 'rgba(58,46,31,0.06)',
                    color: mood === key ? '#fff' : 'var(--garden-ink)',
                  }}
                >
                  {m.emoji} {m.label}
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={run}
            disabled={isGenerating}
            className="w-full gap-2"
            style={{ backgroundColor: 'var(--garden-rust)', color: '#faf4e6', border: 'none' }}
          >
            <Sparkles className="h-4 w-4" /> Поехали!
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
