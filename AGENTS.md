# Instrucciones para Codex

Este proyecto produce videos verticales con Remotion. Antes de crear o editar un video, lee `skill/SKILL.md` completo y las referencias de `skill/references/` que apliquen. Es la única fuente de verdad.

Para solicitudes de videos promocionales de DreamEvent, lee también `skill/dreamevent-video/SKILL.md`. El usuario puede entregar solo audio; el guion original es opcional.

Para la serie de audios promocionales DreamEvent de `Videos/03_*` a `Videos/16_*`, consulta también `drevent.md` para seguir el flujo de guiones, transcripción, storyboard, marca, edición, aprobación y exportación en orden.

Reglas innegociables:
1. No renderices sin que el usuario apruebe la preview en http://localhost:4000.
2. No modifiques ni borres los originales del usuario (`raw/`, `assets/`, `sfx/`, música).
3. No muestres ni subas `.env`.
4. Antes de generar imágenes (de pago), muestra el storyboard y la cantidad, y espera el visto bueno.
5. Responde en español.

Comandos: `npm run new | prepare-video | cut | script | storyboard | images | preview | render | typecheck`.
