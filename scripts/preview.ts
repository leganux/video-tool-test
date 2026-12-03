// Remotion Studio on port 4000 for one video.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import {fail, ROOT, validatePropsAssets, videoDir} from './lib/common.ts';

const dir = videoDir(process.argv[2]);
const props = path.join(dir, 'props.json');
if (!fs.existsSync(props)) fail('Falta props.json: ejecuta prepare-video primero');
validatePropsAssets(dir, props);
const busy = await new Promise<boolean>((resolve) => {
  const s = net.connect(4000, 'localhost');
  s.on('connect', () => { s.destroy(); resolve(true); });
  s.on('error', () => resolve(false));
});
if (busy) fail('El puerto 4000 está ocupado. Cierra el Studio anterior.');
spawn('npx', ['remotion', 'studio', 'src/index.ts', '--port=4000', `--public-dir=${dir}`, `--props=${props}`], {cwd: ROOT, stdio: 'inherit'}).on('exit', (c) => process.exit(c ?? 0));
