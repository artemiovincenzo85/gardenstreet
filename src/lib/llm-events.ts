import ZAI from 'z-ai-web-dev-sdk'
import { db } from './db'
import { fixNames } from './names'
import { getZai } from './zai-instance'

export type GeneratedEvent = {
  title: string
  content: string
  mood: string
  intensity: number
  participantSlugs: string[]
  effects: { slug: string; moodDelta: number; reputationDelta: number }[]
}

const MOODS = ['скандал', 'бытовой', 'романтический', 'криминал', 'мистика', 'семейный']

// Резервные сценарии (если LLM недоступен на Vercel без ключа)
const FALLBACK_EVENTS = [
  {
    title: 'Очередной скандал на Гарден-стрит',
    content: 'Валера опять заорал «проститутка!» на весь квартал. Валентина пырнула вилкой в его сторону, а красотка Оля лишь вздохнула, поливая цветочки. Приправа хихикнул и попросил сотку за подробности.',
    mood: 'скандал',
    intensity: 60,
  },
  {
    title: 'Сырный инцидент',
    content: 'Ольга молочница привезла свежий сыр на базу, но Бубырь «случайно» наступил на головку. Анатолий тут же включил счётчик «элитного ущерба». Михаил ахнул: «Это же импорт!» — хотя это был обычный домашний.',
    mood: 'криминал',
    intensity: 55,
  },
  {
    title: 'Кашель Вики сорвал заселение',
    content: 'Вика закашляла так, что гости с чемоданами попятились. Ника покраснела и стала извиняться за мать. Анатолий шепнул Михаилу: «Это элитный курортный спа-звук, доплата 500 рублей».',
    mood: 'бытовой',
    intensity: 40,
  },
]

function buildPrompt(params: {
  day: number
  tension: number
  characters: Array<{ slug: string; name: string; role: string; description: string; mood: number; reputation: number; catchphrase?: string | null }>
  locations: Array<{ slug: string; name: string; description: string }>
  locationSlug?: string | null
  participantSlugs?: string[]
  focusMood?: string
  megaScandal?: boolean
}): string {
  const { day, tension, characters, locations, locationSlug, participantSlugs, focusMood, megaScandal } = params

  const focusLoc = locationSlug ? locations.find((l) => l.slug === locationSlug) : null
  const focusChars = participantSlugs?.length
    ? characters.filter((c) => participantSlugs.includes(c.slug))
    : null

  const charList = (focusChars ?? characters)
    .map(
      (c) =>
        `- ${c.name} (slug: ${c.slug}): ${c.role}. ${c.description} Настроение: ${c.mood}/100, репутация: ${c.reputation}/100. Коронная фраза: «${c.catchphrase ?? '—'}»`,
    )
    .join('\n')

  const locList = locations
    .map((l) => `- ${l.name} (slug: ${l.slug}): ${l.description}`)
    .join('\n')

  const focusLine = focusLoc
    ? `\nСЦЕНА происходит на локации: ${focusLoc.name}. ${focusLoc.description}`
    : '\nСЦЕНА происходит там, где логично по сюжету.'

  const moodLine = focusMood ? `\nЖелаемый тип события: «${focusMood}».` : ''

  const sceneInstr = megaScandal
    ? 'Придумай ОДНО БОЛЬШОЕ сумасшедшее событие — МЕГА-СКАНДАЛ, в который втянуто МАКСИМУМ персонажей из списка (4-7 штук). Это должна быть всеобщая катавасия: кто-то кричит, кто-то ревнует, кто-то крадёт, кто-то мирит, кто-то подливает масла в огонь. Валера обязательно орёт «проститутка!» в воздух или на кого-то. 4-6 предложений, хаос и юмор.'
    : 'Придумай ОДНО короткое смешное событие этого дня на улице Гарден-стрит с участием 2-4 персонажей из списка выше. Событие должно быть живым, с диалогом или действием, отражать характеры героев. Не более 3-4 предложений. Юмор должен быть тонким и добрым, не унижающим.'

  const intensityLine = megaScandal
    ? '"intensity": число от 70 до 95 (градус мега-скандала),'
    : '"intensity": число от 10 до 95 (градус скандала),'

  return `Ты — сценарист юмористического веб-сериала «Гарден-стрит» про русских алкашей Валеру и Валентину, их соседей и работников псевдоэлитной базы отдыха «Вилла Тварина». Стиль: тёплая бытовая сатира в духе «Наша Раша» и «Счастливы вместе», без пошлости и мата, с колоритными русскими выражениями типа «ирод», «карась», «проститутка» (как ругательство в воздух).

ТЕКУЩИЙ ДЕНЬ: ${day}
ГРАДУС НАПРЯЖЕНИЯ НА УЛИЦЕ: ${tension}/100

ПЕРСОНАЖИ:
${charList}

ЛОКАЦИИ:
${locList}
${focusLine}${moodLine}

${sceneInstr}

Верни СТРОГО валидный JSON без markdown и без пояснений, в формате:
{
  "title": "короткий цепляющий заголовок (5-8 слов)",
  "content": "описание события с юмором",
  "mood": "один из: ${MOODS.join(' | ')}",
  ${intensityLine}
  "participantSlugs": ["slug1", "slug2"],
  "effects": [
    { "slug": "slug1", "moodDelta": -8, "reputationDelta": 3 }
  ]
}
Все slug в participantSlugs и effects должны быть из списка персонажей выше. deltas — целые числа от -15 до 15, БЕЗ знака плюс у положительных (пиши 5, а не +5).

ВАЖНО по именам (два РАЗНЫХ человека — не путать!):
- Блондинку-красавицу называй ТОЛЬКО «красотка Оля» (никогда «Оля» без «красотка», никогда «Ольга», никогда «Ола») — во всех падежах: красотка Оля, красотку Олю, красотке Оле, красоткой Олей, красотки Оли.
- Молочницу-сыровара называй ТОЛЬКО «Ольга молочница» или просто «Швырева» (никогда «Ольга Швырева», никогда bare «Ольга») — падежи: Ольга молочница / Ольгу молочницу / Ольге молочнице / Ольгой молочницей / Ольги молочницы. Можно также «Швырева» / «Швыреву» / «Швыревой».
- Никогда не пиши просто «Ольга» или просто «Оля» — это создаст путаницу.
Пиши текст ТОЛЬКО на русском языке, никаких китайских/иностранных иероглифов.`
}

