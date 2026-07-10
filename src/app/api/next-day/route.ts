import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeedData } from '@/lib/seed'
import { randomWeather, WEATHER_META, type WeatherCode } from '@/lib/weather'

// Переход на следующий день: день++, новая погода, лёгкий спад напряжения, дрейф настроения
export async function POST() {
  try {
    await ensureSeedData()
    const state = await db.gameState.findUnique({ where: { id: 'singleton' } })
    if (!state) return NextResponse.json({ error: 'no state' }, { status: 500 })

    // Новая погода (не такая как вчера в 60% случаев)
    const prevWeather = state.weather as WeatherCode
    let newWeather = randomWeather()
    if (newWeather === prevWeather && Math.random() < 0.6) {
      newWeather = randomWeather()
    }
    const wmeta = WEATHER_META[newWeather]

    // Ночью напряжение слегка спадает, но погода может поднять
    const baseDrop = Math.round(5 + Math.random() * 8)
    const newTension = Math.max(0, Math.min(100, state.tension - baseDrop + wmeta.tensionMod))

    // Настроение персонажей слегка дрейфит к 50 (равновесие) + влияние погоды
    const chars = await db.character.findMany()
    for (const c of chars) {
      const drift = Math.round((50 - c.mood) * 0.15)
      const noise = Math.round((Math.random() - 0.5) * 8)
      const newMood = Math.max(0, Math.min(100, c.mood + drift + noise + wmeta.moodMod))
      if (newMood !== c.mood) {
        await db.character.update({ where: { id: c.id }, data: { mood: newMood } })
      }
    }

    await db.gameState.update({
      where: { id: 'singleton' },
      data: {
        day: state.day + 1,
        tension: newTension,
        weather: newWeather,
      },
    })

    return NextResponse.json({
      day: state.day + 1,
      tension: newTension,
      weather: newWeather,
      weatherDesc: wmeta.desc,
      message: `Настал день ${state.day + 1}. ${wmeta.emoji} ${wmeta.label}. ${wmeta.desc}`,
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown error'
    console.error('[next-day] error:', msg)
    return NextResponse.json(
      { error: 'Не удалось перейти на следующий день. Проверьте подключение к БД.' },
      { status: 500 },
    )
  }
}
