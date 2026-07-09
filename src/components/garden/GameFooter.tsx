'use client'

import { useGame } from '@/lib/store'

export function GameFooter() {
  const state = useGame((s) => s.state)
  const events = useGame((s) => s.events)

  return (
    <footer
      className="mt-auto border-t"
      style={{
        backgroundColor: 'rgba(58,46,31,0.95)',
        borderColor: 'rgba(250,244,230,0.1)',
        color: '#e8dcc0',
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-bold">🍾 Гарден-стрит</span>
          <span className="opacity-60">·</span>
          <span className="opacity-80">
            Симен-симен, всё путём. Сценарии пишет ИИ, герои — сами.
          </span>
        </div>
        <div className="flex items-center gap-3 opacity-80">
          {state && (
            <>
              <span>📅 День {state.day}</span>
              <span>·</span>
              <span>🔥 {state.tension}/100</span>
              <span>·</span>
              <span>🎭 {state.scandals} скандалов</span>
              <span>·</span>
              <span>📜 {events.length} в хронике</span>
            </>
          )}
        </div>
      </div>
    </footer>
  )
}
