import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// 0 -> 1 spring entrance, 1 -> 0 exit, relative to the enclosing <Sequence>.
export const useInOut = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 13, stiffness: 160}});
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return {enter, exit};
};

type TitleVariant = 'editorial' | 'ribbon' | 'glass' | 'serif' | 'brand';

export const Title = ({text, subtitle, theme, variant}: {text: string; subtitle?: string; theme?: 'dreamevent'; variant?: TitleVariant}) => {
  const {enter, exit} = useInOut();
  const style = variant ?? (theme === 'dreamevent' ? 'brand' : 'editorial');
  const movement = style === 'ribbon'
    ? `translateX(${(1 - enter) * -900}px)`
    : style === 'serif'
      ? `translateY(${(1 - enter) * 48}px) scale(${0.96 + enter * 0.04})`
      : `translateY(${(1 - enter) * -64}px) scale(${0.94 + enter * 0.06})`;
  const color = theme === 'dreamevent' ? '#56328c' : '#fff';
  const textShadow = theme === 'dreamevent' ? 'none' : '0 4px 24px rgba(20,10,34,.55)';

  if (style === 'ribbon') return (
    <div style={{position: 'absolute', top: 325, left: 0, maxWidth: 900, padding: '24px 54px 28px 104px', borderRadius: '0 30px 30px 0', background: 'linear-gradient(100deg,rgba(250,247,255,.96),rgba(250,247,255,.82))', boxShadow: '0 18px 42px rgba(28,12,47,.22)', borderLeft: '18px solid #a981e5', opacity: exit, transform: movement}}>
      <div style={{fontFamily: 'Avenir Next, Arial, sans-serif', fontWeight: 850, fontSize: 61, lineHeight: 1.04, letterSpacing: '-1.4px', color: '#4f2c7d'}}>{text}</div>
      {subtitle && <div style={{marginTop: 14, fontFamily: 'Avenir Next, Arial, sans-serif', fontSize: 34, fontWeight: 650, color: '#614983'}}>{subtitle}</div>}
    </div>
  );

  if (style === 'glass') return (
    <div style={{position: 'absolute', top: 320, left: 92, right: 190, padding: '30px 38px 32px', borderRadius: 28, background: theme === 'dreamevent' ? 'rgba(255,255,255,.9)' : 'rgba(36,21,55,.64)', border: '1px solid rgba(255,255,255,.48)', boxShadow: '0 18px 48px rgba(25,12,40,.22)', opacity: exit, transform: movement, backdropFilter: 'blur(12px)'}}>
      <div style={{fontFamily: 'Avenir Next, Arial, sans-serif', fontWeight: 800, fontSize: 58, lineHeight: 1.05, letterSpacing: '-1px', color, textShadow}}>{text}</div>
      {subtitle && <div style={{display: 'inline-block', marginTop: 14, padding: '9px 18px', borderRadius: 999, background: 'rgba(116,78,158,.84)', fontFamily: 'Avenir Next, Arial, sans-serif', fontSize: 32, fontWeight: 650, color: 'white'}}>{subtitle}</div>}
    </div>
  );

  if (style === 'serif') return (
    <div style={{position: 'absolute', top: 345, left: 110, right: 170, opacity: exit, transform: movement}}>
      <div style={{width: 86, height: 7, marginBottom: 20, borderRadius: 8, background: '#d2b4ff', transform: `scaleX(${enter})`, transformOrigin: 'left'}} />
      <div style={{fontFamily: 'Georgia, Times New Roman, serif', fontWeight: 700, fontStyle: 'italic', fontSize: 66, lineHeight: 1.02, color, textShadow}}>{text}</div>
      {subtitle && <div style={{marginTop: 12, fontFamily: 'Georgia, Times New Roman, serif', fontSize: 34, color: theme === 'dreamevent' ? '#694890' : '#fff', textShadow}}>{subtitle}</div>}
    </div>
  );

  if (style === 'brand') return (
    <div style={{position: 'absolute', top: 260, left: 70, right: 70, display: 'flex', justifyContent: 'center', opacity: exit, transform: movement}}>
      <div style={{padding: '22px 36px 24px', borderRadius: 24, background: 'rgba(255,255,255,.92)', border: '2px solid #e6dafa', boxShadow: '0 18px 48px rgba(65,35,112,.22)', textAlign: 'center'}}>
        <div style={{fontFamily: 'Avenir Next, Arial, sans-serif', fontWeight: 850, fontSize: 54, letterSpacing: '-1px', color: '#56328c'}}>{text}</div>
        {subtitle && <div style={{marginTop: 10, fontFamily: 'Georgia, Times New Roman, serif', fontStyle: 'italic', fontSize: 33, color: '#684c8e'}}>{subtitle}</div>}
      </div>
    </div>
  );

  return (
    <div style={{position: 'absolute', top: 330, left: 100, right: 190, opacity: exit, transform: movement}}>
      <div style={{fontFamily: 'Avenir Next, Arial, sans-serif', fontWeight: 850, fontSize: 64, lineHeight: 1.03, letterSpacing: '-1.4px', color, textShadow}}>{text}</div>
      <div style={{height: 8, width: `${enter * 210}px`, marginTop: 18, borderRadius: 10, background: '#d6b9ff'}} />
      {subtitle && <div style={{marginTop: 14, fontFamily: 'Avenir Next, Arial, sans-serif', fontSize: 34, fontWeight: 650, color: theme === 'dreamevent' ? '#684c8e' : '#fff', textShadow}}>{subtitle}</div>}
    </div>
  );
};

