import { db } from './db'

// Глобальная блокировка, чтобы избежать race condition при параллельной инициализации
let seedingPromise: Promise<boolean> | null = null

// Каноничные данные улицы Гарден-стрит
const LOCATIONS = [
  {
    slug: 'dom-valery',
    name: 'Дом Валеры и Валентины',
    type: 'заброшенный дом',
    description:
      'Покосившаяся избушка, вокруг которой растут не цветы, а пятёрки пустых пластиковых бутылок из-под пива. Аромат стоит такой, что мухи летят в обход. Внутри вечный полумрак и пол-литра надежды на завтра.',
    posX: 12,
    posY: 72,
    emoji: '🏚️',
  },
  {
    slug: 'villa-tvarina',
    name: 'Вилла «Тварина»',
    type: 'база отдыха',
    description:
      'Псевдоэлитная база отдыха с лепниной из пенопласта, колоннами из гипсокартона и табличкой «5 звёзд» (две отклеились). Хозяин Михаил свято верит, что здесь отдыхает элита. Управляющий Анатолий делает на этом деньги.',
    posX: 80,
    posY: 28,
    emoji: '🏨',
  },
  {
    slug: 'dom-oli',
    name: 'Дом Оли',
    type: 'аккуратный коттедж',
    description:
      'Ухоженный домик с цветочками и занавесочками. Из трубы всегда идёт вкусный запах. Соседи шепчутся, что Оля ведьма — иначе с чего бы ей быть такой красивой и цветочки чтобы сами поливались.',
    posX: 32,
    posY: 38,
    emoji: '🏡',
  },
  {
    slug: 'ferma-shvyrevyh',
    name: 'Ферма Швыревых',
    type: 'фермерское хозяйство',
    description:
      'Крепкое хозяйство Ивана и Ольги Швыревых. Куры, корова Зинаида, картошка размером с кулак и вечный слухач Ольга на крыльце — она знает о тебе всё, даже то, чего ты сам о себе не знаешь.',
    posX: 86,
    posY: 78,
    emoji: '🌾',
  },
  {
    slug: 'perekryostok',
    name: 'Перекрёсток',
    type: 'нейтральная зона',
    description:
      'Центр улицы Гарден-стрит. Сюда выходят все: Валера — кричать «проститутка», Оля — за хлебом, Ольга Швырева — за свежими слухами, а Ярослав — на работу на базу. Здесь рождается 90% скандалов.',
    posX: 50,
    posY: 52,
    emoji: '🛤️',
  },
]

