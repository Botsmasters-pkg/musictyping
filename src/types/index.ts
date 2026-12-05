export type ThemeId = 'midnight' | 'neon' | 'lofi' | 'emerald' | 'sunset';

export type GameMode = 'flow' | 'speed' | 'race';

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert';

export type Genre =
  | 'Pop'
  | 'Hip-Hop'
  | 'Synthwave'
  | 'Lo-Fi'
  | 'Rock'
  | 'Bollywood'
  | 'Acoustic'
  | 'Custom';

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
  keySignature: string;
  accent: string;
  accentSecondary: string;
  durationSec: number;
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

export interface RaceBot {
  id: string;
  name: string;
  label: string;
  wpm: number;
  color: string;
  avatar: string;
}

export interface RunResult {
  id: string;
  songId: string;
  songTitle: string;
  artist: string;
  mode: GameMode;
  wpm: number;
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
  raceWon?: boolean;
  opponentName?: string;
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
