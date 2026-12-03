# Edición fina

## Quitar tomas repetidas o frases fallidas
1. Lee `words` en `props.json` y localiza arranques falsos y repeticiones. Conserva normalmente la última toma completa.
2. Whisper puede omitir repeticiones o inventar frases en pausas ("¡Suscríbete!", "Subtítulos por..."). Borra de `words` las inventadas.
3. Corta en pausas reales, con tiempos de la línea de tiempo de la preview:
```bash
npm run cut -- 01_x 7.6-11.9 46.1-49.5
```
Reajusta words, overlays, punchIns, scenes y sfx; guarda `props.backup.json`. Cada ejecución usa los tiempos ya actualizados. Después reinicia la preview y pide al usuario escuchar los cortes.

## Efectos de sonido (`sfx/`)
No se colocan solos. Lista la carpeta, decide por nombre (y escuchando si puedes) y añade en `props.json`:
```json
"sfx": [{"src": "sfx/whoosh.mp3", "at": 4.2, "volume": 0.5}]
```
Úsalos en entradas de tarjetas, punch-ins y cambios de escena, sin tapar la voz. Si un proyecto antiguo no tiene `sfx/`, créala.

## Logo
```json
{"type": "image", "start": 0, "end": 30, "src": "assets/logo.png", "x": 150, "y": 70, "width": 170, "plate": true}
```
`x` es el centro, `y` el borde superior. `plate` añade un círculo blanco (para logos oscuros). En grande, comprueba que no tape la cara, también durante los punch-ins.