export const Card = ({title, body}: {title: string; body: string}) => {
  const {enter, exit} = useInOut();
  return (
    <AbsoluteFill className="px-16" style={{paddingTop: 300, opacity: exit}}>
      <div className="rounded-[40px] border border-white/20 bg-slate-900/90 p-14 text-white shadow-2xl" style={{translate: `${(1 - enter) * 900}px 0`}}>
        <div className="font-black text-yellow-300" style={{fontSize: 56}}>{title}</div>
        <div className="mt-6 font-medium" style={{fontSize: 44, lineHeight: 1.35}}>{body}</div>
      </div>
    </AbsoluteFill>
  );
};

export const Sticker = ({src, x = 540, y = 500, width = 360, plate = false, animate = true}: {src: string; x?: number; y?: number; width?: number; plate?: boolean; animate?: boolean}) => {
  const {enter, exit} = useInOut();
  return (
    <Img src={staticFile(src)} style={{position: 'absolute', left: x - width / 2, top: y, width, borderRadius: plate ? '50%' : 0, background: plate ? 'white' : 'transparent', scale: animate ? String(enter * exit) : undefined, rotate: animate ? `${(1 - enter) * -20}deg` : undefined}} />
  );
};

type BadgeIcon = 'ticket' | 'seat' | 'qr' | 'coupon' | 'store' | 'check' | 'wallet' | 'camera' | 'sparkle' | 'heart';

