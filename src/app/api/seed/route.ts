import { NextResponse } from 'next/server'
import { reseed } from '@/lib/seed'

// Полный сброс игры к каноничному стартовому состоянию
export async function POST() {
  await reseed()
  return NextResponse.json({ ok: true, message: 'Гарден-стрит пересоздан. День 1.' })
}
