# Modo comercial de radio: solo audio -> video

El usuario entrega una locución terminada (puede traer música y efectos). El video se construye con una secuencia de imágenes generadas, movimiento (zoom/paneo), titulares, subtítulos y logo.

1. `npm run new -- "nombre"`. El audio va en `raw/`; logo en `assets/`; efectos en `sfx/`.
2. `npm run prepare-video -- 01_x --comercial` (no recorta nada del audio). Revisa y corrige la transcripción: la música puede provocar errores u omisiones.
3. `npm run storyboard -- 01_x --brief="marca, público, tono" --style="estilo visual"`
   Crea `storyboard.json`: `{style, scenes:[{start,end,text,prompt,headline}]}`. Con `GEMINI_API_KEY` rellena prompts y titulares; sin ella, escríbelos tú. `--seconds=3.5` define la duración aproximada por escena.
4. Muestra al usuario las escenas, el proveedor, el modelo y **cuántas imágenes** se generarán (son llamadas de pago). Genera solo con su visto bueno.
5. `npm run images -- 01_x --provider=gemini` o `--provider=fal --model=fal-ai/flux/schnell`
   - Rehacer algunas: edita su prompt y usa `--only=2,5`. Las anteriores se renombran `old_*`.
   - `--provider=placeholder` usa colores planos, gratis, para probar tiempos.
6. Añade logo, `music` y `sfx` en `props.json` si procede (si el audio ya trae música, `music: null`).
7. Preview, aprobación y render como en `SKILL.md`.

## Proveedores
| | Gemini | fal.ai |
|---|---|---|
| Clave | `GEMINI_API_KEY` | `FAL_KEY` |
| Modelo | `GEMINI_IMAGE_MODEL` (`gemini-3.1-flash-image`) | `FAL_MODEL` (cualquier modelo de texto a imagen) |
| Formato | 9:16 automático | según `FAL_INPUT` |

`IMAGE_PROVIDER` en `.env` fija el predeterminado. `--model` lo cambia por ejecución.
Los parámetros de fal dependen del modelo: muchos usan `{"aspect_ratio":"9:16"}` en lugar de `image_size`; revisa la página del modelo y ajusta `FAL_INPUT`.
Si un modelo Gemini es rechazado, consulta la documentación vigente (alternativa: `gemini-nano-banana-2.1`).

No pidas imágenes con texto (salen mal escritas): el texto va como `headline`. Nunca uses la imagen generada como logo de la marca; usa el archivo del usuario. No generes personas reales ni marcas ajenas.

Alcance: son imágenes fijas animadas en Remotion, no modelos de video generativo.
