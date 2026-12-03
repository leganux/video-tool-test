import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Still image brought to life: slow zoom + drift (Ken Burns) with a short fade-in.
export const Scene = ({src}: {src: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames);
  const zoomIn = random(src) > 0.5;
  const drift = (random(`${src}x`) - 0.5) * 60;
  return (
    <AbsoluteFill style={{opacity: interpolate(frame, [0, 6], [0, 1], {extrapolateRight: 'clamp'}), backgroundColor: 'black'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', scale: String(zoomIn ? 1.08 + 0.1 * p : 1.18 - 0.1 * p), translate: `${drift * (p - 0.5)}px 0`}} />
    </AbsoluteFill>
  );
};
