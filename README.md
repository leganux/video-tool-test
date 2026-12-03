# video-studio-pro

Videos verticales 9:16 por código con Remotion: auto-cut, subtítulos con Whisper local, gráficos animados, música y efectos, comerciales a partir de un audio, preview y render. Funciona con cualquier asistente de IA o a mano.

- Instalación: [skill/references/instalacion.md](skill/references/instalacion.md)
- Flujo completo: [skill/SKILL.md](skill/SKILL.md)
- Asistentes: [CLAUDE.md](CLAUDE.md) (Claude), [AGENTS.md](AGENTS.md) (Codex), [GEMINI.md](GEMINI.md) (Gemini)

## Sin IA
```bash
npm run new -- "mi video"
```
Pon tus archivos en `Videos/01_mi_video/raw`, y luego:
```bash
npm run prepare-video -- 01_mi_video
```
```bash
npm run preview -- 01_mi_video
```
Edita `props.json`, revisa en http://localhost:4000 (reinicia la preview tras editar) y, cuando te guste:
```bash
npm run render -- 01_mi_video --approved
```

Antes de abrir Studio o renderizar, los scripts comprueban que todos los archivos citados en `props.json` existan dentro de la carpeta seleccionada. Las rutas como `music.src` son relativas a esa carpeta, por ejemplo `audio/pista.mp3`; no uses `public/audio/...`. Si la voz ya incluye música, deja `music: null`. Si el preflight señala recursos faltantes, corrige `props.json` o selecciona la carpeta correcta antes de aprobar la exportación.
