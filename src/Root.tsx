import {Composition} from 'remotion';
import {Short} from './Short';
import type {ShortProps} from './types';

const defaults: ShortProps = {
  fps: 30,
  segments: [],
  words: [],
  overlays: [{type: 'title', start: 0, end: 3, text: 'VIDEO STUDIO PRO', subtitle: 'Listo para tu primer video'}],
  punchIns: [],
  backgrounds: [],
  music: null,
  captions: {accent: '#FFE600', wordsPerPage: 3, bottom: 480},
  progressBar: true,
};

const totalSeconds = (p: ShortProps) =>
  p.segments.reduce((a, s) => a + (s.to - s.from), 0) ||
  Math.max(3, ...p.overlays.map((o) => o.end), ...p.words.map((w) => w.end));

export const Root = () => (
  <Composition
    id="Short"
    component={Short}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={90}
    defaultProps={defaults}
    calculateMetadata={({props}) => ({
      fps: props.fps,
      durationInFrames: Math.max(1, Math.round(totalSeconds(props) * props.fps)),
    })}
  />
);
