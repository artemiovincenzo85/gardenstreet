// Общие типы для игры Гарден-стрит

export type Trait = {
  черты: string[]
  слабости: string[]
}

export type Character = {
  id: string
  slug: string
  name: string
  role: string
  home: { slug: string; name: string; emoji: string } | null
  work: { slug: string; name: string; emoji: string } | null
  description: string
  avatar: string
  portrait: string | null
  catchphrase: string | null
  traits: Trait
  mood: number
  reputation: number
  color: string
}

export type LocationInfo = {
  slug: string
  name: string
  emoji: string
}

export type EventItem = {
  id: string
  day: number
  title: string
  content: string
  mood: string
  intensity: number
  location: LocationInfo | null
  participants: Array<{
    slug: string
    name: string
    avatar: string
    color: string
    portrait: string | null
  }>
  createdAt: string
}

export type GameState = {
  day: number
  tension: number
  scandals: number
  weather: string
  totalEvents: number
  todayEvents: number
  avgMood: number
}

export type Mood = 'скандал' | 'бытовой' | 'романтический' | 'криминал' | 'мистика' | 'семейный'

export const MOOD_META: Record<string, { emoji: string; color: string; label: string }> = {
  скандал: { emoji: '🔥', color: '#c0392b', label: 'Скандал' },
  бытовой: { emoji: '🍻', color: '#7f8c4a', label: 'Бытовой' },
  романтический: { emoji: '💘', color: '#c45a7a', label: 'Романтика' },
  криминал: { emoji: '🚔', color: '#34495e', label: 'Криминал' },
  мистика: { emoji: '🔮', color: '#7a5ca8', label: 'Мистика' },
  семейный: { emoji: '👨‍👩‍👦', color: '#b8860b', label: 'Семейный' },
}
