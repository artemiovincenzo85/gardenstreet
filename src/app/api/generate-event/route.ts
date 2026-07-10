import { NextRequest, NextResponse } from 'next/server'
import { generateScandalEvent, persistEvent } from '@/lib/llm-events'
import { ensureSeedData } from '@/lib/seed'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    await ensureSeedData()
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown error'
    console.error('[generate-event] seed error:', msg)
    return NextResponse.json(
      { error: 'База данных недоступна. Проверьте DATABASE_URL и DATABASE_AUTH_TOKEN на Vercel.' },
      { status: 500 },
    )
  }

  try {
    let body: { locationSlug?: string; participantSlugs?: string[]; focusMood?: string; megaScandal?: boolean } = {}
    try {
      body = await req.json()
    } catch {
      /* empty body is fine */
    }

    // Для мега-скандала: передаём ВСЕХ персонажей как возможных участников
    let participantSlugs = body.participantSlugs
    if (body.megaScandal) {
      const allChars = await db.character.findMany({ select: { slug: true } })
      participantSlugs = allChars.map((c) => c.slug)
    }

    const generated = await generateScandalEvent({
      locationSlug: body.locationSlug,
      participantSlugs,
      focusMood: body.focusMood ?? (body.megaScandal ? 'скандал' : undefined),
      megaScandal: body.megaScandal,
    })

    const { event, newTension } = await persistEvent(generated, body.locationSlug)

    // Подгружаем участников для ответа (с защитой от падения JSON.parse)
    let slugs: string[] = []
    try {
      slugs = JSON.parse(event.participantSlugs) as string[]
    } catch {
      slugs = []
    }
    const chars = await db.character.findMany({ where: { slug: { in: slugs } } })

    return NextResponse.json({
      event: {
        id: event.id,
        day: event.day,
        title: event.title,
        content: event.content,
        mood: event.mood,
        intensity: event.intensity,
        participants: chars.map((c) => ({
          slug: c.slug,
          name: c.name,
          avatar: c.avatar,
          color: c.color,
          portrait: c.portrait,
          mood: c.mood,
          reputation: c.reputation,
        })),
        effects: generated.effects,
      },
      newTension,
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown error'
    console.error('[generate-event] error:', msg)
    // Возвращаем чистый JSON даже при ошибке LLM — фронтенд покажет toast
    return NextResponse.json(
      { error: 'Не удалось сгенерировать скандал. Попробуйте ещё раз.' },
      { status: 500 },
    )
  }
}
