import type { Grade, KeyStat, LyricLine, TypingOptions } from '../types';
import { toHinglish } from './transliterate';

export interface CharDiff {
  expected: string;
  typed: string | null;
  status: 'correct' | 'incorrect' | 'pending' | 'extra';
}

export interface LineEvaluation {
  chars: CharDiff[];
  correctChars: number;
  incorrectChars: number;
  extraChars: number;
  missedChars: number;
  isComplete: boolean;
  isExactMatch: boolean;
}

/**
 * Normalizes a lyric line according to punctuation and capitalization toggles.
 */
export function normalizeLyricText(
  text: string,
  options: Pick<TypingOptions, 'punctuation' | 'capitalization'>,
): string {
  let result = toHinglish(text).trim().replace(/\s+/g, ' ');
  if (!options.punctuation) {
    result = result
      .replace(/[.,!?;:"'()\[\]{}\-—–…]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  if (!options.capitalization) {
    result = result.toLowerCase();
  }
  return result;
}

/**
 * Evaluates typed input against a target lyric line character by character.
 */
export function evaluateLine(target: string, typed: string): LineEvaluation {
  const chars: CharDiff[] = [];
  let correctChars = 0;
  let incorrectChars = 0;
  let extraChars = 0;
  let missedChars = 0;

  const minLen = Math.min(target.length, typed.length);

  for (let i = 0; i < target.length; i++) {
    if (i < typed.length) {
      const expected = target[i];
      const actual = typed[i];
      const isMatch = expected === actual;
      chars.push({
        expected,
        typed: actual,
        status: isMatch ? 'correct' : 'incorrect',
      });
      if (isMatch) {
        correctChars++;
      } else {
        incorrectChars++;
      }
    } else {
      chars.push({
        expected: target[i],
        typed: null,
        status: 'pending',
      });
      missedChars++;
    }
  }

  for (let i = target.length; i < typed.length; i++) {
    chars.push({
      expected: '',
      typed: typed[i],
      status: 'extra',
    });
    extraChars++;
  }

  return {
    chars,
    correctChars,
    incorrectChars,
    extraChars,
    missedChars,
    isComplete: typed.length >= target.length,
    isExactMatch: minLen === target.length && typed.length === target.length && incorrectChars === 0,
  };
}

/**
 * Calculates net WPM using standard 5-characters-per-word formula.
 */
export function calculateWpm(correctChars: number, elapsedSec: number): number {
  if (elapsedSec <= 0.25 || correctChars <= 0) return 0;
  const minutes = elapsedSec / 60;
  return Math.max(0, Math.round(correctChars / 5 / minutes));
}

/**
 * Calculates raw WPM including all typed characters.
 */
export function calculateRawWpm(totalTypedChars: number, elapsedSec: number): number {
  if (elapsedSec <= 0.25 || totalTypedChars <= 0) return 0;
  const minutes = elapsedSec / 60;
  return Math.max(0, Math.round(totalTypedChars / 5 / minutes));
}

/**
 * Calculates typing accuracy percentage (0-100, rounded to 1 decimal).
 */
export function calculateAccuracy(correctChars: number, totalAttempts: number): number {
  if (totalAttempts <= 0) return 100;
  const pct = (correctChars / totalAttempts) * 100;
  return Math.max(0, Math.min(100, Math.round(pct * 10) / 10));
}

/**
 * Computes combo multiplier based on current streak.
 */
export function getComboMultiplier(combo: number): number {
  if (combo >= 80) return 4;
  if (combo >= 45) return 3;
  if (combo >= 20) return 2;
  return 1;
}

/**
 * Computes performance grade from net WPM and accuracy.
 */
export function computeGrade(wpm: number, accuracy: number): Grade {
  if (wpm >= 95 && accuracy >= 97) return 'S+';
  if (wpm >= 75 && accuracy >= 94) return 'S';
  if (wpm >= 55 && accuracy >= 90) return 'A';
  if (wpm >= 38 && accuracy >= 84) return 'B';
  if (wpm >= 22 && accuracy >= 75) return 'C';
  return 'D';
}

/**
 * Parses either standard `.lrc` timestamped lyrics or plain multi-line text into LyricLine[].
 */
export function parseLyricsInput(rawInput: string, bpm = 110): LyricLine[] {
  const rawLines = rawInput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (rawLines.length === 0) return [];

  const lrcPattern = /^\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]\s*(.*)$/;
  const parsedLrc: Array<{ startSec: number; text: string }> = [];

  for (const line of rawLines) {
    // Skip LRC metadata tags like [ar:Artist] or [ti:Title]
    if (/^\[(ti|ar|al|au|length|by|offset):/i.test(line)) continue;
    const match = line.match(lrcPattern);
    if (match) {
      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      const fracRaw = match[3] ?? '0';
      const frac = Number(fracRaw) / Math.pow(10, fracRaw.length);
      const startSec = Math.round((minutes * 60 + seconds + frac) * 100) / 100;
      const text = match[4].trim();
      if (text.length > 0) {
        parsedLrc.push({ startSec, text });
      }
    }
  }

  if (parsedLrc.length > 0) {
    parsedLrc.sort((a, b) => a.startSec - b.startSec);
    return parsedLrc.map((item, idx) => {
      const nextStart = parsedLrc[idx + 1]?.startSec;
      const estimatedDuration = Math.max(2.5, Math.min(8, item.text.length * 0.11));
      const endSec = nextStart && nextStart > item.startSec ? nextStart : item.startSec + estimatedDuration;
      return {
        id: `line-${idx + 1}`,
        text: item.text,
        startSec: item.startSec,
        endSec: Math.round(endSec * 100) / 100,
      };
    });
  }

  // Plain text fallback: auto-pace lines using BPM and character length
  const secondsPerBeat = 60 / Math.max(60, Math.min(200, bpm));
  let cursor = 0;

  return rawLines.map((text, idx) => {
    const beats = Math.max(4, Math.ceil(text.length / 8) * 2);
    const duration = Math.max(3, Math.round(beats * secondsPerBeat * 10) / 10);
    const startSec = Math.round(cursor * 10) / 10;
    cursor += duration;
    const endSec = Math.round(cursor * 10) / 10;
    return {
      id: `line-${idx + 1}`,
      text,
      startSec,
      endSec,
    };
  });
}

/**
 * Returns top weakest keys sorted by miss count and error rate.
 */
export function getWeakestKeys(
  weakKeys: Record<string, KeyStat>,
  limit = 6,
): Array<{ key: string; hits: number; misses: number; errorRate: number }> {
  return Object.entries(weakKeys)
    .filter(([, stat]) => stat.misses > 0)
    .map(([key, stat]) => {
      const total = stat.hits + stat.misses;
      return {
        key: key === ' ' ? 'SPACE' : key.toUpperCase(),
        hits: stat.hits,
        misses: stat.misses,
        errorRate: total > 0 ? Math.round((stat.misses / total) * 100) : 0,
      };
    })
    .sort((a, b) => b.misses - a.misses || b.errorRate - a.errorRate)
    .slice(0, limit);
}

/**
 * Formats seconds into mm:ss string.
 */
export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
