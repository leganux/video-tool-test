// storyboard.json -> images in assets/generated/ + props.scenes.
// Usage: npm run images -- <carpeta> [--provider=gemini|fal|placeholder] [--model=...] [--only=2,5] [--force]
import {GoogleGenAI} from '@google/genai';
import fs from 'node:fs';
import path from 'node:path';
import {parseArgs} from 'node:util';
import type {ShortProps} from '../src/types.ts';
import {fail, ffmpeg, videoDir} from './lib/common.ts';

const {values: o, positionals} = parseArgs({
  allowPositionals: true,
  options: {provider: {type: 'string'}, model: {type: 'string'}, only: {type: 'string'}, force: {type: 'boolean', default: false}},
});
const dir = videoDir(positionals[0]);
const board: {style: string; scenes: {start: number; end: number; text?: string; prompt: string; headline?: string; asset?: string; outro?: boolean}[]} = JSON.parse(fs.readFileSync(path.join(dir, 'storyboard.json'), 'utf8'));
const provider = o.provider || process.env.IMAGE_PROVIDER || 'gemini';
if (!['gemini', 'fal', 'placeholder'].includes(provider)) fail(`Proveedor desconocido: ${provider}`);
if (provider === 'gemini' && !process.env.GEMINI_API_KEY) fail('Falta GEMINI_API_KEY en .env');
if (provider === 'fal' && !process.env.FAL_KEY) fail('Falta FAL_KEY en .env');
if (provider !== 'placeholder' && board.scenes.some((s) => !s.outro && !s.prompt.trim())) fail('Hay escenas sin "prompt" en storyboard.json');
const only = o.only?.split(',').map(Number);
const outDir = path.join(dir, 'assets/generated');
fs.mkdirSync(outDir, {recursive: true});

const ext = (b: Buffer) => (b.subarray(0, 4).toString('hex') === '89504e47' ? 'png' : b.subarray(8, 12).toString() === 'WEBP' ? 'webp' : 'jpg');

const fromGemini = async (prompt: string) => {
  const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});
  const res = await ai.interactions.create({
    model: o.model || process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image',
    input: prompt,
    response_format: {type: 'image', mime_type: 'image/jpeg', aspect_ratio: '9:16'},
  });
  const data = (res as {output_image?: {data?: string}}).output_image?.data;
  if (!data) throw new Error('Gemini no devolvió imagen');
  return Buffer.from(data, 'base64');
};

