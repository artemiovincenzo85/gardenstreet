import ZAI from 'z-ai-web-dev-sdk'

/**
 * Создаёт инстанс ZAI для работы с LLM.
 *
 * На Vercel/production: читает ключи из env-переменных
 *   ZAI_API_KEY  — API-ключ Z.ai
 *   ZAI_BASE_URL — базовый URL (по умолчанию https://api.z.ai/v1)
 *
 * В sandbox Z.ai: fallback на ZAI.create() (читает .z-ai-config из файла)
 *
 * Если ключей нет — вернёт null, и фичи LLM (генерация скандалов, сплетни)
 * будут отключены. Остальное приложение (карта, персонажи, хроника) работает.
 */
let zaiInstance: ZAI | null = null
let zaiInitFailed = false

export async function getZai(): Promise<ZAI | null> {
  if (zaiInitFailed) return null
  if (zaiInstance) return zaiInstance

  // 1) Пробуем env-переменные (Vercel / production)
  const envKey = process.env.ZAI_API_KEY
  const envUrl = process.env.ZAI_BASE_URL || 'https://api.z.ai/v1'
  if (envKey) {
    try {
      // @ts-expect-error — конструктор ZAI принимает {baseUrl, apiKey}
      zaiInstance = new ZAI({ baseUrl: envUrl, apiKey: envKey })
      return zaiInstance
    } catch (e) {
      console.error('[zai] Не удалось создать инстанс из env:', e)
    }
  }

  // 2) Fallback: ZAI.create() — читает .z-ai-config (sandbox Z.ai)
  try {
    zaiInstance = await ZAI.create()
    return zaiInstance
  } catch (e) {
    console.error('[zai] Конфиг не найден. Задайте ZAI_API_KEY env-переменную или создайте .z-ai-config')
    zaiInitFailed = true
    return null
  }
}

/**
 * Проверяет, доступен ли LLM (для UI — можно скрыть кнопки генерации).
 */
export function isLlmAvailable(): boolean {
  return !zaiInitFailed && (!!process.env.ZAI_API_KEY || zaiInstance !== null)
}
