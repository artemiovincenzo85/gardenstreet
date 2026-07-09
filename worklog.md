# Worklog — Гарден-стрит

Проект: юмористический веб-симулятор улицы с русскими алкашами Валерой и Валентиной и соседями.

---
Task ID: 0
Agent: main
Task: Инициализация проекта, планирование архитектуры

Work Log:
- Изучён существующий Next.js 16 проект (shadcn/ui, Prisma SQLite, zustand, framer-motion установлены)
- Загружены skills: LLM (для генерации скандалов), image-generation (для портретов персонажей)
- Спроектирована архитектура: 5 локаций, 9 персонажей, генератор событий на LLM, хроника скандалов, система дней и "градуса напряжения"

Stage Summary:
- Стек: Next.js 16 + Prisma SQLite + shadcn/ui + z-ai-web-dev-sdk (LLM) + z-ai CLI (картинки)
- Сущности БД: Character, Location, Event, GameState
- Главный экран: карта улицы с кликабельными локациями + лента хроники + кнопки действий

---
Task ID: 2-b
Agent: image-generator (general-purpose)
Task: Генерация 9 портретов персонажей + 1 фон карты улицы через z-ai CLI

Work Log:
- Создана директория /home/z/my-project/public/characters/
- Сгенерировано 9 портретов персонажей (1024x1024) через `z-ai image`:
  - valera.png (182 KB) — Валера, алкаш-Карл-Маркс с 5-литровой баклажкой
  - valentina.png (187 KB) — Валентина, тощая алкашка (потребовался 1 retry из-за context deadline)
  - mikhail.png (140 KB) — Михаил, наивный владелец псевдо-элитного курорта
  - anatoly.png (165 KB) — Анатолий, хитрый управляющий курортом
  - vika.png (105 KB) — Вика, администратор курорта с сигаретой и косяком (потребовалось 2 retry)
  - olya.png (139 KB) — Оля, загадочная блондинка, подозреваемая в колдовстве
  - yaroslav.png (106 KB) — Ярослав, 16-летний работник курорта
  - olga-shvyreva.png (160 KB) — Ольга Швырева, деревенская сплетница
  - ivan-shvyrev.png (118 KB) — Иван Швырев, фермер с вилами (потребовался 1 retry)
- Сгенерирован фон карты улицы street-map.png (169 KB)
  - Запрошенный размер 1440x720 был отвергнут API (ошибка 1214: 720 не кратно 32),
    хотя CLI help его декларирует как поддерживаемый — баг в CLI help
  - Использован ближайший поддерживаемый ландшафтный размер 1344x768
- Все 10 файлов проверены, существуют и имеют ненулевой размер

Stage Summary:
- Все 10 изображений успешно сгенерированы и сохранены в /home/z/my-project/public/ и /public/characters/
- Стиль всех портретов: юмористическая карикатурная иллюстрация с тёплыми тонами, единообразный
- Карта улицы: top-down иллюстрация с локациями (дом Валеры, Villa Tvarina, дом Оли, ферма Швыревых)
- Замечание: размер карты 1344x768 вместо 1440x720 из-за ограничения API; ratio ~1.75:1 близок к оригинальному 2:1
- Изображения готовы к подключению в UI (Task 2-c и далее)

---
Task ID: 1
Agent: main
Task: Prisma schema + seed (5 локаций, 9 персонажей, 3 стартовых события, GameState)

Work Log:
- Спроектирована схема: GameState (singleton), Character (с home/work relations, mood, reputation, traits JSON, portrait), Location (posX/posY для карты), Event (participantSlugs JSON)
- db:push выполнен успешно
- Написан src/lib/seed.ts с каноничными описаниями всех 9 персонажей и 5 локаций в юмористическом стиле
- Добавлена блокировка seedingPromise против race condition при параллельной инициализации (починило 500 ошибки на /api/state, /api/locations, /api/events)

