// Auto-cut + Whisper + props.json. Usage: npm run prepare-video -- 01_x [--noise=-35] [--min-silence=0.5] [--pad=0.12] [--fillers=eh,em] [--no-cut] [--force]
import fs from 'node:fs';
import path from 'node:path';
import {parseArgs} from 'node:util';
import type {Segment, ShortProps, Word} from '../src/types.ts';
import {AUDIO, duration, fail, ffmpeg, IMAGE, list, silences, VIDEO, videoDir} from './lib/common.ts';
import {transcribeWords} from './lib/whisper.ts';

const {values: o, positionals} = parseArgs({
  allowPositionals: true,
  options: {
    noise: {type: 'string', default: '-35'},
    'min-silence': {type: 'string', default: '0.5'},
    pad: {type: 'string', default: '0.12'},
    fillers: {type: 'string', default: 'eh,ehh,em,emm,mm,mmm,um,umm,uh,uhh,ah,ahh'},
    'no-cut': {type: 'boolean', default: false},
    comercial: {type: 'boolean', default: false}, // finished radio-style spot: keep audio intact
    force: {type: 'boolean', default: false},
  },
});
if (o.comercial) o['no-cut'] = true;
const dir = videoDir(positionals[0]);
const propsFile = path.join(dir, 'props.json');
if (fs.existsSync(propsFile) && !o.force) fail('props.json ya existe (puede tener ediciones). Usa --force para regenerarlo; se guarda copia en props.backup.json');
const work = path.join(dir, 'work');
fs.mkdirSync(work, {recursive: true});

const clean = (s: string) => s.toLowerCase().replace(/[^\p{L}]/gu, '');
const fillers = new Set(o.fillers!.split(',').map(clean).filter(Boolean));
const pad = Number(o.pad);

// Complement of a set of ranges within [0, total]; slivers under 0.15s are discarded.
const invert = (ranges: [number, number][], total: number) => {
  const out: [number, number][] = [];
  let cursor = 0;
  for (const [a, b] of [...ranges].sort((x, y) => x[0] - y[0]).concat([[total, total]])) {
    if (a - cursor > 0.15) out.push([cursor, a]);
    cursor = Math.max(cursor, b);
  }
  return out;
};

// raw/ footage or voice recordings win; otherwise the generated voice in audio/.
let sources = list(path.join(dir, 'raw'), new RegExp(`${VIDEO.source}|${AUDIO.source}`, 'i')).map((f) => `raw/${f}`);
if (!sources.length) sources = list(path.join(dir, 'audio'), /^voz.*\.wav$/i).map((f) => `audio/${f}`);
if (!sources.length) fail('No hay material en raw/ ni voz en audio/. Para modo faceless: npm run script -- <carpeta> "tema"');

const segments: Segment[] = [];
const words: Word[] = [];
const report: string[] = [];
let offset = 0;

