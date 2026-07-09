'use client'

import { motion } from 'framer-motion'

export function TensionMeter({ value, day }: { value: number; day: number }) {
  const v = Math.max(0, Math.min(100, value))
  const label =
    v < 20 ? 'Тишь да благодать' : v < 40 ? 'Шебуршится' : v < 60 ? 'Пахнет жареным' : v < 80 ? 'Градус прет!' : 'Третья мировая'

  const emoji = v < 20 ? '😌' : v < 40 ? '😏' : v < 60 ? '😬' : v < 80 ? '🔥' : '💥'

  return (
    <div className="flex flex-col gap-1 min-w-[180px]">
      <div className="flex items-center justify-between text-xs" style={{ color: 'var(--garden-ink-soft)' }}>
        <span className="font-medium uppercase tracking-wide">Градус улицы</span>
        <span className="tabular-nums font-semibold">{v}/100 {emoji}</span>
      </div>
      <div className="h-3 w-full rounded-full overflow-hidden border" style={{ borderColor: 'rgba(58,46,31,0.2)', background: 'rgba(58,46,31,0.06)' }}>
        <motion.div
          className="h-full tension-bar rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${v}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
        />
      </div>
      <div className="text-[11px] italic" style={{ color: 'var(--garden-ink-soft)' }}>
        День {day} · {label}
      </div>
    </div>
  )
}
