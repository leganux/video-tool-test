#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="$ROOT/Videos/renderizados_compilados"
WAIT=0

if [[ "${1:-}" == "--wait" ]]; then
  WAIT=1
elif [[ -n "${1:-}" ]]; then
  echo "Uso: $0 [--wait]" >&2
  exit 2
fi

videos=(
  03_cualquier_motivo_merece_una_gran_celebracion_2
  04_el_rompecabezas_de_las_mesas_2
  05_imagina_un_instagram_exclusivo_para_tu_evento_1
  06_mucho_mas_que_una_invitacion_digital_2
  07_que_ningun_recuerdo_se_pierda_1
  08_que_no_se_te_escape_ningun_detalle_1
  09_que_tu_presupuesto_no_arruine_la_fiesta_2
  10_todo_lo_que_imaginas_todo_en_dreamevent_1
  11_tu_evento_tu_propia_red_social_1
  12_tu_fiesta_tiene_su_propia_red_social_1
  13_tu_planner_organiza_tu_tienes_el_control_1
  14_tu_suena_dreamevent_te_ayuda_a_hacerlo_realidad_1
  15_tu_suena_dreamevent_te_ayuda_a_hacerlo_realidad_2
  16_por_que_contratar_tantas_plataformas_1
)

latest_mp4() {
  local folder="$1"
  local files=("$folder"/*.mp4)
  ((${#files[@]})) || return 1
  local newest=""
  local newest_time=-1
  local file modified
  for file in "${files[@]}"; do
    [[ -f "$file" ]] || continue
    modified=$(stat -f '%m' "$file")
    if (( modified > newest_time )); then
      newest="$file"
      newest_time=$modified
    fi
  done
  [[ -n "$newest" ]] || return 1
  printf '%s\n' "$newest"
}

if (( WAIT )); then
  echo "Esperando los 14 renders. Puedes detener la espera con Ctrl+C."
  while :; do
    ready=1
    for video in "${videos[@]}"; do
      if ! latest_mp4 "$ROOT/Videos/$video/output" >/dev/null 2>&1; then
        ready=0
        break
      fi
    done
    (( ready )) && break
    sleep 5
  done
  # Espera a que todos los tamaños permanezcan iguales durante dos intervalos.
  previous=""
  stable_rounds=0
  while (( stable_rounds < 2 )); do
    signature=""
    for video in "${videos[@]}"; do
      file=$(latest_mp4 "$ROOT/Videos/$video/output")
      size=$(stat -f '%z' "$file")
      signature+="$video:$size|"
    done
    if [[ "$signature" == "$previous" ]]; then
      stable_rounds=$((stable_rounds + 1))
    else
      stable_rounds=0
      previous="$signature"
    fi
    sleep 10
  done
fi

mkdir -p "$DEST"
copied=0
missing=()
for video in "${videos[@]}"; do
  folder="$ROOT/Videos/$video/output"
  if file=$(latest_mp4 "$folder"); then
    cp -f "$file" "$DEST/$video.mp4"
    echo "✔ $video.mp4"
    ((copied+=1))
  else
    echo "Falta: $video/output/*.mp4"
    missing+=("$video")
  fi
done

echo "Copiados: $copied de ${#videos[@]} → $DEST"
if ((${#missing[@]})); then
  echo "Vuelve a ejecutar el script cuando terminen esos renders."
fi
