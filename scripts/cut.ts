// Removes ranges (seconds of the preview timeline) and re-times everything else.
// Usage: npm run cut -- <carpeta> 7.6-11.9 46.1-49.5
import fs from 'node:fs';
import path from 'node:path';
import type {Segment, ShortProps} from '../src/types.ts';
import {fail, videoDir} from './lib/common.ts';

const [name, ...args] = process.argv.slice(2);
const file = path.join(videoDir(name), 'props.json');
const cuts = args.map((a) => a.split('-').map(Number) as [number, number]).sort((x, y) => x[0] - y[0]);
if (!cuts.length || cuts.some(([a, b], i) => !(a >= 0 && b > a) || (i > 0 && a < cuts[i - 1][1]))) fail('Indica rangos sin solaparse, p. ej. 7.6-11.9');
const p: ShortProps = JSON.parse(fs.readFileSync(file, 'utf8'));
fs.copyFileSync(file, path.join(path.dirname(file), 'props.backup.json'));

// Old timeline time -> new timeline time.
const map = (t: number) => Number((t - cuts.reduce((s, [a, b]) => s + Math.max(0, Math.min(t, b) - a), 0)).toFixed(3));
const ranged = <T extends {start: number; end: number}>(list: T[]) => list.map((x) => ({...x, start: map(x.start), end: map(x.end)})).filter((x) => x.end - x.start > 0.05);
const removed = (t: number) => cuts.some(([a, b]) => t >= a && t < b);

let offset = 0;
const segments: Segment[] = [];
for (const s of p.segments) {
  const end = offset + s.to - s.from;
  let cursor = offset;
  for (const [a, b] of [...cuts, [end, end] as [number, number]]) {
    const stop = Math.min(a, end);
    if (stop - cursor > 0.05) segments.push({...s, from: s.from + cursor - offset, to: s.from + stop - offset});
    cursor = Math.max(cursor, Math.min(b, end));
  }
  offset = end;
}
p.segments = segments;
p.words = ranged(p.words.filter((w) => !removed((w.start + w.end) / 2)));
p.overlays = ranged(p.overlays);
p.punchIns = ranged(p.punchIns);
if (p.scenes) p.scenes = ranged(p.scenes);
if (p.sfx) p.sfx = p.sfx.filter((s) => !removed(s.at)).map((s) => ({...s, at: map(s.at)}));
fs.writeFileSync(file, JSON.stringify(p, null, 2));
console.log(`✔ ${segments.reduce((s, x) => s + x.to - x.from, 0).toFixed(1)}s (copia anterior en props.backup.json)`);
