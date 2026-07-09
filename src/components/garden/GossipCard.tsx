'use client'

import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useGame } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Loader2, MessageCircleHeart, RefreshCw } from 'lucide-react'

export function GossipCard() {
  const gossip = useGame((s) => s.gossip)
  const fetchGossip = useGame((s) => s.fetchGossip)
  const isFetching = useGame((s) => s.isFetchingGossip)
  const day = useGame((s) => s.state?.day ?? 1)

  return (
    <div
      className="rounded-2xl border shadow-md overflow-hidden garden-paper"
      style={{ borderColor: 'rgba(58,46,31,0.18)' }}
    >
      {/* Шапка */}
      <div
        className="flex items-center justify-between gap-2 border-b px-4 py-2.5"
        style={{
          borderColor: 'rgba(58,46,31,0.15)',
          background: 'linear-gradient(90deg, rgba(168,92,44,0.15), rgba(168,92,44,0.05))',
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-full text-lg"
            style={{ backgroundColor: 'var(--garden-rust)', color: '#faf4e6' }}
          >
            🧕
          </div>
          <div className="leading-tight">
            <h3 className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--garden-ink)' }}>
              Слух от Ольги молочницы
            </h3>
            <p className="text-[10px]" style={{ color: 'var(--garden-ink-soft)' }}>
              день {day} · «а я те говорю...»
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => fetchGossip()}
          disabled={isFetching}
          className="h-7 gap-1 px-2"
          style={{ color: 'var(--garden-rust)' }}
          title="Подслушать новый слух"
        >
          {isFetching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
        </Button>
      </div>

      {/* Контент */}
      <div className="p-4">
        <AnimatePresence mode="wait">
          {gossip ? (
            <motion.div
              key={gossip.gossip + gossip.day}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: 'spring', stiffness: 200, damping: 22 }}
            >
              <div
                className="mb-3 flex items-start gap-2 rounded-lg p-3"
                style={{ backgroundColor: 'rgba(168,92,44,0.08)', borderLeft: '3px solid var(--garden-rust)' }}
              >
                <MessageCircleHeart className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--garden-rust)' }} />
                <p className="text-sm italic leading-relaxed" style={{ color: 'var(--garden-ink)' }}>
                  «{gossip.gossip}»
                </p>
              </div>
              {/* Жертвы сплетни */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--garden-ink-soft)' }}>
                  Про кого:
                </span>
                {gossip.victims.map((v) => (
                  <div
                    key={v.slug}
                    className="flex items-center gap-1 rounded-full pl-0.5 pr-2 py-0.5"
                    style={{ backgroundColor: `${v.color}22`, border: `1px solid ${v.color}55` }}
                  >
                    <span
                      className="relative inline-block h-5 w-5 overflow-hidden rounded-full"
                      style={{ backgroundColor: v.color }}
                    >
                      {v.portrait ? (
                        <Image src={v.portrait} alt={v.name} fill sizes="20px" className="object-cover" unoptimized />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-[10px]">{v.avatar}</span>
                      )}
                    </span>
                    <span className="text-[11px] font-medium" style={{ color: 'var(--garden-ink)' }}>
                      {v.name}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-2 text-center"
            >
              <p className="mb-2 text-sm" style={{ color: 'var(--garden-ink-soft)' }}>
                Ольга молочница пока не подслушала ничего интересного...
              </p>
              <Button
                onClick={() => fetchGossip()}
                disabled={isFetching}
                size="sm"
                className="gap-1.5"
                style={{ backgroundColor: 'var(--garden-rust)', color: '#faf4e6', border: 'none' }}
              >
                {isFetching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MessageCircleHeart className="h-3.5 w-3.5" />}
                Подслушать у забора
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
