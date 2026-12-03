import {Audio} from '@remotion/media';
import {interpolate, staticFile, useVideoConfig} from 'remotion';
import type {Word} from '../types';

const FADE = 0.3; // seconds

export const Music = ({src, volume = 0.5, duckedVolume, words}: {src: string; volume?: number; duckedVolume: number; words: Word[]}) => {
  const {fps, durationInFrames} = useVideoConfig();
  // Merge words into speech intervals so music does not pump between words.
  const speech: [number, number][] = [];
  for (const w of words) {
    const last = speech[speech.length - 1];
    if (last && w.start - last[1] < 0.8) last[1] = w.end;
    else speech.push([w.start, w.end]);
  }
  return (
    <Audio
      src={staticFile(src)}
      loop
      loopVolumeCurveBehavior="extend"
      volume={(f) => {
        const t = f / fps;
        const distance = Math.min(Infinity, ...speech.map(([a, b]) => Math.max(a - t, t - b, 0)));
        const level = interpolate(distance, [0, FADE], [duckedVolume, volume], {extrapolateRight: 'clamp'});
        return level * Math.max(0, Math.min(1, (durationInFrames - f) / fps));
      }}
    />
  );
};
