import {useCurrentFrame, useVideoConfig} from 'remotion';

export const ProgressBar = ({color}: {color: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return <div style={{position: 'absolute', top: 0, left: 0, height: 14, width: `${((frame + 1) / durationInFrames) * 100}%`, background: color}} />;
};