/**
 * Санирует JSON от типичных невалидностей LLM:
 * - "key": +5  →  "key": 5   (ведущий плюс у чисел)
 * - trailing commas перед } или ]
 * - одинарные кавычки → двойные
 */
function sanitizeLlmJson(s: string): string {
  return s
    // Убираем ведущие плюсы у чисел: ": +5" → ": 5", но оставляем "-5" и экспоненты
    .replace(/(:\s*)\+(\d)/g, '$1$2')
    // Убираем trailing commas: ,] или ,}
    .replace(/,(\s*[}\]])/g, '$1')
    // Одинарные кавычки строк → двойные (осторожно, только для простых случаев)
    .replace(/'([^']*)'/g, '"$1"')
}

/**
 * Постобработка имён вынесена в src/lib/names.ts (используется и в gossip route).
 */

export async function generateScandalEvent(opts: {
  locationSlug?: string | null
  participantSlugs?: string[]
  focusMood?: string
  megaScandal?: boolean
}): Promise<GeneratedEvent> {
  const [characters, locations, gameState] = await Promise.all([
    db.character.findMany(),
    db.location.findMany(),
    db.gameState.findUnique({ where: { id: 'singleton' } }),
  ])

  if (!gameState) throw new Error('Game state not initialized')

  const prompt = buildPrompt({
    day: gameState.day,
    tension: gameState.tension,
    characters,
    locations,
    locationSlug: opts.locationSlug ?? null,
    participantSlugs: opts.participantSlugs,
    focusMood: opts.focusMood,
    megaScandal: opts.megaScandal,
  })

  const zai = await getZai()
  if (!zai) {
    // LLM недоступен (нет ключа на Vercel) — возвращаем резервный сценарий
    const fallback = FALLBACK_EVENTS[Math.floor(Math.random() * FALLBACK_EVENTS.length)]
    const validSlugs = characters.map((c) => c.slug)
    const sampleSlugs = [...validSlugs].sort(() => Math.random() - 0.5).slice(0, opts.megaScandal ? 5 : 2)
    return {
      title: fallback.title,
      content: fallback.content,
      mood: opts.focusMood && MOODS.includes(opts.focusMood) ? opts.focusMood : fallback.mood,
      intensity: opts.megaScandal ? 85 : fallback.intensity,
      participantSlugs: sampleSlugs,
      effects: sampleSlugs.map((slug) => ({
        slug,
        moodDelta: Math.floor(Math.random() * 21) - 10,
        reputationDelta: Math.floor(Math.random() * 11) - 5,
      })),
    }
  }
  const completion = await zai.chat.completions.create({
    messages: [
      {
        role: 'assistant',
        content:
          'Ты талантливый сценарист сатирических скетчей. Всегда отвечаешь только валидным JSON, без markdown и лишнего текста.',
      },
      { role: 'user', content: prompt },
    ],
    thinking: { type: 'disabled' },
  })

  const raw = completion.choices[0]?.message?.content?.trim() ?? ''
  // Очистка от возможного markdown-обёртывания
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/i, '')
    .trim()

  let parsed: GeneratedEvent
  try {
    parsed = JSON.parse(cleaned)
  } catch (e) {
    // Fallback: извлекаем JSON-блок и санируем типичные невалидности LLM
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (!match) throw new Error('LLM не вернула валидный JSON: ' + cleaned.slice(0, 200))
    const sanitized = sanitizeLlmJson(match[0])
    try {
      parsed = JSON.parse(sanitized)
    } catch (e2) {
      throw new Error('LLM вернула невалидный JSON даже после sanitize: ' + sanitized.slice(0, 200))
    }
  }

  // Валидация и нормализация
  if (!parsed.title || !parsed.content) {
    throw new Error('LLM вернула неполные данные')
  }
  // Постобработка имён: «Ольга» без «Швырева» → «Ольга Швырева» (не путать с Олей-блондинкой)
  // Также исправляем опечатку «Ола» → «Оля» и удаляем любые китайские иероглифы
  parsed.title = fixNames(parsed.title)
  parsed.content = fixNames(parsed.content)
  if (!Array.isArray(parsed.participantSlugs)) parsed.participantSlugs = []
  if (!Array.isArray(parsed.effects)) parsed.effects = []
  if (typeof parsed.intensity !== 'number') parsed.intensity = 50
  parsed.intensity = Math.max(5, Math.min(95, Math.round(parsed.intensity)))
  if (!MOODS.includes(parsed.mood)) parsed.mood = 'бытовой'

  const validSlugs = new Set(characters.map((c) => c.slug))
  parsed.participantSlugs = parsed.participantSlugs.filter((s: string) => validSlugs.has(s))
  if (parsed.participantSlugs.length === 0) {
    // если LLM не дала валидных — берём 2 случайных
    const sample = [...validSlugs].sort(() => Math.random() - 0.5).slice(0, 2)
    parsed.participantSlugs = sample
  }
  parsed.effects = parsed.effects
    .filter((e: { slug: string }) => validSlugs.has(e.slug))
    .map((e: { slug: string; moodDelta?: number; reputationDelta?: number }) => ({
      slug: e.slug,
      moodDelta: Math.max(-15, Math.min(15, Number(e.moodDelta) || 0)),
      reputationDelta: Math.max(-15, Math.min(15, Number(e.reputationDelta) || 0)),
    }))

  return parsed
}

