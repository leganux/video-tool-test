import {loadFont} from '@remotion/google-fonts/Montserrat';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Word} from '../types';

const {fontFamily} = loadFont('normal', {weights: ['900'], subsets: ['latin', 'latin-ext']});

const paginate = (words: Word[], max: number) => {
  const pages: Word[][] = [];
  for (const w of words) {
    const page = pages[pages.length - 1];
    const prev = page?.[page.length - 1];
    if (!page || page.length >= max || w.start - prev!.end > 0.6 || /[.!?]$/.test(prev!.text)) pages.push([w]);
    else page.push(w);
  }
  return pages;
};

export const Captions = ({words, accent, wordsPerPage, bottom, outline = 'black', stopAt}: {words: Word[]; accent: string; wordsPerPage: number; bottom: number; outline?: string; stopAt?: number}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (stopAt !== undefined && t >= stopAt) return null;
  const pages = paginate(words, wordsPerPage);
  const i = pages.findIndex((p, n) => t >= p[0].start && t < Math.min(pages[n + 1]?.[0].start ?? Infinity, p[p.length - 1].end + 0.4, stopAt ?? Infinity));
  if (i < 0) return null;
  const page = pages[i];
  const enter = spring({frame: frame - Math.round(page[0].start * fps), fps, config: {damping: 14, stiffness: 220}});

  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: bottom}}>
      <div className="flex flex-wrap justify-center gap-x-6 px-20 text-center uppercase" style={{fontFamily, fontWeight: 900, fontSize: 84, lineHeight: 1.15, scale: String(0.85 + 0.15 * enter)}}>
        {page.map((w, n) => {
          const active = t >= w.start && t < (page[n + 1]?.start ?? Infinity);
          return (
            <span key={n} style={{display: 'inline-block', color: active ? accent : 'white', scale: active ? '1.08' : '1', WebkitTextStroke: `14px ${outline}`, paintOrder: 'stroke fill'}}>
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
