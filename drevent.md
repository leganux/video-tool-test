# DreamEvent: flujo de producción de videos

Guía del proyecto para editar la serie de audios DreamEvent en Remotion. Mantener el orden de este documento junto con `AGENTS.md`, `skill/SKILL.md` y las referencias aplicables de `skill/references/`.

## Reglas que siempre aplican

1. Responder y trabajar en español.
2. Antes de editar un video, leer `skill/SKILL.md` completo y las referencias que apliquen. Para comerciales de audio, revisar `skill/references/comercial-radio.md`; para gráficos y efectos, `skill/references/graficos.md` y `skill/references/edicion.md`.
3. No cambiar ni borrar los originales del usuario en `raw/`, `assets/`, `sfx/` ni audio. Trabajar con copias dentro de cada carpeta del video.
4. Nunca imprimir ni compartir `.env` o sus claves.
5. Antes de una generación de imágenes de pago, mostrar el storyboard y el número de imágenes; esperar autorización. Reutilizar primero las imágenes existentes.
6. No exportar MP4 hasta que el usuario haya revisado y aprobado los previews vigentes. Si se modifica una composición después de la aprobación, volver a mostrar ese preview y esperar una nueva aprobación.
7. Para exportar este lote, ejecutar el script secuencial solo después de que el usuario haya revisado los previews de los 14 videos.

## Fuentes de esta serie

- Audios originales: `Videos/Solo audis para videos/`.
- Guiones fuente: `Videos/scrips de audios/`.
- Logo original: `Videos/dreamevent_logo.png`.
- Efectos disponibles: `Videos/sfx/` y los efectos copiados dentro de cada carpeta de trabajo.
- Carpetas de trabajo de los 14 audios: `Videos/03_*` a `Videos/16_*`.
- No incluir `Videos/02_dreamevent_ticketera/` en el lote actual; es un proyecto anterior con su propio render.

Cada carpeta de trabajo contiene el audio de origen en `raw/`, una copia de trabajo en `work/`, el guion de referencia, la transcripción/subtítulos, `storyboard.json`, `props.json`, imágenes y `output/`.

## Orden de edición

### 1. Inventariar y asociar cada audio con su guion

- Listar los audios y contar cuántos entregó el usuario.
- Asociar cada audio con el guion de `Videos/scrips de audios/` por nombre/tema y verificarlo escuchando o leyendo la transcripción.
- No asumir que dos versiones con nombres parecidos tienen la misma duración o contenido.
- Revisar la duración real con `ffprobe`; definir escenas según lo que efectivamente contiene cada audio.

### 2. Transcribir y corregir los subtítulos

- Extraer primero la transcripción palabra por palabra con Whisper y conservar sus tiempos.
- Corregir ortografía, marcas, nombres y puntuación con el guion original. No cambiar los tiempos durante una corrección textual.
- Guardar la transcripción SRT y las palabras temporizadas que usa Remotion (`captions.srt` y `props.json`/`props.whisper.json`, según el flujo de la carpeta).
- Confirmar que la transcripción corresponde al audio real. Si el guion es más largo que el audio, no inventar las frases faltantes en los subtítulos: dejar una nota y subtitular solo lo que sí se escucha.

### 3. Preparar storyboard e imágenes

- Mantener formato vertical 9:16, con fotografía comercial cálida y natural de bodas, XV años, cumpleaños y otros eventos mexicanos.
- Planear aproximadamente nueve escenas fotográficas para audios largos y reservar la última escena para un cierre limpio; el cierre no requiere imagen generada porque se compone con el logo real. Ajustar el número a la duración: el clip corto de 7.7 segundos tiene una escena fotográfica y el cierre.
- Alinear cada escena con las frases y el tema que se escucha en ese intervalo.
- Evitar texto, URLs, marcas, logos falsos, marcas de agua o interfaces legibles en imágenes generadas. El modelo no debe dibujar el logo ni el sitio web.
- Revisar visualmente las imágenes antes de asignarlas. Si una imagen contiene un logo/emblema inventado o texto accidental, quitarla de `props.json` y usar otra imagen limpia ya existente; no editar ni borrar el original.
- Reutilizar escenas existentes cuando sean adecuadas. Si se necesita generar imágenes nuevas, mostrar primero el storyboard y el número de imágenes y esperar el visto bueno del usuario.
- Prioridad de generación: primero Google/Gemini, usando el modelo de imagen configurado en `.env` sin mostrar la clave. Si Google no está disponible por cuota, modelo, error de servicio o conectividad, usar fal.ai como alternativa con el modelo de imagen más económico y adecuado que esté configurado. No cambiar de proveedor silenciosamente si el cambio implica un costo distinto; informar al usuario antes de generar con fal.ai.

