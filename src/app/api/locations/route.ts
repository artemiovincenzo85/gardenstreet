import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeedData } from '@/lib/seed'

export async function GET() {
  try {
    await ensureSeedData()
    const locs = await db.location.findMany({
      include: {
        residents: true,
        workers: true,
        events: { orderBy: { createdAt: 'desc' }, take: 5 },
      },
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(locs)
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown error'
    console.error('[locations] error:', msg)
    return NextResponse.json(
      { error: 'Не удалось загрузить локации. Проверьте подключение к БД.' },
      { status: 500 },
    )
  }
}
