import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeedData } from '@/lib/seed'
import { WEATHER_META, type WeatherCode } from '@/lib/weather'
import { fixNames } from '@/lib/names'
import { getZai } from '@/lib/zai-instance'

// «Слух от Ольги молочницы» — короткая колоритная сплетня про случайного жителя
export async function POST() {
  try {
    await ensureSeedData()
    const [chars, state] = await Promise.all([
      db.character.findMany(),
      db.gameState.findUnique({ where: { id: 'singleton' } }),
    ])
    if (chars.length === 0) {
      return NextResponse.json({ error: 'no characters' }, { status: 500 })
    }

    // Выбираем 1-2 случайных жертвы сплетни
    const shuffled = [...chars].sort(() => Math.random() - 0.5)
    const victims = shuffled.slice(0, 1 + Math.floor(Math.random() * 2))
    const victimInfo = victims
      .map((v) => `${v.name} (${v.role}): ${v.description}`)
      .join('\n')

    const weather = (state?.weather ?? 'sun') as WeatherCode
    const wmeta = WEATHER_META[weather]

    const prompt = `Ты — Ольга молочница (Швырева), колоритная русская деревенская сплетница с улицы Гарден-стрит. Жена фермера Ивана. Знаешь про всех всё. Говоришь образно, со вкусом, с присказками типа «а я те говорю», «ну чисто», «мало того». Стиль: добродушно-злорадный, без мата, с русским колоритом.

Сегодня ${wmeta.emoji} ${wmeta.label.toLowerCase()} (${wmeta.desc}).
День ${state?.day ?? 1}.

Выдай ОДНУ короткую сплетню (1-2 предложения) про: ${victimInfo}

Это должна быть именно сплетня — услышанное/подмеченное Ольгой молочницей, с её характерной подачей. Может быть правдой, а может и приврано — Ольга молочница не проверяет. Без вступлений вроде «Вот слушайте», сразу суть. Не более 220 символов. Пиши ТОЛЬКО на русском, без китайских иероглифов. Себя называй «Ольга молочница» или «Швырева», блондинку-красавицу — ТОЛЬКО «красотка Оля» (никогда просто «Оля» или «Ольга»). Никогда не путай их.

Ответь СТРОГО одним предложением сплетни, без кавычек и без JSON.`

    const zai = await getZai()
    if (!zai) {
      // LLM недоступен — резервная сплетня
      const fallbackGossips = [
        'А я те говорю, красотка Оля опять цветочки поливает ночью — нечистая, точно говорю!',
        'Ну чисто, Бубырь Михаила на сыр развёл, а Анатолий себе процент содрал, мало того!',
        'Мало того, Вика опять кашляет так, что гости разбегаются, а Ника краснеет за мать, иродка!',
        'Слыхали? Приправа у Швыревой творог тырит, а Иван и не видит — на ферме с Зинаидой!',
      ]
      const gossip = fallbackGossips[Math.floor(Math.random() * fallbackGossips.length)]
      return NextResponse.json({
        gossip,
        victims: victims.map((v) => ({ slug: v.slug, name: v.name, avatar: v.avatar, color: v.color, portrait: v.portrait })),
        day: state?.day ?? 1,
      })
    }
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'assistant',
          content:
            'Ты талантливо имитируешь речь русской деревенской сплетницы. Отвечаешь только самой сплетней, без лишних слов.',
        },
        { role: 'user', content: prompt },
      ],
      thinking: { type: 'disabled' },
    })

    let gossip = completion.choices[0]?.message?.content?.trim().replace(/^["«]|["»]$/g, '') ?? ''
    // Постобработка имён: bare «Ольга» → «Ольга Швырева», «Ола» → «Оля», удаление CJK
    gossip = fixNames(gossip)

    return NextResponse.json({
      gossip,
      victims: victims.map((v) => ({ slug: v.slug, name: v.name, avatar: v.avatar, color: v.color, portrait: v.portrait })),
      day: state?.day ?? 1,
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'gossip error'
    console.error('[gossip] error:', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
