import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeedData } from '@/lib/seed'

// Рейтинг скандалистов: считаем участие каждого персонажа в событиях + средний градус
export async function GET() {
  try {
    await ensureSeedData()
    const events = await db.event.findMany()
    const chars = await db.character.findMany()

    const stats = new Map<string, { count: number; totalIntensity: number; maxIntensity: number; moods: Record<string, number> }>()
    for (const c of chars) {
      stats.set(c.slug, { count: 0, totalIntensity: 0, maxIntensity: 0, moods: {} })
    }

    for (const ev of events) {
      let slugs: string[] = []
      try {
        slugs = JSON.parse(ev.participantSlugs)
      } catch {
        continue
      }
      for (const slug of slugs) {
        const s = stats.get(slug)
        if (!s) continue
        s.count += 1
        s.totalIntensity += ev.intensity
        s.maxIntensity = Math.max(s.maxIntensity, ev.intensity)
        s.moods[ev.mood] = (s.moods[ev.mood] ?? 0) + 1
      }
    }

    const ranking = chars
      .map((c) => {
        const s = stats.get(c.slug)!
        const avgIntensity = s.count > 0 ? Math.round(s.totalIntensity / s.count) : 0
        const topMood = Object.entries(s.moods).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
        return {
          slug: c.slug,
          name: c.name,
          role: c.role,
          avatar: c.avatar,
          portrait: c.portrait,
          color: c.color,
          scandals: s.count,
          avgIntensity,
          maxIntensity: s.maxIntensity,
          topMood,
          mood: c.mood,
          reputation: c.reputation,
        }
      })
      .sort((a, b) => b.scandals - a.scandals || b.avgIntensity - a.avgIntensity)

    const totalScandals = events.length
    const totalIntensity = events.reduce((a, e) => a + e.intensity, 0)
    const avgTension = events.length > 0 ? Math.round(totalIntensity / events.length) : 0

    return NextResponse.json({
      ranking,
      totalScandals,
      avgTension,
      topScandals: ranking.filter((r) => r.scandals > 0).slice(0, 5),
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown error'
    console.error('[stats] error:', msg)
    return NextResponse.json(
      { error: 'Не удалось загрузить рейтинг. Проверьте подключение к БД.' },
      { status: 500 },
    )
  }
}
