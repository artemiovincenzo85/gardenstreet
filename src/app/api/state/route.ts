import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeedData } from '@/lib/seed'

// Инициализация при первом запросе
async function init() {
  await ensureSeedData()
}

export async function GET() {
  try {
    await init()
    const state = await db.gameState.findUnique({ where: { id: 'singleton' } })
    const totalEvents = await db.event.count()
    const todayEvents = await db.event.count({ where: { day: state?.day ?? 1 } })

    const chars = await db.character.findMany()
    const avgMood = chars.length
      ? Math.round(chars.reduce((a, c) => a + c.mood, 0) / chars.length)
      : 50

    return NextResponse.json({
      day: state?.day ?? 1,
      tension: state?.tension ?? 0,
      scandals: state?.scandals ?? 0,
      weather: state?.weather ?? 'sun',
      totalEvents,
      todayEvents,
      avgMood,
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown error'
    console.error('[state] error:', msg)
    return NextResponse.json(
      { error: 'База данных недоступна. Проверьте DATABASE_URL и DATABASE_AUTH_TOKEN.' },
      { status: 500 },
    )
  }
}
