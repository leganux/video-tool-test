# Instalación

Requisitos: Node.js 20.12 o superior, ffmpeg y ffprobe, git, make y un compilador C++ (en macOS: `xcode-select --install`, `brew install node ffmpeg`). Probado solo en macOS Apple Silicon. Unos 2 GB para instalar; cada video necesita varios GB libres.

```bash
npm install
```
```bash
cp -n .env.example .env
```
```bash
npm run setup:whisper
```
```bash
npm run typecheck
```

Claves en `.env` (nunca se suben a git):
- `GEMINI_API_KEY`: guion, voz, storyboard e imágenes Gemini.
- `FAL_KEY`: solo si usas fal.ai.
- Sin claves funcionan igual: cortes, subtítulos, gráficos, preview y render.

`Videos/` y `whisper.cpp/` no se versionan: al clonar, copia aparte tus videos.