for (const [i, rel] of sources.entries()) {
  const input = path.join(dir, rel);
  const kind = VIDEO.test(rel) ? 'video' : 'audio';
  // Normalised proxy: constant 30fps H.264, frequent keyframes, browser-safe.
  const src = `work/${String(i).padStart(2, '0')}_${path.parse(rel).name}.${kind === 'video' ? 'mp4' : 'wav'}`;
  const proxy = path.join(dir, src);
  ffmpeg(['-i', input, ...(kind === 'video'
    ? ['-vf', "scale='if(gt(iw,ih),-2,min(1080,iw))':'if(gt(iw,ih),min(1920,ih),-2)',fps=30", '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-g', '30', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '48000']
    : ['-vn', '-ar', '48000']), proxy]);
  const total = duration(proxy);
  // 1) speech chunks = everything that is not silence (with padding).
  const quiet: [number, number][] = [];
  for (const [a, b] of silences(proxy, Number(o.noise), Number(o['min-silence']))) {
    const from = a <= 0.05 ? 0 : a + pad;
    const to = b >= total - 0.05 ? total : b - pad;
    if (to > from) quiet.push([from, to]);
  }
  // Long chunks make Whisper timestamps drift: split them at short natural pauses (max ~8s).
  const breaths = silences(proxy, Number(o.noise), 0.12).map(([a, b]) => (a + b) / 2);
  const chunks: [number, number][] = [];
  for (let [a, b] of invert(quiet, total)) {
    while (b - a > 8) {
      const near = breaths.filter((m) => m > a + 3 && m < a + 8);
      const cut = near.length ? near[near.length - 1] : a + 8;
      chunks.push([a, cut]);
      a = cut;
    }
    chunks.push([a, b]);
  }

  // 2) transcribe each chunk; 3) drop fillers (and silences unless --no-cut).
  const spoken: Word[] = [];
  const removed: [number, number][] = o['no-cut'] ? [] : [...quiet];
  for (const [a, b] of chunks) {
    const found = await transcribeWords(proxy, work, a, b);
    spoken.push(...found);
    if (o['no-cut']) continue;
    const bad = found.filter((w) => fillers.has(clean(w.text)));
    for (const w of bad) report.push(`${rel}: muletilla "${w.text}" en ${w.start.toFixed(2)}s`);
    // A chunk made only of fillers goes entirely.
    if (bad.length && bad.length === found.length) removed.push([a, b]);
    else for (const w of bad) removed.push([w.start, w.end]);
  }
  const keep = invert(removed, total);

  const kept = spoken.filter((w) => !(!o['no-cut'] && fillers.has(clean(w.text))));
  const placed = new Set<Word>();
  for (const [from, to] of keep) {
    segments.push({src, kind, from, to});
    for (const w of kept) {
      // Assign each word to the first kept range it overlaps.
      if (placed.has(w) || w.end <= from || w.start >= to) continue;
      placed.add(w);
      words.push({text: w.text, start: offset + Math.max(w.start, from) - from, end: offset + Math.min(w.end, to) - from});
    }
    offset += to - from;
  }
  for (const w of kept) if (!placed.has(w)) report.push(`${rel}: palabra fuera de los cortes "${w.text}" (${w.start.toFixed(2)}s); revisa --noise`);
  report.push(`${rel}: ${total.toFixed(1)}s -> ${keep.reduce((s, [a, b]) => s + b - a, 0).toFixed(1)}s en ${keep.length} cortes`);
}

const music = list(path.join(dir, 'audio'), AUDIO).find((f) => !/^voz/i.test(f));
const hasFootage = segments.some((s) => s.kind === 'video');
const assets = list(path.join(dir, 'assets'), new RegExp(`${IMAGE.source}|${VIDEO.source}`, 'i')).map((f) => `assets/${f}`);

const props: ShortProps = {
  fps: 30,
  segments,
  words,
  overlays: [],
  punchIns: [],
  backgrounds: hasFootage ? [] : assets.filter((a) => /\/(bg|fondo)/i.test(a)),
  music: music ? {src: `audio/${music}`, volume: 0.35, duckedVolume: 0.08} : null,
  captions: {accent: '#FFE600', wordsPerPage: 3, bottom: 480},
  progressBar: true,
};
if (fs.existsSync(propsFile)) fs.copyFileSync(propsFile, path.join(dir, 'props.backup.json'));
fs.writeFileSync(propsFile, JSON.stringify(props, null, 2));
console.log(report.join('\n'));
console.log(`\nTranscripción: ${words.map((w) => w.text).join(' ')}`);
console.log(`Assets disponibles: ${assets.join(', ') || 'ninguno'}`);
console.log(`Efectos de sonido (sfx/): ${list(path.join(dir, 'sfx'), AUDIO).map((f) => `sfx/${f}`).join(', ') || 'ninguno'}`);
console.log(`✔ ${propsFile} (${offset.toFixed(1)}s, ${words.length} palabras)`);
