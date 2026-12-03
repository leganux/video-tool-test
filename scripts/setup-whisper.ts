import {downloadWhisperModel, installWhisperCpp} from '@remotion/install-whisper-cpp';
import {WHISPER_DIR, WHISPER_MODEL, WHISPER_VERSION} from './lib/common.ts';

await installWhisperCpp({to: WHISPER_DIR, version: WHISPER_VERSION});
await downloadWhisperModel({model: WHISPER_MODEL, folder: WHISPER_DIR});
console.log('✔ whisper.cpp y modelo small listos');
