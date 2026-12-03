# Gráficos a medida con Remotion
Si los tipos incluidos no bastan: crea `src/components/<Nombre>.tsx`, añade su variante a `Overlay` en `src/types.ts`, renderízalo en `src/Short.tsx` y ejecuta `npm run typecheck`. Anima **solo** con `useCurrentFrame`, `spring`, `interpolate` (las transiciones/animaciones CSS y de Tailwind no se renderizan bien; `Math.random` tampoco: usa `random(seed)` de Remotion). Reutiliza `useInOut` de `components/Graphics.tsx`.

Contador animado + anillo SVG:
```tsx
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {useInOut} from './Graphics';

export const Stat = ({value, label}: {value: number; label: string}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {enter, exit} = useInOut();
  const p = interpolate(frame, [0, fps], [0, 1], {extrapolateRight: 'clamp'});
  const c = 2 * Math.PI * 180;
  return (
    <AbsoluteFill className="items-center" style={{paddingTop: 280, opacity: exit, scale: String(enter)}}>
      <svg width={420} height={420}>
        <circle cx={210} cy={210} r={180} fill="#0f172acc" stroke="#ffffff33" strokeWidth={28} />
        <circle cx={210} cy={210} r={180} fill="none" stroke="#FFE600" strokeWidth={28} strokeDasharray={c} strokeDashoffset={c * (1 - p * value / 100)} transform="rotate(-90 210 210)" />
        <text x={210} y={240} textAnchor="middle" fill="white" fontSize={96} fontWeight={900}>{Math.round(p * value)}%</text>
      </svg>
      <div className="mt-6 rounded-2xl bg-black/70 px-8 py-4 font-bold text-white" style={{fontSize: 44}}>{label}</div>
    </AbsoluteFill>
  );
};
```

Partículas en Canvas (deterministas, un dibujo por frame):
```tsx
import {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';

export const Particles = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.clearRect(0, 0, 1080, 1920);
    ctx.fillStyle = '#ffffff66';
    for (let i = 0; i < 80; i++) {
      const y = (random(`y${i}`) * 1920 - frame * (1 + random(`v${i}`) * 3) + 19200) % 1920;
      ctx.beginPath();
      ctx.arc(random(`x${i}`) * 1080, y, 2 + random(`r${i}`) * 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [frame]);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
```

