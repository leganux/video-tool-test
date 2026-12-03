---
name: video-studio-pro
description: Producción de videos verticales 9:16 con Remotion en este proyecto - auto-cut de silencios y muletillas, subtítulos palabra por palabra con Whisper small local, guion y voz con Gemini (faceless), gráficos 2D animados, música con ducking, preview en localhost:4000 y efectos de sonido, comerciales a partir de un audio con imágenes de fal.ai o Gemini, render. Úsala siempre que el usuario pida crear, editar, subtitular, previsualizar o renderizar un video, reel, short o TikTok.
---

# video-studio-pro

Guía única para cualquier asistente de IA (o persona). No depende de ninguna herramienta propietaria.

| Situación | Qué leer |
|---|---|
| Instalar en una máquina nueva | [references/instalacion.md](references/instalacion.md) |
| Video con clips o voz propia | este archivo |
| Solo un audio tipo comercial de radio | [references/comercial-radio.md](references/comercial-radio.md) |
| Quitar tomas repetidas, efectos de sonido, logo | [references/edicion.md](references/edicion.md) |
| Gráficos nuevos | [references/graficos.md](references/graficos.md) |

Responde en español. Ejecuta todo desde la raíz del proyecto.

## Reglas críticas

1. **Nunca renderices sin aprobación explícita.** Después de cada composición o cambio, deja la preview en `http://localhost:4000`, avisa y **detente**. Solo un "sí / aprobado / renderiza" escrito por el usuario después de ver esa versión autoriza el render. Si pide cambios tras aprobar, la aprobación caduca. Tampoco uses `npx remotion render` directo para saltarte `--approved`, ni pulses el botón Render del Studio.
2. Nunca modifiques ni borres nada de `raw/`, `assets/` ni la música del usuario.
3. No imprimas ni commitees `.env`.
4. No sobrescribas un `props.json` editado: `--force` regenera cortes y subtítulos y borra overlays (queda `props.backup.json`; recupera de ahí `overlays`, `punchIns`, `captions`, `music` y reajusta tiempos).
5. Antes de procesar material grande o renderizar, mira el espacio libre con `df -h .` (los proxies y renders ocupan mucho).

## Flujo obligatorio

Antes de iniciar una preview o exportación, valida todos los `src` de `segments`, imágenes, `backgrounds`, `scenes`, `music` y `sfx`. Las rutas son relativas a la carpeta del video indicada como `--public-dir`; no llevan prefijo `public/`. Los comandos `preview` y `render` ejecutan este preflight y se detienen con los recursos faltantes antes de iniciar Chromium.

### 0. Carpeta del video
```bash
npm run new -- "nombre del video"
```
Crea `Videos/NN_nombre/{raw,assets,sfx,audio,output}`. Indica al usuario dónde poner sus archivos y espera si faltan:
- `raw/`: clips o voz grabada (se unen en orden alfabético/numérico).
- `assets/`: logos, stickers, PNG, overlays. Prefijo `bg` o `fondo` = fondo en modo faceless.
- `sfx/`: efectos de sonido (ver references/edicion.md).
- `audio/`: música (cualquier nombre que no empiece por `voz`). Si el usuario da una ruta externa, **cópiala** aquí.
- `output/`: renders.

### 1. Modo faceless (sin voz propia)
Solo si `raw/` no tiene audio/video y el usuario da una idea o tema:
```bash
npm run script -- 01_x "tema" --seconds=40
```
Genera `guion.txt` y `audio/voz.wav`. Muestra el guion al usuario. Si lo corrige, edita `guion.txt` y ejecuta `npm run script -- 01_x --tts-only`. `--style="..."` cambia el tono de la voz. Requiere `GEMINI_API_KEY`. Modelos y voz se cambian en `.env`; si la API rechaza un modelo, consulta la documentación vigente de Gemini y actualiza `.env`. Revisa que el guion no afirme datos sin respaldo.

Si hay clips en `raw/` (aunque sean sin voz), `prepare` usa `raw/` y no `audio/voz.wav`. Para voz generada sobre B-roll, pon el B-roll en `assets/` y decláralo en `backgrounds`.

### 2. Auto-cut + Whisper
```bash
npm run prepare-video -- 01_x
```
Normaliza a proxies en `work/`, detecta silencios (ffmpeg), transcribe cada tramo con Whisper `small` local, quita muletillas y escribe `props.json`.

| Opción | Defecto | Cuándo cambiarla |
|---|---|---|
| `--noise=-35` | dB | Hay ruido de fondo y no corta: `-28`. Corta palabras suaves: `-42` |
| `--min-silence=0.5` | s | Ritmo más rápido: `0.3` |
| `--pad=0.12` | s | Se comen inicios o finales: `0.2` |
| `--fillers=eh,em,...` | lista | Añade `este,pues,o sea` solo si el usuario lo pide (son palabras legítimas) |
| `--no-cut` | no | Conservar el audio íntegro |
| `--force` | no | Regenerar |