### 4. Componer gráficos, stickers, audio y marca

- Los lower thirds deben describir la frase de esa escena; evitar rótulos genéricos repetidos.
- Alternar los tratamientos animados definidos en `src/components/Graphics.tsx` (editorial, ribbon, glass, serif y marca). Conservar legibilidad y zona segura para subtítulos.
- Añadir solo stickers relacionados con lo que dice el audio, con animación de entrada/salida y efectos pop discretos. Los audios originales ya incluyen música y efectos: no duplicar música ni cargar efectos que compitan con la voz.
- Usar el PNG original de DreamEvent para la marca. El cierre lleva exactamente `dreameventfun.com` (sin `www`) y oculta el subtítulo hablado del sitio para no duplicarlo ni cortarlo.
- La animación del cierre y el control de subtítulos se encuentran en `src/components/BrandOutro.tsx`, `src/components/Captions.tsx` y `src/Short.tsx`.
- Si una escena necesita una imagen existente distinta a `scene_NN.jpg`, declararla con `asset` en `storyboard.json`. `scripts/images.ts` debe asignar esa imagen sin regenerarla.

### 5. Sincronizar y previsualizar

- Ejecutar `scripts/images.ts` para sincronizar imágenes, titulares, stickers y audio auxiliar con `props.json`. Para reutilizar imágenes existentes y evitar llamadas de generación, se puede invocar con `--provider=placeholder`; no regenerará una imagen que ya exista.
- Validar que todos los archivos referenciados por `props.json` existan dentro de la carpeta del video.
- Revisar la composición en `http://localhost:4000` con `npm run preview -- <carpeta>` y comprobar inicio, cambios de escena, subtítulos, stickers y cierre.
- Mostrar el preview y detenerse para que el usuario lo revise. No usar el botón Render del Studio ni saltar la aprobación con un comando directo de Remotion.

### 6. Exportar el lote y reunir los MP4

- Exportación individual aprobada: `npm run render -- <carpeta> --approved`.
- Exportación secuencial de los 14 videos: `./scripts/render-dreamevent-batch.sh --approved`.
- Reunir los MP4 en una sola carpeta: `./scripts/collect-dreamevent-renders.sh`.
- Para iniciar la recolección mientras se procesan los renders y esperar a que los 14 estén completos: `./scripts/collect-dreamevent-renders.sh --wait`.
- El recolector copia el MP4 más reciente de cada carpeta a `Videos/renderizados_compilados/`; conserva los archivos originales en `output/`.
- Al terminar una exportación, verificar códec, resolución, duración y audio con `ffprobe`, y reportar cualquier error sin afirmar que el video se generó si no existe el MP4.

## Estado de esta serie

- Lote actual: 14 carpetas, `Videos/03_*`–`Videos/16_*`.
- Los subtítulos de 13 audios largos coinciden con sus guiones fuente. El audio `Tú sueña…-1` dura 7.7 segundos y contiene solo la frase inicial; `Tú sueña…-2` contiene la versión larga.
- Las escenas de presupuesto evitan la foto con un emblema falso; el cierre del video 16 evita texto accidental en una hoja.
- Las props y los storyboards están editados; las imágenes existentes están asignadas y no faltan recursos referenciados.
- Los MP4 todavía no se han exportado. El intento de render en el entorno restringido falló al iniciar Chromium headless por permisos, sin dejar MP4 parcial. Si vuelve a ocurrir, ejecutar el lote desde una terminal local no restringida; no repetir generación de imágenes ni atribuirlo a Gemini/FAL.
- El script de exportación por lote y el script recolector ya existen en `scripts/`.
