#!/bin/bash
# Генерация 6 картинок персонажей Гарден-стрит (3 новых + 3 изменённых)
cd /home/z/my-project
LOG=/home/z/my-project/download/gen-images.log
echo "===START $(date)===" > "$LOG"

gen() {
  local prompt="$1" out="$2"
  echo "[$(date +%T)] generating $out" >> "$LOG"
  for attempt in 1 2 3; do
    if z-ai image -p "$prompt" -o "$out" -s 1024x1024 >> "$LOG" 2>&1; then
      echo "[$(date +%T)] OK $out (attempt $attempt)" >> "$LOG"
      return 0
    fi
    echo "[$(date +%T)] retry $attempt for $out" >> "$LOG"
    sleep 3
  done
  echo "[$(date +%T)] FAIL $out" >> "$LOG"
  return 1
}

# Вика — без травы, сигареты + пиво + странный кашель
gen "Caricature portrait of a Russian woman named Vika, resort administrator, pale tired face, dark circles under eyes, strange cough, cigarette in one hand and a beer can in the other, messy bun hairstyle, wearing a uniform blazer over a t-shirt, humorous cartoon illustration style, smoky atmosphere, detailed" \
  "/home/z/my-project/public/characters/vika.png" &

# Иван Швырев — 40 лет, типичный скуф, ревнивый муж
gen "Caricature portrait of a 40-year-old Russian man named Ivan Shvyrev, typical skuf type, jealous husband, stocky, balding with stubble, stern possessive suspicious expression, wearing a tank top and shorts, holding a beer can, glaring jealously, humorous cartoon illustration style, rural earthy tones, detailed" \
  "/home/z/my-project/public/characters/ivan-shvyrev.png" &

# Ольга Швырева — 37 лет, симпатичная, молоко и сыроварение
gen "Caricature portrait of a 37-year-old Russian woman named Olga Shvyreva, attractive middle-aged village woman, pretty round face, light headscarf, wearing a clean apron, surrounded by milk cans and round cheese wheels, delivers fresh dairy products around the village by van, humorous cartoon illustration style, warm fresh milky tones, detailed" \
  "/home/z/my-project/public/characters/olga-shvyreva.png" &

wait
echo "===batch1 done===" >> "$LOG"

# Ника — 16 лет, симпатичная дочь Вики
gen "Caricature portrait of a pretty 16-year-old Russian girl named Nika, resort administrator Vika's daughter, cute fresh face, modern teen style, hoodie and sneakers, slightly embarrassed expression, holding a smartphone, curious look, humorous cartoon illustration style, warm soft tones, detailed" \
  "/home/z/my-project/public/characters/nika.png" &

# Приправа — лютый наркоман, всех веселит
gen "Caricature portrait of a wild Russian drug addict man named Priprava, crazy wide eyes, unkempt messy hair, thin haggard face, ragged colorful clothes, erratic funny smile, looks high and entertaining, village fool who makes everyone laugh, humorous cartoon illustration style, vivid chaotic colors, detailed" \
  "/home/z/my-project/public/characters/priprava.png" &

# Бубырь — блатной, приезжает на базу разводить лохов
gen "Caricature portrait of a Russian criminal-type blatnoy man named Bubyir, gold teeth grin, slicked-back hair, tracksuit, thick gold chain, sunglasses pushed up on head, smug scammer expression, arrives at a resort to con people out of money, humorous cartoon illustration style, garish flashy colors, detailed" \
  "/home/z/my-project/public/characters/bubyir.png" &

wait
echo "===ALL DONE $(date)===" >> "$LOG"