const fromFal = async (prompt: string) => {
  const model = o.model || process.env.FAL_MODEL || 'fal-ai/flux/schnell';
  const res = await fetch(`https://fal.run/${model}`, {
    method: 'POST',
    headers: {Authorization: `Key ${process.env.FAL_KEY}`, 'Content-Type': 'application/json'},
    body: JSON.stringify({...JSON.parse(process.env.FAL_INPUT || '{}'), prompt}),
  });
  if (!res.ok) throw new Error(`fal.ai ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = (await res.json()) as {images?: {url: string}[]; image?: {url: string}};
  const url = json.images?.[0]?.url ?? json.image?.url;
  if (!url) throw new Error('fal.ai no devolvió imagen (¿el modelo es de imagen?)');
  const img = await fetch(url);
  if (!img.ok) throw new Error(`No se pudo descargar la imagen (${img.status})`);
  return Buffer.from(await img.arrayBuffer());
};

const find = (base: string) => fs.readdirSync(outDir).find((f) => f.startsWith(`${base}.`));
const scenes: NonNullable<ShortProps['scenes']> = [];
for (const [i, s] of board.scenes.entries()) {
  // The final branded shot is rendered from the real logo asset and exact text in Remotion.
  // Never ask an image model to draw the brand, logo, or website URL.
  if (s.outro) continue;
  const base = `scene_${String(i + 1).padStart(2, '0')}`;
  let file = find(base);
  const redo = only ? only.includes(i + 1) : o.force;
  if (!file || redo) {
    const prompt = `${s.prompt}. Style: ${board.style}. Vertical 9:16. Photographic background only. Absolutely no text, writing, letters, numbers, logos, brand names, URLs, website addresses, signs, labels, watermarks, fake app icons, or imitation branding. Never draw a logo or web address; those are composited separately from the supplied original logo file. Any device screens must be blank or show indistinct, unreadable color shapes.`;
    if (file) fs.renameSync(path.join(outDir, file), path.join(outDir, `old_${Date.now()}_${file}`));
    if (provider === 'placeholder') {
      file = `${base}.png`;
      const color = ['0x1d4ed8', '0x7c3aed', '0x0f766e', '0xb45309'][i % 4];
      ffmpeg(['-f', 'lavfi', '-i', `color=c=${color}:s=1080x1920`, '-frames:v', '1', path.join(outDir, file)]);
    } else {
      const bytes = await (provider === 'fal' ? fromFal(prompt) : fromGemini(prompt));
      file = `${base}.${ext(bytes)}`;
      fs.writeFileSync(path.join(outDir, file), bytes);
    }
    console.log(`✔ ${i + 1}/${board.scenes.length} ${file}`);
  }
  const asset = s.asset ?? file;
  if (!asset || !fs.existsSync(path.join(outDir, asset))) fail(`Falta la imagen asignada a la escena ${i + 1}: ${asset ?? base}`);
  scenes.push({src: `assets/generated/${asset}`, start: s.start, end: s.end});
}

const propsFile = path.join(dir, 'props.json');
const p: ShortProps = JSON.parse(fs.readFileSync(propsFile, 'utf8'));
p.scenes = scenes;
p.brandOutro = board.scenes.some((s) => s.outro)
  ? {logo: fs.existsSync(path.join(dir, 'assets/dreamevent_logo.png')) ? 'assets/dreamevent_logo.png' : undefined, start: board.scenes.find((s) => s.outro)!.start, end: p.segments.reduce((sum, segment) => sum + segment.to - segment.from, 0)}
  : undefined;
const titleVariants = ['glass', 'ribbon'] as const;
const titles = board.scenes.flatMap((s, i) => s.headline ? [{
  type: 'title' as const,
  start: s.start,
  end: s.end,
  text: s.headline,
  variant: titleVariants[i % titleVariants.length],
  from: 'storyboard' as const,
}] : []);
const badgeIcons = ['qr', 'seat', 'wallet', 'ticket', 'camera', 'heart', 'check'] as const;
const cues: [RegExp, typeof badgeIcons[number]][] = [
  [/\b(qr|c[oó]digo|acceso|ingreso|entrada)\b/i, 'qr'],
  [/\b(mesa|mesas|sentar|asiento|acomod|distribuci[oó]n)\b/i, 'seat'],
  [/\b(presupuesto|gastos?|pagos?|cuentas?|proveedores?|anticipo)\b/i, 'wallet'],
  [/\b(boletos?|entradas?|tickets?|tienda|merch)\b/i, 'ticket'],
  [/\b(fotos?|fotograf[ií]as?|galer[ií]a|recuerdos?|muro|descarga)\b/i, 'camera'],
  [/\b(red social|reacciones?|comentarios?|etiquetas?|comunidad)\b/i, 'heart'],
  [/\b(invitaci[oó]n|confirmaciones?|rsvp|lista de invitados)\b/i, 'check'],
];
const badges: NonNullable<ShortProps['overlays']> = [];
const badgeSfx: NonNullable<ShortProps['sfx']> = [];
for (const scene of board.scenes.filter((s) => !s.outro)) {
  if (badges.length >= 3) break;
  const text = scene.text ?? scene.prompt;
  const icon = cues.find(([pattern]) => pattern.test(text))?.[1];
  if (!icon || scene.end - scene.start < 1.7) continue;
  if (badges.some((badge) => badge.type === 'badge' && badge.icon === icon)) continue;
  const at = Math.min(scene.start + 0.35, scene.end - 1.35);
  badges.push({type: 'badge', icon, start: at, end: Math.min(scene.end, at + 1.75), x: 140, y: 640, size: 130, from: 'storyboard'});
  badgeSfx.push({src: 'sfx/dragon-studio-clean-minimal-pop-467466.mp3', at: at + 0.05, volume: 0.2, from: 'storyboard'});
}
if (badges.length === 0 && board.scenes.filter((s) => !s.outro).length === 1) {
  const scene = board.scenes.find((s) => !s.outro)!;
  const at = Math.min(scene.start + 0.9, scene.end - 1.35);
  if (at >= scene.start) {
    badges.push({type: 'badge', icon: 'sparkle', start: at, end: Math.min(scene.end, at + 1.6), x: 140, y: 640, size: 130, from: 'storyboard'});
    badgeSfx.push({src: 'sfx/dragon-studio-clean-minimal-pop-467466.mp3', at: at + 0.05, volume: 0.18, from: 'storyboard'});
  }
}
if (badges.length === 0 && board.scenes.filter((s) => !s.outro).length > 1) {
  const scene = board.scenes.find((s) => !s.outro && s.end - s.start >= 1.7) ?? board.scenes[0];
  const at = Math.max(0, Math.min(scene.start + 0.45, scene.end - 1.35));
  badges.push({type: 'badge', icon: 'sparkle', start: at, end: Math.min(scene.end, at + 1.6), x: 140, y: 640, size: 130, from: 'storyboard'});
  badgeSfx.push({src: 'sfx/dragon-studio-clean-minimal-pop-467466.mp3', at: at + 0.05, volume: 0.18, from: 'storyboard'});
}
p.overlays = [
  ...p.overlays.filter((x) => x.from !== 'storyboard'),
  ...titles,
  ...badges,
];
p.sfx = [
  ...(p.sfx ?? []).filter((x) => x.from !== 'storyboard'),
  ...badgeSfx,
];
fs.writeFileSync(propsFile, JSON.stringify(p, null, 2));
console.log(`✔ props.json actualizado (${scenes.length} imágenes; ${titles.length} titulares animados; ${badges.length} stickers; cierre de marca compuesto en Remotion). Siguiente: npm run preview -- <carpeta>`);
