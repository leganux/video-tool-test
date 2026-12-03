import fs from 'node:fs';
import path from 'node:path';
import {fail, ROOT} from './lib/common.ts';

const slug = (process.argv[2] ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
if (!slug) fail('Uso: npm run new -- "nombre del video"');
const base = path.join(ROOT, 'Videos');
fs.mkdirSync(base, {recursive: true});
const next = Math.max(0, ...fs.readdirSync(base).map((d) => parseInt(d, 10) || 0)) + 1;
const name = `${String(next).padStart(2, '0')}_${slug}`;
for (const sub of ['raw', 'assets', 'sfx', 'audio', 'output']) fs.mkdirSync(path.join(base, name, sub), {recursive: true});
console.log(name);
