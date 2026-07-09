#!/bin/bash
# Последовательная генерация 6 картинок (по одной, чтобы избежать 429)
cd /home/z/my-project
LOG=/home/z/my-project/download/gen-images2.log
echo "===START $(date)===" > "$LOG"

gen_one() {
  local prompt="$1" out="$2"
  echo "[$(date +%T)] generating $out" >> "$LOG"
  for attempt in 1 2 3 4 5; do
    if z-ai image -p "$prompt" -o "$out" -s 1024x1024 >> "$LOG" 2>&1; then
      echo "[$(date +%T)] OK $out (attempt $attempt)" >> "$LOG"
      return 0
    fi
    echo "[$(date +%T)] retry $attempt for $out (sleep $((attempt*5))s)" >> "$LOG"
    sleep $((attempt * 5))
  done
  echo "[$(date +%T)] FAIL $out" >> "$LOG"
  return 1
}

# Вика — без травы, сигареты + пиво + кашель
gen_one "Caricature portrait of a Russian woman named Vika, resort administrator, pale tired face, dark circles under eyes, strange cough, cigarette in one hand and a beer can in the other, messy bun hairstyle, wearing a uniform blazer over a t-shirt, humorous cartoon illustration style, smoky atmosphere, detailed" \
  "/home/z/my-project/public/characters/vika.png"

# Иван — 40 лет скуф ревнивец
gen_one "Caricature portrait of a 40-year-old Russian man named Ivan Shvyrev, typical skuf type, jealous husband, stocky, balding with stubble, stern possessive suspicious expression, wearing a tank top and shorts, holding a beer can, glaring jealously, humorous cartoon illustration style, rural earthy tones, detailed" \
  "/home/z/my-project/public/characters/ivan-shvyrev.png"

# Ольга — 37 лет, молоко/сыр
gen_one "Caricature portrait of a 37-year-old Russian woman named Olga Shvyreva, attractive middle-aged village woman, pretty round face, light headscarf, wearing a clean apron, surrounded by milk cans and round cheese wheels, delivers fresh dairy products around the village by van, humorous cartoon illustration style, warm fresh milky tones, detailed" \
  "/home/z/my-project/public/characters/olga-shvyreva.png"

# Ника — 16 лет, дочь Вики
gen_one "Caricature portrait of a pretty 16-year-old Russian girl named Nika, resort administrator Vika's daughter, cute fresh face, modern teen style, hoodie and sneakers, slightly embarrassed expression, holding a smartphone, curious look, humorous cartoon illustration style, warm soft tones, detailed" \
  "/home/z/my-project/public/characters/nika.png"

# Приправа — наркоман-весельчак
gen_one "Caricature portrait of a wild Russian drug addict man named Priprava, crazy wide eyes, unkempt messy hair, thin haggard face, ragged colorful clothes, erratic funny smile, looks high and entertaining, village fool who makes everyone laugh, humorous cartoon illustration style, vivid chaotic colors, detailed" \
  "/home/z/my-project/public/characters/priprava.png"

# Бубырь — блатной
gen_one "Caricature portrait of a Russian criminal-type blatnoy man named Bubyir, gold teeth grin, slicked-back hair, tracksuit, thick gold chain, sunglasses pushed up on head, smug scammer expression, arrives at a resort to con people out of money, humorous cartoon illustration style, garish flashy colors, detailed" \
  "/home/z/my-project/public/characters/bubyir.png"

echo "===ALL DONE $(date)===" >> "$LOG"