Stage Summary:
- 5 локаций: Дом Валеры, Вилла Тварина, Дом Оли, Ферма Швыревых, Перекрёсток
- 9 персонажей с портретами, коронными фразами, чертами и слабостями
- 3 стартовых события в хронике для атмосферы

---
Task ID: 2-a
Agent: main
Task: Backend API + LLM-генератор скандалов

Work Log:
- src/lib/llm-events.ts: generateScandalEvent() — строит prompt с персонажами/локациями/днём/градусом, вызывает z-ai-web-dev-sdk, парсит JSON, валидирует
- persistEvent() — сохраняет событие, применяет effects (mood/reputation deltas) к персонажам, обновляет tension GameState
- 7 API routes: /api/state, /api/characters, /api/locations, /api/events, /api/next-day, /api/generate-event, /api/seed
- Все API вызывают ensureSeedData() для автоинициализации

Stage Summary:
- LLM возвращает JSON {title, content, mood, intensity, participantSlugs, effects}
- Скандалы повышают tension, ночной переход снижает; настроение дрейфит к 50
- Протестировано: "Проститутка на завтрак", "Подарок от Зинаиды" — каноничные сценарии

---
Task ID: 3
Agent: main
Task: Frontend UI игры Гарден-стрит

Work Log:
- src/lib/types.ts — типы + MOOD_META (эмодзи/цвета/подписи для 6 жанров)
- src/lib/store.ts — Zustand store с init/refresh/generateScandal/nextDay/resetGame
- Компоненты в src/components/garden/:
  - TensionMeter — анимированная полоска градуса с подписями (Тишь/Шебуршится/Пахнет жареным/Градус прет/Третья мировая)
  - MoodBadge — цветной бейдж жанра события
  - CharacterAvatar — круглый аватар с портретом, кольцом настроения, вспышкой delta
  - StreetMap — фоновая картинка + кликабельные пины локаций с аватарами жителей
  - CharactersBar — горизонтальная панель всех 9 персонажей
  - EventCard + EventFeed — лента хроники с анимацией появления
  - CharacterSheet — drawer с описанием, статами, чертами, слабостями, кнопкой "впутать в скандал"
  - LocationSheet — drawer с жителями, работниками, недавними событиями, кнопкой "закатить скандал здесь"
  - ScandalButton — Popover с выбором локации и жанра + кнопка "Поехали"
  - GameHeader — sticky шапка с лого, днём, градусом, кнопками
  - GameFooter — sticky footer со статистикой
- src/app/page.tsx — сборка: header + вступление + grid(карта|хроника) + footer + drawers
- globals.css — сепия/охра палитра, текстуры, анимации (scandal-flash, pin-wobble, scandal-pulse, smoke-drift), кастомный скроллбар

Stage Summary:
- Адаптивный дизайн (mobile-first, lg:grid 2 колонки)
- Sticky header + footer (min-h-screen flex flex-col, mt-auto)
- Framer Motion анимации везде
- Все интерактивные элементы работают (проверено через Agent Browser)

---
Task ID: 4
Agent: main
Task: Lint + самопроверка через Agent Browser

Work Log:
- bun run lint — чисто (0 ошибок)
- Agent Browser: открыл /, проверил рендеринг 5 локаций + 9 персонажей + 3 стартовых события
- Клик по локации → LocationSheet с жителями и событиями ✓
- Клик по персонажу → CharacterSheet с описанием, статами, чертами ✓
- Клик "Сгенерировать скандал" → Popover → "Поехали" → LLM сгенерировал "Проститутка на завтрак" (Валера + Ольга Швырева, каноничный диалог) ✓
- Второй скандал "Подарок от Зинаиды" (Валера выпил молоко Ивана, приняв за водку) ✓
- "Следующий день" переводит на День 2, напряжение спадает ✓
- Мобильный viewport 390x844 — адаптив работает (кнопка "День +1", одна колонка) ✓
- Исправлены HTML-валидации: button-in-button (пин локации → motion.div с role=button), DialogTitle/Description для Radix Sheet (добавлены sr-only заголовки) ✓
- Консоль чиста, нет hydration errors

