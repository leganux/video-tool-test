// Faceless mode. Usage: npm run script -- 01_x "tema" [--seconds=40]  |  npm run script -- 01_x --tts-only
import {GoogleGenAI} from '@google/genai';
import fs from 'node:fs';
import path from 'node:path';
import {parseArgs} from 'node:util';
import {fail, videoDir} from './lib/common.ts';

const {values: o, positionals} = parseArgs({
  allowPositionals: true,
  options: {seconds: {type: 'string', default: '40'}, 'tts-only': {type: 'boolean', default: false}, style: {type: 'string', default: 'energético, cercano y claro'}},
});
const [name, topic] = positionals;
const dir = videoDir(name);
if (!process.env.GEMINI_API_KEY) fail('Falta GEMINI_API_KEY en .env');
const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY, httpOptions: {apiVersion: 'v1beta'}});
const scriptFile = path.join(dir, 'guion.txt');

if (!o['tts-only']) {
  if (!topic) fail('Indica el tema entre comillas');
  const res = await ai.models.generateContent({
    model: process.env.GEMINI_TEXT_MODEL || 'gemini-3.8-flash',
    contents: `Escribe el guion de un video vertical de ~${o.seconds} segundos sobre: ${topic}.
Idioma: ${process.env.WHISPER_LANGUAGE || 'es'}. Gancho en los primeros 2 segundos, frases cortas, un giro a la mitad y un llamado a la acción final.
No inventes datos ni cifras. Devuelve SOLO el texto que se narrará: sin títulos, acotaciones, emojis ni markdown.`,
  });
  if (!res.text) fail('Gemini no devolvió texto');
  fs.writeFileSync(scriptFile, res.text!.trim() + '\n');
}
if (!fs.existsSync(scriptFile)) fail('No existe guion.txt');
const script = fs.readFileSync(scriptFile, 'utf8').trim();
console.log(script);

const res = await ai.models.generateContent({
  model: process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts',
  contents: [{role: 'user', parts: [{text: script, speechMetadata: {style: o.style}} as never]}],
  config: {responseModalities: ['AUDIO'], speechConfig: {voiceConfig: {voice: process.env.GEMINI_TTS_VOICE || 'Kore'} as never}},
});
const part = res.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
if (!part?.data) fail('Gemini TTS no devolvió audio');
let audio = Buffer.from(part!.data!, 'base64');
if (audio.subarray(0, 4).toString() !== 'RIFF') {
  // Headerless PCM (24 kHz mono s16le): wrap it as WAV.
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + audio.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(24000, 24); h.writeUInt32LE(48000, 28);
  h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(audio.length, 40);
  audio = Buffer.concat([h, audio]);
}
fs.mkdirSync(path.join(dir, 'audio'), {recursive: true});
fs.writeFileSync(path.join(dir, 'audio/voz.wav'), audio);
console.log('✔ audio/voz.wav. Siguiente: npm run prepare-video -- ' + name);