const CHARACTERS = [
  {
    slug: 'valera',
    name: 'Валера',
    role: 'Алкаш-философ',
    homeSlug: 'dom-valery',
    workSlug: null,
    description:
      'Похож на бомжа Карла Маркса: дикая седая борода, взгляд пророка и красный нос исследователя. Теоретик пьянства. Любит кричать «проститутка!» на гостей «Виллы Тварина» и просто в воздух — для профилактики. Считает, что капитализм погибнет, но не при его жизни.',
    avatar: '🧔‍♂️',
    portrait: '/characters/valera.png',
    catchphrase: 'Проституууука! А ну пошла отсюдова!',
    traits: JSON.stringify({
      черты: ['болтлив', 'агрессивен трезвым не бывает', 'философ', 'верен Валентине'],
      слабости: ['пятёрка пива', 'солнце в глаза', 'гости Виллы'],
    }),
    mood: 60,
    reputation: 20,
    color: '#8b5e3c',
  },
  {
    slug: 'valentina',
    name: 'Валентина',
    role: 'Алкашка-муза',
    homeSlug: 'dom-valery',
    workSlug: null,
    description:
      'Каноничная худая бомжиха. Силуэт такой, что ветер боится её сдуть — вдруг сломается. Зуб как память. Вечный платок. Хранит очаг (если очагом назвать жестянку с огарками). Главная критикша Валеры и по совместительству его совесть.',
    avatar: '👵',
    portrait: '/characters/valentina.png',
    catchphrase: 'Валера, заткнись, ирод, а то вилкой пырну!',
    traits: JSON.stringify({
      черты: ['язвительна', 'верная', 'тощая как жердь', 'бережливая'],
      слабости: ['одеколон «Саша»', 'таблетки от давления', 'соседская картошка'],
    }),
    mood: 45,
    reputation: 25,
    color: '#7a5a3a',
  },
  {
    slug: 'mikhail',
    name: 'Михаил',
    role: 'Хозяин «Виллы Тварина»',
    homeSlug: null,
    workSlug: 'villa-tvarina',
    description:
      'Тупой, но богатый. Искренне верит, что у него элитный курорт, что лепнина — мрамор, а Анатолий — лучший друг. Носит спортивки с золотой цепью и искренне не понимает, куда девается прибыль. Считает себя бизнес-гением.',
    avatar: '🧔',
    portrait: '/characters/mikhail.png',
    catchphrase: 'Ну, Толя всё правильно делает, я ж в этом не разбираюсь...',
    traits: JSON.stringify({
      черты: ['наивен', 'самоуверен', 'щедр на чаевые Анатолию', 'любит статус'],
      слабости: ['лесть', 'блестящие вещи', 'слово «элитный»'],
    }),
    mood: 70,
    reputation: 55,
    color: '#b8860b',
  },
  {
    slug: 'anatoly',
    name: 'Анатолий',
    role: 'Хитрожопый управляющий',
    homeSlug: null,
    workSlug: 'villa-tvarina',
    description:
      'Мозг операции «Вилла Тварина». Обманывает хозяина Михаила виртуозно: чеки теряются, «ремонт» стоит вдвое, алкоголь «уходит». Носит дешёвый, но блестящий костюм. Улыбка как у карася на сковородке. Числит себя будущим олигархом.',
    avatar: '🤵',
    portrait: '/characters/anatoly.png',
    catchphrase: 'Михаил Иваныч, ну вы ж понимаете, инфляция, себестоимость...',
    traits: JSON.stringify({
      черты: ['хитёр', 'красноречив', 'жаден', 'всегда при деле'],
      слабости: ['деньги', 'Вика (тайно)', 'риск быть пойманным'],
    }),
    mood: 75,
    reputation: 35,
    color: '#4a5d3a',
  },
  {
    slug: 'vika',
    name: 'Вика',
    role: 'Администратор базы',
    homeSlug: null,
    workSlug: 'villa-tvarina',
    description:
      'Вечный кашель и вечный косяк. Бледная как мрамор (только мрамор воняет иначе). Регистрирует гостей, одновременно докуривая за углом. Говорит в нос, сплетничает с Ольгой Швыревой. Считает, что «трава расширяет кругозор».',
    avatar: '💁‍♀️',
    portrait: '/characters/vika.png',
    catchphrase: '*кашель* чё, опять эти приехали... *кашель*',
    traits: JSON.stringify({
      черты: ['апатична', 'болтлива', 'всегда «в тумане»', 'добрая внутри'],
      слабости: ['марихуана', 'сигареты', 'кофе с коньяком'],
    }),
    mood: 40,
    reputation: 30,
    color: '#6b7a5a',
  },
  {
    slug: 'olya',
    name: 'Оля',
    role: 'Фигуристая ведьма (по слухам)',
    homeSlug: 'dom-oli',
    workSlug: null,
    description:
      'Блондинка такой красоты, что у соседей не работает логика. Фигура — беда для чужих браков. Соседки шепчутся про порчу и привороты, хотя она просто моет полы и улыбается. Сын Ярослав — её крест и радость.',
    avatar: '👩‍🦰',
    portrait: '/characters/olya.png',
    catchphrase: 'Ой, да не ведьма я, просто воду пью и сплю по ночам.',
    traits: JSON.stringify({
      черты: ['спокойна', 'красива', 'таинственна', 'заботливая мать'],
      слабости: ['сын Ярослав', 'тишина', 'романы про любовь'],
    }),
    mood: 65,
    reputation: 75,
    color: '#c9a96e',
  },
  {
    slug: 'yaroslav',
    name: 'Ярослав',
    role: 'Подрабатывающий подросток',
    homeSlug: 'dom-oli',
    workSlug: 'villa-tvarina',
    description:
      '16 лет, прыщи, ботинки за 12 тысяч, мечта о мотоцикле. Подрабатывает на «Вилле Тварина» — таскает чемоданы, моет бассейны (которые leaking). Стыдится матери-красавицы и тайно гордится ею. Анатолий ему должен за месяц работы.',
    avatar: '🧑',
    portrait: '/characters/yaroslav.png',
    catchphrase: 'Мам, ну я на работу, не жди к ужину... опять Толя не заплатил.',
    traits: JSON.stringify({
      черты: ['стеснителен', 'трудолюбив', 'наивен с Анатолием', 'мечтатель'],
      слабости: ['девочка из 9-Б', 'мотоцикл', 'энергетики'],
    }),
    mood: 55,
    reputation: 70,
    color: '#5a7d8a',
  },
  {
    slug: 'olga-shvyreva',
    name: 'Ольга Швырева',
    role: 'Сплетница-властительница',
    homeSlug: 'ferma-shvyrevyh',
    workSlug: null,
    description:
      'Колоритная местная жительница. Знает про всех всё: кто кому изменил, кто что украл, у кого что болит. Информационный центр Гарден-стрит. Жена фермера Ивана. Баба бойкая, слово — кремень. Валеру и Валентину подкармливает картошкой и gossip’ом.',
    avatar: '🧕',
    portrait: '/characters/olga-shvyreva.png',
    catchphrase: 'А я тебе говорю, Оля эта нечистая, не зря у ней всё цветёт!',
    traits: JSON.stringify({
      черты: ['наблюдательна', 'болтлива', 'добра делами', 'злопамятна'],
      слабости: ['чужие секреты', 'варенье', 'сплетни у забора'],
    }),
    mood: 60,
    reputation: 60,
    color: '#a85c5c',
  },
  {
    slug: 'ivan-shvyrev',
    name: 'Иван Швырев',
    role: 'Фермер-молчун',
    homeSlug: 'ferma-shvyrevyh',
    workSlug: null,
    description:
      'Крепкий мужик, говорит мало, делает много. Любит корову Зинаиду больше, чем некоторые люди — своих жён. К Валере относится философски: «каждому своё». Жена Ольга командует им как хочет, но он не жалуется — лишь бы картошка родила.',
    avatar: '👨‍🌾',
    portrait: '/characters/ivan-shvyrev.png',
    catchphrase: 'Ну, Зин, пойдём подоимся, тут опять эти орут...',
    traits: JSON.stringify({
      черты: ['молчалив', 'трудолюбив', 'спокоен', 'любит животных'],
      слабости: ['корова Зинаида', 'самогон по праздникам', 'тишина'],
    }),
    mood: 65,
    reputation: 70,
    color: '#6e7a4a',
  },
]

