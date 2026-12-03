#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

count=0
for dir in Videos/[0-9][0-9]_*; do
  [[ -d "$dir" ]] || continue
  name=${dir##*/}
  case "$name" in
    03_*|04_*|05_*|06_*|07_*|08_*|09_*|10_*|11_*|12_*|13_*|14_*|15_*|16_*) ;;
    *) continue ;;
  esac
  [[ -f "$dir/storyboard.json" ]] || continue
  printf '\nGenerando escenas de %s\n' "$name"
  npm run images -- "$name" --provider=fal --model=fal-ai/flux/schnell
  ((count += 1))
done

printf '\nListo: %s carpetas procesadas.\n' "$count"
