'use client'

import { MOOD_META } from '@/lib/types'

export function MoodBadge({ mood, intensity }: { mood: string; intensity?: number }) {
  const meta = MOOD_META[mood] ?? { emoji: '✨', color: '#888', label: mood }
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
      style={{
        backgroundColor: `${meta.color}22`,
        color: meta.color,
        border: `1px solid ${meta.color}55`,
      }}
    >
      <span>{meta.emoji}</span>
      <span>{meta.label}</span>
      {typeof intensity === 'number' && (
        <span className="tabular-nums opacity-70">·{intensity}</span>
      )}
    </span>
  )
}
