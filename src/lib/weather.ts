// Мета-данные погоды для Гарден-стрит

export type WeatherCode = 'sun' | 'cloud' | 'rain' | 'snow' | 'storm' | 'heat'

export const WEATHER_META: Record<WeatherCode, {
  emoji: string
  label: string
  desc: string
  moodMod: number // влияние на дрейф настроения
  tensionMod: number // влияние на градус
}> = {
  sun: {
    emoji: '☀️',
    label: 'Солнцепёк',
    desc: 'Жарит так, что Валера трезвеет против воли. Пластиковые бутылки плавятся.',
    moodMod: 2,
    tensionMod: -2,
  },
  cloud: {
    emoji: '☁️',
    label: 'Пасмурно',
    desc: 'Небо как валентинин платок. Никто не рыпается, но все на взводе.',
    moodMod: 0,
    tensionMod: 0,
  },
  rain: {
    emoji: '🌧️',
    label: 'Дождь',
    desc: 'Лужи размером с базу отдыха. Вика курит под навесом, Валера мокнет и орёт.',
    moodMod: -3,
    tensionMod: 3,
  },
  snow: {
    emoji: '❄️',
    label: 'Снег',
    desc: 'Иван чистит дорогу, Ольга Швырева кутается в платок. Валера использует пятёрку как санки.',
    moodMod: -1,
    tensionMod: 1,
  },
  storm: {
    emoji: '⛈️',
    label: 'Гроза',
    desc: 'Молнии бьют в гипсокартонные колонны «Виллы Тварина». Михаил крестится, Анатолий считает убытки.',
    moodMod: -5,
    tensionMod: 8,
  },
  heat: {
    emoji: '🥵',
    label: 'Жара',
    desc: 'Духота такая, что даже корова Зинаида отказывается доиться. Все на нервах.',
    moodMod: -4,
    tensionMod: 6,
  },
}

export const WEATHER_LIST: WeatherCode[] = ['sun', 'sun', 'cloud', 'cloud', 'rain', 'snow', 'storm', 'heat']

export function randomWeather(): WeatherCode {
  return WEATHER_LIST[Math.floor(Math.random() * WEATHER_LIST.length)]
}
