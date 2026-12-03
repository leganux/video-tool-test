// Final render. Requires --approved: only after the user OKs the preview.
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {fail, ROOT, validatePropsAssets, videoDir} from './lib/common.ts';

const [name, flag] = process.argv.slice(2);
const dir = videoDir(name);
if (flag !== '--approved') fail('Render bloqueado. Primero revisa http://localhost:4000 y aprueba; luego: npm run render -- <carpeta> --approved');
validatePropsAssets(dir);
const stamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
const out = path.join(dir, 'output', `${name}_${stamp}.mp4`);
execFileSync('npx', ['remotion', 'render', 'src/index.ts', 'Short', out, `--public-dir=${dir}`, `--props=${path.join(dir, 'props.json')}`, '--codec=h264', '--crf=18', '--audio-bitrate=192k'], {cwd: ROOT, stdio: 'inherit'});
console.log(`✔ ${out}`);
