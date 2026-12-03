import {Audio, Video} from '@remotion/media';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Captions} from './components/Captions';
import {BrandOutro} from './components/BrandOutro';
import {Card, LilacSweep, Sticker, StickerBadge, Title} from './components/Graphics';
import {Music} from './components/Music';
import {ProgressBar} from './components/ProgressBar';
import {PunchIn} from './components/PunchIn';
import {Scene} from './components/Scene';
import type {ShortProps} from './types';

const isVideo = (s: string) => /\.(mp4|mov|webm|m4v)$/i.test(s);

export const Short = (p: ShortProps) => {
  const {fps, durationInFrames} = useVideoConfig();
  const frame = useCurrentFrame();
  const f = (s: number) => Math.round(s * fps);

  // Cumulative rounding keeps cuts aligned with caption timestamps.
  let t = 0;
  const timeline = p.segments.map((s) => {
    const start = f(t);
    t += s.to - s.from;
    return {...s, start, length: Math.max(1, f(t) - start)};
  });
  const bgLength = Math.ceil(durationInFrames / Math.max(1, p.backgrounds.length));

  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg,#0f172a,#312e81 60%,#0f172a)'}}>
      <PunchIn zooms={p.punchIns}>
        {p.backgrounds.map((src, i) => (
          <Sequence key={src} from={i * bgLength} durationInFrames={bgLength}>
            {isVideo(src) ? (
              <Video src={staticFile(src)} muted loop objectFit="cover" style={{width: '100%', height: '100%'}} />
            ) : (
              <Img
                src={staticFile(src)}
                style={{width: '100%', height: '100%', objectFit: 'cover', scale: String(1 + ((frame - i * bgLength) / bgLength) * 0.08)}}
              />
            )}
          </Sequence>
        ))}
        {p.scenes?.map((s) => (
          <Sequence key={s.src + s.start} from={f(s.start)} durationInFrames={Math.max(1, f(s.end) - f(s.start))} premountFor={fps}>
            <Scene src={s.src} />
          </Sequence>
        ))}
        {p.brandOutro && (
          <Sequence from={f(p.brandOutro.start)} durationInFrames={Math.max(1, f(p.brandOutro.end - p.brandOutro.start))}>
            <BrandOutro logo={p.brandOutro.logo} />
          </Sequence>
        )}
        {timeline.map((s, i) => (
          <Sequence key={i} from={s.start} durationInFrames={s.length} premountFor={fps}>
            {s.kind === 'video' ? (
              <Video src={staticFile(s.src)} trimBefore={f(s.from)} objectFit="cover" style={{width: '100%', height: '100%'}} />
            ) : (
              <Audio src={staticFile(s.src)} trimBefore={f(s.from)} />
            )}
          </Sequence>
        ))}
      </PunchIn>

      {p.overlays.map((o, i) => (
        <Sequence key={i} from={f(o.start)} durationInFrames={Math.max(1, f(o.end - o.start))}>
          {o.type === 'title' ? <Title {...o} /> : o.type === 'card' ? <Card {...o} /> : o.type === 'image' ? <Sticker {...o} /> : <StickerBadge {...o} />}
        </Sequence>
      ))}

      {p.sceneTransition && p.scenes?.slice(1).map((s, i) => (
        <Sequence key={`transition-${i}`} from={Math.max(0, f(s.start) - Math.floor(p.sceneTransition!.durationFrames / 2))} durationInFrames={p.sceneTransition!.durationFrames}>
          <LilacSweep durationFrames={p.sceneTransition!.durationFrames} />
        </Sequence>
      ))}
      {p.brandOutro && p.sceneTransition && (
        <Sequence from={Math.max(0, f(p.brandOutro.start) - Math.floor(p.sceneTransition.durationFrames / 2))} durationInFrames={p.sceneTransition.durationFrames}>
          <LilacSweep durationFrames={p.sceneTransition.durationFrames} />
        </Sequence>
      )}

      {p.sfx?.map((s, i) => (
        <Sequence key={`sfx${i}`} from={f(s.at)} layout="none">
          <Audio src={staticFile(s.src)} volume={s.volume ?? 0.6} />
        </Sequence>
      ))}

      <Captions words={p.words.filter((word) => !p.brandOutro || word.start < p.brandOutro.start - 0.05)} stopAt={p.brandOutro?.start} {...p.captions} />
      {p.music && <Music {...p.music} words={p.words} />}
      {p.progressBar && <ProgressBar color={p.captions.accent} />}
    </AbsoluteFill>
  );
};
