import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeedData } from '@/lib/seed'

export async function GET(req: NextRequest) {
  try {
    await ensureSeedData()
    const limit = Number(req.nextUrl.searchParams.get('limit') ?? 30)
    const events = await db.event.findMany({
      orderBy: { createdAt: 'desc' },
      take: Math.min(100, Math.max(1, limit)),
      include: { location: true },
    })

    // Подгружаем участников
    const allSlugs = new Set<string>()
    for (const e of events) {
      try {
        const slugs = JSON.parse(e.participantSlugs) as string[]
        slugs.forEach((s) => allSlugs.add(s))
      } catch {
        /* noop */
      }
    }
    const chars = await db.character.findMany({ where: { slug: { in: [...allSlugs] } } })
    const charMap = new Map(chars.map((c) => [c.slug, c]))

    return NextResponse.json(
      events.map((e) => {
        let participants: string[] = []
        try {
          participants = JSON.parse(e.participantSlugs) as string[]
        } catch {
          participants = []
        }
        return {
          id: e.id,
          day: e.day,
          title: e.title,
          content: e.content,
          mood: e.mood,
          intensity: e.intensity,
          location: e.location
            ? { slug: e.location.slug, name: e.location.name, emoji: e.location.emoji }
            : null,
          participants: participants
            .map((s) => charMap.get(s))
            .filter(Boolean)
            .map((c) => ({
              slug: c!.slug,
              name: c!.name,
              avatar: c!.avatar,
              color: c!.color,
              portrait: c!.portrait,
            })),
          createdAt: e.createdAt,
        }
      }),
    )
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown error'
    console.error('[events] error:', msg)
    return NextResponse.json(
      { error: 'Не удалось загрузить события. Проверьте подключение к БД.' },
      { status: 500 },
    )
  }
}