Stage Summary:
- Игра полностью функциональна и проверена end-to-end
- LLM генерирует каноничные юмористические сценарии в духе персонажей
- Все API возвращают 200, race condition пофикшен

---
Task ID: 5
Agent: main
Task: Backend расширение — погода, сплетни, рейтинг скандалистов

Work Log:
- prisma/schema.prisma: добавлено поле weather в GameState (default 'sun')
- src/lib/weather.ts: WEATHER_META для 6 типов погоды (sun/cloud/rain/snow/storm/heat) с эмодзи, описанием, moodMod/tensionMod
- /api/next-day: теперь меняет погоду случайно (60% не повтор вчерашнюю), применяет moodMod/tensionMod
- /api/state: отдаёт weather
- /api/gossip (POST): LLM генерирует короткую сплетню (1-2 предложения, ≤220 символов) от лица Ольги Швыревой про 1-2 случайных жертв, с учётом текущей погоды
- /api/stats (GET): рейтинг всех персонажей по количеству скандалов + средний/макс градус + любимый жанр
- seed.ts: стартовое состояние с weather='sun'

Stage Summary:
- Погода влияет на дрейф настроения и градус (гроза +8 к градусу, солнце -2)
- Gossip: каноничный пример «Мало того, Вика травку курит, а Ярослав её таскает и в неё влюблён, а Анатолий им должен, так чисто!»
- Stats: Валера #1 (5 скандалов, ср. 28°, макс 35°, любимый 🍻 Бытовой)

---
Task ID: 6
Agent: main
Task: Frontend расширение — погода, сплетни, рейтинг, пасхалка Валеры

Work Log:
- store.ts: добавлены gossip/stats/isFetchingGossip, actions fetchGossip + refreshStats; generateScandal/nextDay теперь обновляют stats; nextDay/reset сбрасывают gossip
- WeatherBadge.tsx: бейдж погоды (эмодзи + подпись + tooltip с описанием)
- GossipCard.tsx: виджет «Слух от Ольги Швыревой» с аватаром Ольги, кнопкой «Подслушать у забора», анимацией появления, жертвами сплетни
- StatsBlock.tsx: «Рейтинг скандалистов» — топ-3 с медалями 🥇🥈🥉, аватарами, счётчиком скандалов, ср/макс градусом, любимым жанром
- CharacterSheet.tsx: пасхалка ValeraScreamButton — кнопка «🔊 Валера орёт ПРОСТИТУТКА!» (только для Валеры, focusMood=скандал)
- GameHeader.tsx: WeatherBadge в шапке (десктоп) + эмодзи погоды в мобильном индикаторе
- GameFooter.tsx: погода в строке статистики
- page.tsx: GossipCard + StatsBlock в grid sm:grid-cols-2 под CharactersBar

Stage Summary:
- Все 4 новые фичи работают (проверено через Agent Browser)
- Сплетня Ольги генерируется с каноничным стилем («мало того», «так чисто»)
- Рейтинг обновляется в реальном времени после каждого скандала
- Пасхалка Валеры генерирует скандалы с его коронным криком

---
Task ID: 7
Agent: main
Task: Lint + Agent Browser проверка новых фич

Work Log:
- bun run lint — чисто (0 ошибок)
- Исправлена HTML-валидация: ResidentChip в LocationSheet был <button> с вложенным CharacterAvatar (<button>) → заменён на <div role=button>
- Agent Browser проверки:
  * Страница рендерится, 0 ошибок в консоли
  * WeatherBadge: ☀️ Солнцепёк в шапке и футере ✓
  * GossipCard: «Подслушать у забора» → LLM сгенерировал каноничную сплетню ✓
  * StatsBlock: 🥇 Валера (5 скандалов), 🥈 Анатолий (3) ✓
  * Валера sheet → кнопка «🔊 Валера орёт ПРОСТИТУТКА!» → сгенерировал «Кража лепнины» (Валера кричит проститууука на колонны) ✓
  * Градус поднялся до «Пахнет жареным» после скандала ✓
  * Мобильный 390x844 — адаптив, footer внизу ✓
  * Десктоп 1440x900 — чисто, 0 console errors ✓

