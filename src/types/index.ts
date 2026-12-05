export type ThemeId = 'midnight' | 'neon' | 'lofi' | 'emerald' | 'sunset';

export type GameMode = 'flow' | 'sprint' | 'practice';

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Extreme';

export type Genre =
  | 'Pop'
  | 'Hip-Hop'
  | 'Electronic'
  | 'Rock'
  | 'Bollywood'
  | 'Classic'
  | 'Custom';

export type SongSection = 'trending' | 'popular' | 'new';

export type KeySound = 'mechanical' | 'thock' | 'typewriter' | 'synth' | 'off';

export type Grade = 'S+' | 'S' | 'A' | 'B' | 'C' | 'D';

export interface LyricLine {
  id: string;
  text: string;
  startSec: number;
  endSec: number;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  genre: Genre;
  difficulty: Difficulty;
  bpm: number;
  youtubeId?: string;
  coverUrl?: string;
  viewsLabel: string;
  durationSec: number;
  durationLabel: string;
  released: string;
  decade: '2020s' | '2010s' | '2000s' | '1990s' | '1980s' | '1970s';
  section: SongSection;
  accent: string;
  accentSecondary: string;
  tags: string[];
  isCustom?: boolean;
  audioUrl?: string;
  lines: LyricLine[];
}

export interface TypingOptions {
  punctuation: boolean;
  capitalization: boolean;
  strictMode: boolean;
  showKeyboard: boolean;
}

export interface WpmSample {
  sec: number;
  wpm: number;
  rawWpm: number;
  errors: number;
}

export interface KeyStat {
  hits: number;
  misses: number;
}

export interface RunResult {
  id: string;
  songId: string;
  songTitle: string;
  artist: string;
  mode: GameMode;
  wpm: number;
  cpm: number;
  rawWpm: number;
  accuracy: number;
  maxCombo: number;
  score: number;
  grade: Grade;
  correctChars: number;
  incorrectChars: number;
  extraChars: number;
  missedChars: number;
  elapsedSec: number;
  completedAt: string;
  samples: WpmSample[];
  weakKeys: Record<string, KeyStat>;
}

export interface UserPreferences {
  theme: ThemeId;
  keySound: KeySound;
  musicEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  options: TypingOptions;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}
