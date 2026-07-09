'use client'

import { WEATHER_META, type WeatherCode } from '@/lib/weather'

export function WeatherBadge({ weather }: { weather: string }) {
  const code = (weather as WeatherCode) ?? 'sun'
  const meta = WEATHER_META[code] ?? WEATHER_META.sun
  return (
    <div
      className="group relative flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{
        backgroundColor: 'rgba(58,46,31,0.08)',
        color: 'var(--garden-ink)',
        border: '1px solid rgba(58,46,31,0.15)',
      }}
      title={meta.desc}
    >
      <span className="text-sm">{meta.emoji}</span>
      <span>{meta.label}</span>
    </div>
  )
}
