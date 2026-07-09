import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeedData } from '@/lib/seed'

export async function GET() {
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
}
