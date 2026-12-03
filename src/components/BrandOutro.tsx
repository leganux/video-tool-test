import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

/** A clean, animated DreamEvent backdrop. The real logo and exact URL remain separate overlays. */
export const BrandOutro = ({logo}: {logo?: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 16, stiffness: 140}});
  const drift = interpolate(frame, [0, durationInFrames], [-8, 8]);
  const glow = 0.24 + Math.sin(frame / 13) * 0.05;

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(155deg,#fbf9ff 0%,#f1e9ff 48%,#ded0f6 100%)'}}>
      <div style={{position: 'absolute', inset: -180, transform: `translateY(${drift}px)`, background: `radial-gradient(ellipse at 50% 38%,rgba(255,255,255,${0.8 + glow}) 0%,rgba(255,255,255,0) 46%),radial-gradient(ellipse at 16% 82%,rgba(157,112,220,${glow}) 0%,rgba(157,112,220,0) 42%),radial-gradient(ellipse at 92% 18%,rgba(196,174,234,.42) 0%,rgba(196,174,234,0) 38%)`}} />
      <div style={{position: 'absolute', inset: 0, opacity: 0.14, backgroundImage: 'radial-gradient(#7856a5 1px, transparent 1px)', backgroundSize: '46px 46px'}} />
      {logo && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', gap: 70, opacity: enter, scale: String(0.92 + 0.08 * enter)}}>
          <Img src={staticFile(logo)} style={{width: 820, maxHeight: 700, objectFit: 'contain'}} />
          <div style={{fontFamily: 'Avenir Next, Arial, sans-serif', fontWeight: 800, fontSize: 68, color: '#4f2c7d'}}>dreameventfun.com</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
