export type Word = {text: string; start: number; end: number}; // seconds, output timeline
export type Segment = {
  src: string; // relative to the video folder (staticFile path)
  kind: 'video' | 'audio';
  from: number; // source seconds
  to: number;
};
export type Overlay = {start: number; end: number; from?: 'storyboard'} & ( // seconds
  | {type: 'title'; text: string; subtitle?: string; theme?: 'dreamevent'; variant?: 'editorial' | 'ribbon' | 'glass' | 'serif' | 'brand'}
  | {type: 'card'; title: string; body: string}
  | {type: 'image'; src: string; x?: number; y?: number; width?: number; plate?: boolean; animate?: boolean}
  | {type: 'badge'; icon: 'ticket' | 'seat' | 'qr' | 'coupon' | 'store' | 'check' | 'wallet' | 'camera' | 'sparkle' | 'heart'; x?: number; y?: number; size?: number}
);
export type ShortProps = {
  fps: number;
  segments: Segment[];
  words: Word[];
  overlays: Overlay[];
  punchIns: {start: number; end: number; scale?: number}[];
  backgrounds: string[]; // images/videos used when there is no footage
  music: {src: string; volume: number; duckedVolume: number} | null;
  captions: {accent: string; wordsPerPage: number; bottom: number; outline?: string};
  progressBar: boolean;
  scenes?: {src: string; start: number; end: number}[]; // generated image sequence (seconds)
  brandOutro?: {logo?: string; start: number; end: number}; // exact DreamEvent end card is composited from the supplied logo and text overlays
  sceneTransition?: {style: 'lilac-sweep'; durationFrames: number};
  sfx?: {src: string; at: number; volume?: number; from?: 'storyboard'}[]; // sound effects (seconds)
};
