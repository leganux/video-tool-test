import {toCaptions, transcribe} from '@remotion/install-whisper-cpp';
import fs from 'node:fs';
import path from 'node:path';
import type {Word} from '../../src/types.ts';
import {fail, ffmpeg, WHISPER_DIR, WHISPER_MODEL, WHISPER_VERSION} from './common.ts';

// Transcribes one speech chunk [from, to] on its own, so timestamps cannot drift across pauses.
// Returned times are relative to the media file.
export const transcribeWords = async (media: string, workDir: string, from: number, to: number): Promise<Word[]> => {
  if (!fs.existsSync(path.join(WHISPER_DIR, `ggml-${WHISPER_MODEL}.bin`))) fail('Whisper no está instalado: npm run setup:whisper');
  const wav = path.resolve(workDir, `${path.parse(media).name}.16k.wav`);
  // whisper.cpp ignores audio under 1s, hence the trailing padding.
  ffmpeg(['-ss', String(from), '-t', String(to - from), '-i', media, '-vn', '-af', 'apad=pad_dur=1', '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
  const whisperCppOutput = await transcribe({
    inputPath: wav,
    whisperPath: WHISPER_DIR,
    whisperCppVersion: WHISPER_VERSION,
    model: WHISPER_MODEL,
    modelFolder: WHISPER_DIR,
    tokenLevelTimestamps: true,
    splitOnWord: true,
    language: (process.env.WHISPER_LANGUAGE || 'es') as 'es',
    printOutput: false,
  });
  fs.rmSync(wav);
  const words: Word[] = [];
  for (const c of toCaptions({whisperCppOutput}).captions) {
    const text = c.text.trim();
    if (!text || /^\[.*\]$|^\(.*\)$/.test(text)) continue;
    const last = words[words.length - 1];
    // A token without leading space continues the previous word.
    if (last && !c.text.startsWith(' ')) {
      last.text += text;
      last.end = c.endMs / 1000;
    } else words.push({text, start: c.startMs / 1000, end: c.endMs / 1000});
  }
  const length = to - from;
  return words.map((w) => ({text: w.text, start: from + Math.min(w.start, length), end: from + Math.min(w.end, length)}));
};
