import type {ReactNode} from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {ShortProps} from '../types';

export const PunchIn = ({zooms, children}: {zooms: ShortProps['punchIns']; children: ReactNode}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scale = zooms.reduce((acc, z) => {
    const config = {damping: 200};
    const on = spring({frame: frame - z.start * fps, fps, config, durationInFrames: 8});
    const off = spring({frame: frame - z.end * fps, fps, config, durationInFrames: 8});
    return acc + ((z.scale ?? 1.15) - 1) * (on - off);
  }, 1);
  return <AbsoluteFill style={{scale: String(scale), transformOrigin: '50% 38%'}}>{children}</AbsoluteFill>;
};
