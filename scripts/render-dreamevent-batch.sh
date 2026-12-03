#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [[ "${1:-}" != "--approved" ]]; then
  echo "Revisa y aprueba los 14 previews antes de exportar. Uso: $0 --approved" >&2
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

for video in "${videos[@]}"; do
  echo "==> Exportando $video"
  node --experimental-strip-types "$ROOT/scripts/render.ts" "$video" --approved
done

echo "✔ Exportación secuencial completa."
