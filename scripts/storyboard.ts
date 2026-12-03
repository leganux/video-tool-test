// Timed transcript -> storyboard.json (one image prompt per scene).
// Usage: npm run storyboard -- <carpeta> [--seconds=3.5] [--style="..."] [--brief="..."] [--force]
import {GoogleGenAI} from '@google/genai';
import fs from 'node:fs';
import path from 'node:path';
import {parseArgs} from 'node:util';
import type {ShortProps} from '../src/types.ts';
import {fail, videoDir} from './lib/common.ts';

const {values: o, positionals} = parseArgs({
  allowPositionals: true,
  options: {
    seconds: {type: 'string', default: '3.5'},
    style: {type: 'string', default: 'fotografía publicitaria cinematográfica, luz suave, colores coherentes'},
    brief: {type: 'string', default: ''},
    force: {type: 'boolean', default: false},
  },
});
const dir = videoDir(positionals[0]);
const out = path.join(dir, 'storyboard.json');
if (fs.existsSync(out) && !o.force) fail('storyboard.json ya existe. Edítalo o usa --force');
const p: ShortProps = JSON.parse(fs.readFileSync(path.join(dir, 'props.json'), 'utf8'));
if (!p.words.length) fail('props.json no tiene palabras: ejecuta prepare-video -- <carpeta> --comercial');
const total = p.segments.reduce((s, x) => s + x.to - x.from, 0);

// Scene boundaries follow sentence ends once the target length is reached.
const scenes: {start: number; end: number; text: string; prompt: string; headline: string; outro?: boolean}[] = [];
let start = 0;
let text: string[] = [];
p.words.forEach((w, i) => {
  text.push(w.text);
  const next = p.words[i + 1];
  const length = (next?.start ?? total) - start;
  if (next && !(length >= Number(o.seconds) * 0.6 && /[.,!?]$/.test(w.text)) && length < Number(o.seconds) * 1.4) return;
  const end = Number((next?.start ?? total).toFixed(3));
  scenes.push({start, end, text: text.join(' '), prompt: '', headline: ''});
  start = end;
  text = [];
});

if (process.env.GEMINI_API_KEY) {
  const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});
  const res = await ai.models.generateContent({
    model: process.env.GEMINI_TEXT_MODEL || 'gemini-3.8-flash',
    contents: `Eres director de arte de un comercial vertical 9:16. Para cada escena escribe "prompt" (en inglés, descripción visual concreta, sin texto, letras ni logotipos dentro de la imagen, sin personas reales ni marcas ajenas) y "headline" (en el idioma de la locución, máximo 4 palabras, o "" si no aporta). Mantén personajes, paleta y estilo coherentes. Contexto: ${o.brief || 'ninguno'}.
Escenas: ${JSON.stringify(scenes.map((s, i) => ({i, text: s.text})))}
Responde solo un array JSON [{"i":0,"prompt":"","headline":""}].`,
    config: {responseMimeType: 'application/json'},
  });
  for (const r of JSON.parse(res.text ?? '[]') as {i: number; prompt: string; headline: string}[]) {
    if (scenes[r.i]) Object.assign(scenes[r.i], {prompt: r.prompt, headline: r.headline});
  }
} else console.log('Sin GEMINI_API_KEY: completa "prompt" y "headline" a mano (o con tu asistente).');

// DreamEvent's final frame is composited from the real logo and exact URL in Remotion.
// Keep it as a storyboard beat, but never generate it with an image model.
if (scenes.length) {
  scenes[scenes.length - 1].outro = true;
  scenes[scenes.length - 1].headline = '';
}

fs.writeFileSync(out, JSON.stringify({style: o.style, scenes}, null, 2));
console.log(`✔ ${out}: ${scenes.length} escenas; ${(scenes.length ? scenes.length - 1 : 0)} imágenes + cierre compuesto. Revísalo antes de generar.`);