const BadgeDrawing = ({icon}: {icon: BadgeIcon}) => {
  const common = {fill: 'none', stroke: '#66449a', strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  if (icon === 'ticket') return <><path {...common} d="M24 28h52a7 7 0 0 1 7 7v8a9 9 0 0 0 0 18v8a7 7 0 0 1-7 7H24a7 7 0 0 1-7-7v-8a9 9 0 0 0 0-18v-8a7 7 0 0 1 7-7Z"/><path {...common} strokeDasharray="4 7" d="M50 32v40"/></>;
  if (icon === 'seat') return <><path {...common} d="M28 25v23h44V25M24 48v19h52V48M35 67v10m30-10v10"/><path {...common} d="M37 25v15m26-15v15"/></>;
  if (icon === 'qr') return <><path {...common} d="M20 20h23v23H20zM57 20h23v23H57zM20 57h23v23H20z"/><path {...common} d="M27 27h9v9h-9zm37 0h9v9h-9zM27 64h9v9h-9zm30-7h9v9h-9zm12 8h11m-11 10h11M57 80h7"/></>;
  if (icon === 'coupon') return <><path {...common} d="M22 30h56v10a9 9 0 0 0 0 18v10H22V58a9 9 0 0 0 0-18z"/><path {...common} strokeDasharray="4 7" d="M50 34v31"/><text x="32" y="53" fill="#66449a" fontSize="20" fontWeight="900">%</text></>;
  if (icon === 'store') return <><path {...common} d="M23 43h54l-4 35H27zM31 43l4-20h30l4 20M41 55v23m18-23v23"/><path {...common} d="M19 43c0 7 10 7 10 0 0 7 10 7 10 0 0 7 10 7 10 0 0 7 10 7 10 0 0 7 10 7 10 0"/></>;
  if (icon === 'check') return <><circle {...common} cx="50" cy="50" r="31"/><path {...common} d="m34 51 11 11 22-24"/></>;
  if (icon === 'camera') return <><path {...common} d="M20 34h14l7-9h18l7 9h14a7 7 0 0 1 7 7v35a7 7 0 0 1-7 7H20a7 7 0 0 1-7-7V41a7 7 0 0 1 7-7Z"/><circle {...common} cx="50" cy="57" r="16"/><circle {...common} cx="75" cy="44" r="3"/></>;
  if (icon === 'sparkle') return <><path {...common} d="M50 12 59 39l27 11-27 9-9 27-9-27-27-9 27-11z"/><path {...common} d="m78 14 4 11 11 4-11 4-4 11-4-11-11-4 11-4z"/></>;
  if (icon === 'heart') return <path {...common} d="M50 82 19 54C-1 31 28 8 50 31 72 8 101 31 81 54Z"/>;
  return <><path {...common} d="M19 34h54a8 8 0 0 1 8 8v30a7 7 0 0 1-7 7H26a7 7 0 0 1-7-7zM19 44h62M62 58h11"/><path {...common} d="M27 34v-9h38"/></>;
};

export const StickerBadge = ({icon, x = 850, y = 420, size = 172}: {icon: BadgeIcon; x?: number; y?: number; size?: number}) => {
  const {enter, exit} = useInOut();
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 5) * 5;
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y + bob, width: size, height: size, borderRadius: 38, display: 'grid', placeItems: 'center', background: 'linear-gradient(145deg,#fff 12%,#f2eaff 100%)', border: '4px solid #fff', boxShadow: '0 15px 34px rgba(65,35,112,.24), inset 0 0 0 2px #ddcdf6', transform: `scale(${enter * exit}) rotate(${(1 - enter) * -14}deg)`}}>
      <svg viewBox="0 0 100 100" width="74%" height="74%" aria-hidden="true"><BadgeDrawing icon={icon} /></svg>
      <span style={{position: 'absolute', right: -11, top: -13, width: 34, height: 34, borderRadius: '50%', background: '#ad84ed', color: 'white', fontSize: 25, lineHeight: '34px', textAlign: 'center', boxShadow: '0 5px 12px rgba(65,35,112,.25)'}}>✦</span>
    </div>
  );
};

export const LilacSweep = ({durationFrames}: {durationFrames: number}) => {
  const frame = useCurrentFrame();
  const progress = frame / Math.max(1, durationFrames - 1);
  const left = interpolate(progress, [0, 1], [-1500, 1500]);
  const opacity = interpolate(progress, [0, 0.18, 0.78, 1], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{overflow: 'hidden', opacity, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: -260, left, width: 760, height: 2450, transform: 'skewX(-17deg)', background: 'linear-gradient(90deg,rgba(223,205,255,0),rgba(223,205,255,.62) 28%,rgba(255,255,255,.96) 49%,rgba(170,125,237,.72) 70%,rgba(223,205,255,0))', filter: 'drop-shadow(0 0 42px rgba(171,126,238,.75))'}} />
      <div style={{position: 'absolute', top: 0, left: left + 390, width: 100, height: '100%', transform: 'skewX(-17deg)', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.5),transparent)'}} />
    </AbsoluteFill>
  );
};
