'use client'

import { Button } from '@/components/ui/button'
import { useGame } from '@/lib/store'
import { Megaphone, Loader2 } from 'lucide-react'

// Кнопка-пасхалка «ПРОСТИТУУУТКА» — мгновенный мега-скандал всех со всеми
export function MegaScandalButton() {
  const generateScandal = useGame((s) => s.generateScandal)
  const isGenerating = useGame((s) => s.isGenerating)

  return (
    <Button
      disabled={isGenerating}
      onClick={() => generateScandal({ megaScandal: true })}
      className="gap-2 scandal-pulse"
      style={{
        background: 'linear-gradient(135deg, #c0392b 0%, #a8542a 50%, #b8860b 100%)',
        color: '#faf4e6',
        border: '2px solid #faf4e6',
        fontWeight: 800,
        letterSpacing: '0.02em',
        boxShadow: '0 2px 8px rgba(192,57,43,0.4)',
      }}
      title="Валера орёт ПРОСТИТУУУТКУ — и вся улица взрывается! Мгновенный мега-скандал всех со всеми."
    >
      {isGenerating ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Megaphone className="h-4 w-4" />
      )}
      {isGenerating ? 'Валера набирает воздух...' : 'ПРОСТИТУУУТКА!!!'}
    </Button>
  )
}
