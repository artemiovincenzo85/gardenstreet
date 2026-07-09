import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeedData } from '@/lib/seed'

export async function GET() {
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
}
