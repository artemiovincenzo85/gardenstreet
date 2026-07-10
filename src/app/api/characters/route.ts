import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeedData } from '@/lib/seed'

export async function GET() {
  try {
    await ensureSeedData()
    const chars = await db.character.findMany({
      include: { home: true, work: true },
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(
      chars.map((c) => ({
        ...c,
        traits: JSON.parse(c.traits),
      })),
    )
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown error'
    console.error('[characters] error:', msg)
    return NextResponse.json(
      { error: 'Не удалось загрузить персонажей. Проверьте подключение к БД.' },
      { status: 500 },
    )
  }
}
