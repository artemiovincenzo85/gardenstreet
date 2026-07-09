#!/bin/bash
cd /home/z/my-project
LOG=/home/z/my-project/download/gen-fix-img.log
echo "===START $(date)===" > "$LOG"

gen_one() {
  local prompt="$1" out="$2"
  echo "[$(date +%T)] generating $out" >> "$LOG"
  for attempt in 1 2 3 4; do
    if z-ai image -p "$prompt" -o "$out" -s 1024x1024 >> "$LOG" 2>&1; then
      echo "[$(date +%T)] OK $out (attempt $attempt)" >> "$LOG"
      return 0
    fi
    echo "[$(date +%T)] retry $attempt for $out" >> "$LOG"
    sleep $((attempt * 6))
  done
  echo "[$(date +%T)] FAIL $out" >> "$LOG"
  return 1
}

# Ольга Швырева — симпатичная молодуха 37 лет, НЕ уродливая
gen_one "Caricature portrait of a 37-year-old pretty Russian village woman named Olga Shvyreva, attractive fresh-faced dairy farmer, pleasant smile, rosy cheeks, light brown hair tied back with a scarf, wearing a clean white apron over a nice dress, holding a round of cheese, milk cans in background, warm friendly expression, pretty and charming, humorous but flattering cartoon illustration style, warm soft milky tones, detailed" \
  "/home/z/my-project/public/characters/olga-shvyreva.png"

sleep 4

# Бубырь — жутко колхозный толстый парень с претензией на блатного
gen_one "Caricature portrait of a fat Russian kolhozny village guy named Bubyir who pretends to be a criminal boss, very overweight chubby face, double chin, cheap shiny black tracksuit stretched tight, fake thick gold chain, gold tooth grin, slicked-back greasy hair, tries to look tough but looks ridiculous and provincial, smug wannabe-gangster expression, humorous cartoon illustration style, garish tacky colors, detailed" \
  "/home/z/my-project/public/characters/bubyir.png"

echo "===ALL DONE $(date)===" >> "$LOG"
