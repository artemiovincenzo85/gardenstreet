import { NextResponse } from 'next/server'
import { reseed } from '@/lib/seed'

// Полный сброс игры к каноничному стартовому состоянию
export async function POST() {
  try {
    await reseed()
    return NextResponse.json({ ok: true, message: 'Гарден-стрит пересоздан. День 1.' })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown error'
    console.error('[seed] error:', msg)
    return NextResponse.json(
      { error: 'Не удалось сбросить игру. Проверьте подключение к БД.' },
      { status: 500 },
    )
  }
}