const STARTER_EVENTS = [
  {
    day: 1,
    title: 'Открытие сезона на «Вилле Тварина»',
    content:
      'Михаил разрезал красную ленточку (которую Анатолий потом собрал и продал обратно). Валера из-за забора заорал «проститутка!» в воздух — для удачи. Ольга Швырева всё видела и уже бежит рассказывать.',
    mood: 'бытовой',
    intensity: 30,
    participantSlugs: JSON.stringify(['mikhail', 'anatoly', 'valera', 'olga-shvyreva']),
    locationSlug: 'villa-tvarina',
  },
  {
    day: 1,
    title: 'Валентина ищет бутылку',
    content:
      'Валентина обыскала двор в поисках недопитой пятёрки. Нашла. Содержимое напоминало пиво по цвету и на вкус. «Сойдёт», — решила она и присела на крыльцо слушать, как Валера кричит на гостей базы.',
    mood: 'бытовой',
    intensity: 20,
    participantSlugs: JSON.stringify(['valentina', 'valera']),
    locationSlug: 'dom-valery',
  },
  {
    day: 1,
    title: 'Ярослав опоздал на работу',
    content:
      'Ярослав пришёл на «Виллу Тварина» на 20 минут позже. Анатолий сделал страшное лицо и сказал, что вычтет из зарплаты. Зарплата не платится второй месяц. Вика незаметно передала подростку энергетик и кашлянула ему в лицо «удачи».',
    mood: 'бытовой',
    intensity: 25,
    participantSlugs: JSON.stringify(['yaroslav', 'anatoly', 'vika']),
    locationSlug: 'villa-tvarina',
  },
]

export async function ensureSeedData() {
  // Если сидирование уже идёт — ждём его завершения
  if (seedingPromise) return seedingPromise

  seedingPromise = (async () => {
    try {
      // Проверяем, есть ли уже персонажи
      const existing = await db.character.count()
      if (existing > 0) return false

      // 1. Локации
      const locMap = new Map<string, string>()
      for (const loc of LOCATIONS) {
        const created = await db.location.create({ data: loc })
        locMap.set(loc.slug, created.id)
      }

      // 2. Персонажи
      for (const ch of CHARACTERS) {
        await db.character.create({
          data: {
            slug: ch.slug,
            name: ch.name,
            role: ch.role,
            homeId: ch.homeSlug ? locMap.get(ch.homeSlug) ?? null : null,
            workId: ch.workSlug ? locMap.get(ch.workSlug) ?? null : null,
            description: ch.description,
            avatar: ch.avatar,
            portrait: ch.portrait,
            catchphrase: ch.catchphrase,
            traits: ch.traits,
            mood: ch.mood,
            reputation: ch.reputation,
            color: ch.color,
          },
        })
      }

      // 3. Стартовые события
      for (const ev of STARTER_EVENTS) {
        await db.event.create({
          data: {
            day: ev.day,
            title: ev.title,
            content: ev.content,
            mood: ev.mood,
            intensity: ev.intensity,
            participantSlugs: ev.participantSlugs,
            locationId: ev.locationSlug ? locMap.get(ev.locationSlug) ?? null : null,
          },
        })
      }

      // 4. Игровое состояние
      await db.gameState.create({
        data: {
          id: 'singleton',
          day: 1,
          tension: 25,
          scandals: 0,
          weather: 'sun',
        },
      })

      return true
    } finally {
      seedingPromise = null
    }
  })()

  return seedingPromise
}

// Полный сброс и пересоздание
export async function reseed() {
  await db.event.deleteMany()
  await db.character.deleteMany()
  await db.location.deleteMany()
  await db.gameState.deleteMany()
  await ensureSeedData()
}

export { LOCATIONS, CHARACTERS }