// Сохранение сгенерированного события в БД + обновление персонажей и tension
export async function persistEvent(ev: GeneratedEvent, locationSlug?: string | null) {
  const gameState = await db.gameState.findUnique({ where: { id: 'singleton' } })
  if (!gameState) throw new Error('Game state not initialized')

  const location = locationSlug ? await db.location.findUnique({ where: { slug: locationSlug } }) : null

  // Сохраняем событие
  const event = await db.event.create({
    data: {
      day: gameState.day,
      title: ev.title,
      content: ev.content,
      mood: ev.mood,
      intensity: ev.intensity,
      participantSlugs: JSON.stringify(ev.participantSlugs),
      locationId: location?.id ?? null,
    },
  })

  // Применяем эффекты к персонажам
  for (const eff of ev.effects) {
    const ch = await db.character.findUnique({ where: { slug: eff.slug } })
    if (!ch) continue
    await db.character.update({
      where: { slug: eff.slug },
      data: {
        mood: Math.max(0, Math.min(100, ch.mood + eff.moodDelta)),
        reputation: Math.max(0, Math.min(100, ch.reputation + eff.reputationDelta)),
      },
    })
  }

  // Обновляем градус напряжения: скандалы повышают, бытовые — умеренно
  const tensionBoost = ev.mood === 'скандал' ? 8 : ev.mood === 'криминал' ? 10 : ev.mood === 'мистика' ? 3 : 4
  const newTension = Math.max(0, Math.min(100, gameState.tension + Math.round(ev.intensity / 12) + tensionBoost))

  await db.gameState.update({
    where: { id: 'singleton' },
    data: {
      tension: newTension,
      scandals: { increment: 1 },
    },
  })

  return { event, newTension }
}
