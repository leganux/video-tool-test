import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '../..');
export const WHISPER_DIR = path.join(ROOT, 'whisper.cpp');
export const WHISPER_VERSION = '1.5.5';
export const WHISPER_MODEL = 'small' as const;

const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

export const fail = (msg: string): never => {
  console.error(`✖ ${msg}`);
  process.exit(1);
};

export const videoDir = (name?: string) => {
  if (!name || name !== path.basename(name)) fail('Indica el nombre de la carpeta, p. ej. 01_mi_video');
  const dir = path.join(ROOT, 'Videos', name!);
  if (!fs.existsSync(dir)) fail(`No existe ${dir}. Créala con: npm run new -- "nombre"`);
  return dir;
};

// Remotion staticFile() resolves from the video's --public-dir. Catch missing
// resources before Chromium starts and reports a less useful playback error.
export const validatePropsAssets = (dir: string, propsPath = path.join(dir, 'props.json')) => {
  if (!fs.existsSync(propsPath)) fail(`Falta ${propsPath}`);

  let props: any;
  try {
    props = JSON.parse(fs.readFileSync(propsPath, 'utf8'));
  } catch (error) {
    fail(`No se pudo leer ${propsPath}: ${error instanceof Error ? error.message : String(error)}`);
  }

  const refs: {label: string; src: string}[] = [];
  for (const [i, segment] of (props.segments ?? []).entries()) if (segment.src) refs.push({label: `segments[${i}].src`, src: segment.src});
  for (const [i, overlay] of (props.overlays ?? []).entries()) if (overlay.type === 'image' && overlay.src) refs.push({label: `overlays[${i}].src`, src: overlay.src});
  for (const [i, background] of (props.backgrounds ?? []).entries()) if (background) refs.push({label: `backgrounds[${i}]`, src: background});
  for (const [i, scene] of (props.scenes ?? []).entries()) if (scene.src) refs.push({label: `scenes[${i}].src`, src: scene.src});
  if (props.music?.src) refs.push({label: 'music.src', src: props.music.src});
  for (const [i, effect] of (props.sfx ?? []).entries()) if (effect.src) refs.push({label: `sfx[${i}].src`, src: effect.src});

  const root = path.resolve(dir);
  const missing = refs.filter(({src}) => {
    if (path.isAbsolute(src) || src === 'public' || src.startsWith(`public${path.sep}`) || src.startsWith('public/')) return true;
    const resolved = path.resolve(root, src);
    return !resolved.startsWith(`${root}${path.sep}`) || !fs.existsSync(resolved) || !fs.statSync(resolved).isFile();
  });
  if (missing.length === 0) return;

  const availableAudio = [...list(path.join(dir, 'audio'), AUDIO), ...list(path.join(dir, 'music'), AUDIO)];
  const suggestions = availableAudio.length
    ? `\nAudios encontrados: ${availableAudio.map((name) => `audio/${name}`).join(', ')}. Usa la ruta real si es música sola; si el audio ya trae voz y música, deja music en null para no duplicarlo.`
    : '';
  fail(`Hay recursos referenciados que no existen dentro de ${path.relative(ROOT, dir)}:\n${missing.map(({label, src}) => `- ${label}: "${src}"`).join('\n')}\nLas rutas de props.json son relativas a la carpeta del video (--public-dir); no llevan prefijo "public/".${suggestions}`);
};

export const list = (dir: string, ext: RegExp) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => !f.startsWith('.') && ext.test(f)).sort((a, b) => a.localeCompare(b, undefined, {numeric: true})) : [];

export const VIDEO = /\.(mp4|mov|m4v|webm|mkv)$/i;
export const AUDIO = /\.(mp3|wav|m4a|aac|ogg|flac)$/i;
export const IMAGE = /\.(png|jpe?g|webp|gif|svg)$/i;

export const ffmpeg = (args: string[]) => execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], {stdio: 'inherit'});

export const duration = (file: string) =>
  Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim());

export const silences = (file: string, noiseDb: number, minSeconds: number) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-vn', '-af', `silencedetect=noise=${noiseDb}dB:d=${minSeconds}`, '-f', 'null', '-'], {encoding: 'utf8', maxBuffer: 1 << 26});
  if (r.status !== 0) fail(`ffmpeg silencedetect falló:\n${r.stderr}`);
  const out: [number, number][] = [];
  let start: number | null = null;
  for (const m of r.stderr.matchAll(/silence_(start|end): (-?[\d.]+)/g)) {
    if (m[1] === 'start') start = Math.max(0, Number(m[2]));
    else if (start !== null) {
      out.push([start, Number(m[2])]);
      start = null;
    }
  }
  if (start !== null) out.push([start, duration(file)]);
  return out;
};
