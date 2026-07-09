import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeedData } from '@/lib/seed'

// Переход на следующий день: день++, лёгкий спад напряжения, небольшие изменения настроения
export async function POST() {
  await ensureSeedData()
  const state = await db.gameState.findUnique({ where: { id: 'singleton' } })
  if (!state) return NextResponse.json({ error: 'no state' }, { status: 500 })

  // Ночью напряжение слегка спадает
  const newTension = Math.max(0, state.tension - Math.round(5 + Math.random() * 8))

  // Настроение персонажей слегка дрейфит к 50 (равновесие)
  const chars = await db.character.findMany()
  for (const c of chars) {
    const drift = Math.round((50 - c.mood) * 0.15) // притяжение к середине
    const noise = Math.round((Math.random() - 0.5) * 8)
    const newMood = Math.max(0, Math.min(100, c.mood + drift + noise))
    if (newMood !== c.mood) {
      await db.character.update({ where: { id: c.id }, data: { mood: newMood } })
    }
  }

  await db.gameState.update({
    where: { id: 'singleton' },
    data: {
      day: state.day + 1,
      tension: newTension,
    },
  })

  return NextResponse.json({
    day: state.day + 1,
    tension: newTension,
    message: `Настал день ${state.day + 1}. Улица Гарден-стрит проснулась. Кто-то с бодуна, кто-то с похмелья, а кто-то — с новыми силами для скандала.`,
  })
}