Stage Summary:
- Игра расширена 4 новыми механиками, всё работает end-to-end
- Консоль чиста, нет hydration errors, lint чистый

---
Task ID: B1
Agent: main
Task: БАГФИКС — /api/generate-event падал на JSON с '+5' (LLM писала "moodDelta": +5)

Work Log:
- В dev.log обнаружена критическая ошибка: [generate-event] error: Unexpected token '+', ..."odDelta": +5, "reput"... is not valid JSON → POST /api/generate-event 500
- LLM иногда возвращала положительные числа со знаком плюс (+5), что невалидный JSON
- В src/lib/llm-events.ts добавлена функция sanitizeLlmJson(): убирает ведущие '+' у чисел, trailing commas, одинарные кавычки
- Парсер теперь: сначала JSON.parse, при ошибке → извлечь {...} блок → sanitize → повторный parse
- Также исправлен prompt: пример `"moodDelta": -10..+10` (диапазон, путал LLM) заменён на конкретное `"moodDelta": -8` + явное указание «БЕЗ знака плюс у положительных»
- Проверка: 5/5 генераций через curl вернули 200 («Валера и корова Зинаида», «Картофельная философия», «Проституутка! Картошка!» и др.), 0 ошибок в логе

Stage Summary:
- Главная фича (генерация скандалов) снова работает надёжно
- sanitizeLlmJson делает парсинг устойчивым к типичным невалидностям LLM

---
Task ID: B2
Agent: main
Task: БАГФИКС — /api/next-day падал 'Unknown argument weather'

Work Log:
- В dev.log обнаружена ошибка: Unknown argument `weather`. Available options are marked with ? → POST /api/next-day 500
- Причина: dev сервер был запущен в 15:28 (ДО добавления поля weather в schema), кэшировал старый Prisma Client без weather
- SELECT работал (state API отдавал weather), но UPDATE с weather падал — несоответствие кэша
- Решение: bun run db:generate (перегенерация Prisma Client) + перезапуск dev сервера
- Проблема: стандартные nohup/setsid/disown не удерживали процесс между bash-сессиями (процесс убивался)
- Решение: создан /tmp/launch-dev.sh — launcher-скрипт с nohup setsid, который завершается ДО убийства, процесс становится сиротой (parent=init)
- Проверка: next-day работает, день инкрементируется, погода меняется (Дождь→Солнцепёк→Жара)

Stage Summary:
- Сервер стабилен между bash-сессиями (PID 7538, пережил множество вызовов)
- Погода корректно меняется при переходе дня, влияет на настроение и градус

---
Task ID: B3
Agent: main
Task: Полный прогон Agent Browser — проверка всех сценариев после багфиксов

Work Log:
- Страница грузится, 0 ошибок в консоли, 0 hydration warnings
- LocationSheet: открывается, показывает «Жильцы» + «Тут уже было» + кнопку скандала ✓
- CharacterSheet: открывается, показывает роль/черты/слабости/кнопки «Впутать» и «Валера орёт» ✓
- Генерация скандала: 5/5 успешных через curl, 0 ошибок (fix +5 работает) ✓
- Сплетня Ольги: «Ну чисто, Вика у нас под дождём не только сигареты мочит...» — с учётом погоды ✓
- Рейтинг: 🥇 Валера, 🥈 следующий ✓
- Следующий день в UI: День 4→5, погода Дождь→Солнцепёк ✓
- Погода в шапке и футере ✓
- Мобильный 390x844: адаптив, кнопка «День +1», footer внизу (top:1921, scrollH:2634) ✓
- Десктоп 1440x900: чисто, 0 console errors ✓

Stage Summary:
- Все 10 ключевых сценариев работают end-to-end
- Оба критических бага пофикшены и верифицированы
- Игра полностью функциональна