Idioma: `WHISPER_LANGUAGE` en `.env`. Whisper suele omitir muletillas al transcribir, así que no todas se detectan: dilo, y corta las que señale el usuario partiendo el segmento.

**Después revisa siempre** la transcripción impresa: corrige nombres, marcas y tildes en `words[].text` (sin tocar tiempos), usando `guion.txt` como referencia si existe. Si hay tomas repetidas o frases fallidas, córtalas con `npm run cut` (references/edicion.md).

### 3. Diseño (editar `Videos/01_x/props.json`)
Tiempos de `overlays`, `punchIns` y `words` en **segundos de la línea de tiempo final**; `segments.from/to` en segundos del archivo fuente. Rutas relativas a la carpeta del video.

```json
{
  "overlays": [
    {"type": "title", "start": 0, "end": 2.5, "text": "3 ERRORES", "subtitle": "que cometes al grabar"},
    {"type": "card", "start": 8, "end": 12, "title": "Error #1", "body": "Grabar a contraluz"},
    {"type": "image", "start": 14, "end": 17, "src": "assets/logo.png", "x": 540, "y": 420, "width": 360}
  ],
  "punchIns": [{"start": 5.2, "end": 7.8, "scale": 1.18}],
  "backgrounds": ["assets/bg1.jpg"],
  "music": {"src": "audio/fondo.mp3", "volume": 0.35, "duckedVolume": 0.08},
  "captions": {"accent": "#FFE600", "wordsPerPage": 3, "bottom": 480},
  "progressBar": true
}
```
(Fragmento: conserva `fps`, `segments` y `words`.)

Siempre:
- Abre y mira **cada** archivo de `assets/` para saber qué es y colócalo donde el guion lo mencione. Si no usas alguno, dilo.
- Gancho visual en los primeros 2 s; un punch-in o gráfico cada 3-6 s, sin saturar.
- Zona segura: nada importante en los 220 px superiores, 400 px inferiores ni 140 px derechos (UI de TikTok/Reels).
- No solapes título/tarjeta con stickers ni subtítulos.
- La música se atenúa sola según `words`; ajusta `volume`/`duckedVolume` si compite con la voz. Se agrega al `props.json` a mano si llegó después de `prepare`: `audio/<archivo>`.

### 4. Gráficos a medida
Si `title`, `card` e `image` no bastan, sigue [references/graficos.md](references/graficos.md).

### 5. Preview obligatoria (puerto 4000)
```bash
npm run preview -- 01_x
```
(equivale a `remotion studio --port=4000` con `--public-dir` y `--props` del video). Déjalo corriendo **en segundo plano** para que siga activo. Si el puerto está ocupado por un Studio anterior de este proyecto, ciérralo primero; si es otro programa, pregunta.

Antes de avisar, comprueba que carga y revisa al menos un fotograma:
```bash
npx remotion still src/index.ts Short /ruta/temporal/f.png --frame=45 --public-dir=Videos/01_x --props=Videos/01_x/props.json
```
Luego di: "Listo en http://localhost:4000", resume duración, cortes y gráficos con sus tiempos, y pide cambios o aprobación. Tras editar `props.json`, reinicia la preview (los props se leen al arrancar). Si cambian archivos en la carpeta, recarga la página.

### 6. Render (solo con aprobación)
```bash
npm run render -- 01_x --approved
```
H.264, 1080x1920, CRF 18, en `Videos/01_x/output/` con fecha (no pisa versiones anteriores). Verifica con `ffprobe` (códec, resolución, duración, pista de audio) y entrega la ruta. `work/` se puede regenerar: ofrece borrarlo para liberar espacio.

## Problemas comunes
- Si el audio de entrada ya tiene voz, música y efectos mezclados, úsalo como segmento de audio y deja `music: null`; no lo dupliques como fondo.
- Si el usuario entrega música separada, cópiala sin modificar a `audio/` y usa su nombre real, por ejemplo `audio/pista.mp3`.
- Si Remotion solicita `audio/musica.mp3` y esa ruta no existe, actualiza `music.src` a una pista real o elimina la capa `music` cuando no haya música separada. No agregues `public/` al inicio: el directorio del video ya es la raíz pública.
- Comprueba que `--public-dir`, `props.json`, audio, escenas y clips pertenezcan al mismo video. El preflight de los scripts enumera rutas faltantes antes de renderizar.
- Whisper no instalado: `npm run setup:whisper` (whisper.cpp 1.5.5, compila con `make`, modelo `small` ~490 MB).
- Colores lavados con video HDR de iPhone: el proxy no hace tone mapping; pide exportar en SDR o añade el filtro de tone mapping en `scripts/prepare.ts`.
- 60 fps: cambia `fps` en `props.json` y `fps=30` / `-g 30` en `scripts/prepare.ts`.
- Todos los paquetes `remotion` y `@remotion/*` deben tener la misma versión exacta.
