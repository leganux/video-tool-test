---
name: dreamevent-video
description: Produces and revises DreamEvent promotional videos from user audio, with an optional original script. Use when the user asks for a DreamEvent video, ad, reel, short, subtitles, animated logo, feature stickers, transitions, sound effects, preview, or export.
---

# Flujo automático de video DreamEvent

Usa este flujo para que el usuario pueda entregar solo el audio. El guion es opcional: si lo adjunta, úsalo para corregir nombres y texto; si no, transcribe el audio. El audio manda sobre el guion cuando hay diferencias. Trabaja desde la raíz del proyecto y consulta `skill/SKILL.md` y sus referencias antes de modificar el video.

## Identidad visual

- Formato vertical 9:16, 1080 × 1920, salvo que el usuario pida otro destino.
- Paleta DreamEvent: blanco, lila claro, lavanda y púrpura; usa el logo real suministrado en la carpeta del proyecto.
- Mantén gráficos ligeros, legibles y seguros para la interfaz de Reels/TikTok. Evita cubrir subtítulos y rostros.
- El logo pequeño puede permanecer discreto durante las escenas. En el cierre, ocúltalo y presenta el logo completo, con proporción original, en una placa o fondo que contraste; céntralo en el lienzo y déjalo visible al menos 1.5 segundos. Inspecciona siempre el último fotograma para confirmar que no esté recortado, enorme ni fuera de centro.
- Para iconos y stickers animados, prioriza SVG/React/Remotion ya incluido en el proyecto. PixiJS 8 está disponible para animaciones 2D más elaboradas; úsalo solo si aporta valor y mantiene el render estable. No conviertas un logo en sticker ni lo deformes.

## Al recibir material

1. Identifica la carpeta del video actual o crea una nueva con `npm run new -- "nombre"`. No sobrescribas proyectos anteriores.
2. Enumera y revisa audio, guion opcional, logos, imágenes de ejemplo y efectos que entregue el usuario. Protege originales en `raw/`, `assets/`, `sfx/` y música.
3. Si hay un guion, corrige la transcripción con él sin forzar palabras que no se escuchen. Si solo hay audio, transcribe localmente con Whisper small cuando esté disponible; revisa marcas, URLs, nombres propios, acentos, puntuación y sincronía escuchando los tramos dudosos.
4. Construye un mapa de escenas según lo que se dice, no una secuencia genérica. Cada imagen debe representar el mensaje de su tramo, con continuidad visual, estilo comercial realista y espacio seguro para títulos/subtítulos.
5. Antes de cualquier generación de imágenes de pago, enseña una lista corta de escenas y el número de imágenes, y espera aprobación según `AGENTS.md`/`skill/SKILL.md`. En cuanto se apruebe, completa la generación y la composición sin pedir datos opcionales que puedan inferirse.
6. Coloca títulos y subtítulos alineados con la voz. Usa subtítulos palabra por palabra sincronizados; un guion escrito solo sirve para mejorar el reconocimiento. Respeta exactamente marcas y URLs.
7. Añade transiciones vistosas pero breves y stickers/iconos animados solo en momentos narrativos útiles. Usa efectos de sonido puntuales cuando un objeto aparece o una acción ocurre; no tapes voz ni música. Conserva/mezcla el audio original con ducking si se añade música.
8. Conserva `props.json` existente: cambia únicamente lo necesario para la petición y valida la estructura. Nunca edites directamente el material original del usuario.
9. Antes de previsualizar o exportar, verifica que cada ruta `src` de audio/video, logo, imagen, música y SFX exista dentro de la carpeta seleccionada. Las rutas son relativas a esa carpeta porque Remotion la usa como `--public-dir`; jamás agregues `public/` al inicio. Si la voz ya viene mezclada con la música, deja `music: null`; si es pista aparte, conserva su nombre real y ruta.
10. Lanza o actualiza la preview en `http://localhost:4000`, comprueba visualmente inicio, al menos un cambio entre escenas y el cierre. Revisa especialmente el logo final completo y centrado. Tras cada cambio, deja la preview abierta y detente para que el usuario la revise.
11. Nunca exportes/renderices hasta que el usuario apruebe esa versión concreta después de verla en la preview. Si pide cambios, la aprobación previa ya no aplica. Tras la aprobación, exporta, verifica duración, resolución, audio y entrega el archivo.

## Herramientas y recursos

- Remotion ya es el motor de este proyecto y las skills oficiales se pueden consultar en `https://github.com/remotion-dev/skills`.
- En `.claude/skills/` están instaladas las skills de motion graphics para Remotion y las referencias oficiales de Remotion para crear, componer, renderizar, subtitular y manejar el Studio. En `.claude/skills/pixijs/` y `pixijs-3d/` está la guía oficial de PixiJS. Para Codex, esta guía del proyecto mantiene el flujo y sus límites.
- Motion graphics director de referencia: `https://github.com/Miftahul-Islam-Efaz/Motion-graphics-skill`. Sus instrucciones de Claude Code `/plugin marketplace` no son comandos de Codex; adapta ideas útiles al flujo Remotion.
- Animación de referencia para Remotion: `https://github.com/haidrrrry/claude-remotion-skill`. La ruta `~/.claude/skills` solo la detecta Claude Code; este documento mantiene el flujo reutilizable en Codex.
- PixiJS: `https://pixijs.com/` y skills oficiales `https://github.com/pixijs/pixijs-skills`. PixiJS está instalado como dependencia del proyecto. No uses PixiJS para sustituir una composición sencilla de Remotion.
- Mantén las skills externas como referencia, revisa su contenido antes de ejecutar scripts y no cambies las reglas locales de aprobación, seguridad o protección de originales.

## Entrega

En español, resume brevemente qué cambió, confirma que la preview está abierta y comparte la ruta del video cuando el render ya se haya aprobado y terminado. Si solo se revisó la preview, no afirmes que el video está exportado.
