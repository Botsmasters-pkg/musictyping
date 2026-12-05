import { describe, expect, it } from 'vitest';
import {
  calculateAccuracy,
  calculateRawWpm,
  calculateWpm,
  computeGrade,
  evaluateLine,
  formatTime,
  getComboMultiplier,
  getWeakestKeys,
  normalizeLyricText,
  parseLyricsInput,
} from './typingEngine';

describe('typingEngine', () => {
  it('normalizes lyric text based on punctuation and capitalization toggles', () => {
    const line = "Don't stop, keep singing — tonight!";
    expect(normalizeLyricText(line, { punctuation: true, capitalization: true })).toBe(
      "Don't stop, keep singing — tonight!",
    );
    expect(normalizeLyricText(line, { punctuation: false, capitalization: false })).toBe(
      'dont stop keep singing tonight',
    );
    expect(normalizeLyricText(line, { punctuation: false, capitalization: true })).toBe(
      'Dont stop keep singing tonight',
    );
  });

  it('evaluates character diffs accurately including extra and pending characters', () => {
    const result = evaluateLine('hello', 'hxllo!');
    expect(result.correctChars).toBe(4);
    expect(result.incorrectChars).toBe(1);
    expect(result.extraChars).toBe(1);
    expect(result.missedChars).toBe(0);
    expect(result.isComplete).toBe(true);
    expect(result.isExactMatch).toBe(false);

    const exact = evaluateLine('beat', 'beat');
    expect(exact.isExactMatch).toBe(true);
    expect(exact.correctChars).toBe(4);
  });

  it('calculates WPM, raw WPM, accuracy, combo multiplier, and grade', () => {
    expect(calculateWpm(250, 60)).toBe(50);
    expect(calculateRawWpm(300, 60)).toBe(60);
    expect(calculateWpm(10, 0.1)).toBe(0);

    expect(calculateAccuracy(95, 100)).toBe(95);
    expect(calculateAccuracy(0, 0)).toBe(100);

    expect(getComboMultiplier(5)).toBe(1);
    expect(getComboMultiplier(25)).toBe(2);
    expect(getComboMultiplier(50)).toBe(3);
    expect(getComboMultiplier(90)).toBe(4);

    expect(computeGrade(102, 98.5)).toBe('S+');
    expect(computeGrade(80, 95)).toBe('S');
    expect(computeGrade(60, 91)).toBe('A');
    expect(computeGrade(42, 86)).toBe('B');
    expect(computeGrade(25, 78)).toBe('C');
    expect(computeGrade(15, 65)).toBe('D');
  });

  it('parses LRC timestamped lyrics and plain lyrics properly', () => {
    const lrc = `
[ti:Midnight Pulse]
[00:02.50]Neon lights across the avenue
[00:06.00]Typing every rhythm back to you
`;
    const parsed = parseLyricsInput(lrc, 120);
    expect(parsed).toHaveLength(2);
    expect(parsed[0]).toMatchObject({
      text: 'Neon lights across the avenue',
      startSec: 2.5,
      endSec: 6,
    });
    expect(parsed[1].startSec).toBe(6);

    const plain = `First verse line\nSecond verse line`;
    const plainParsed = parseLyricsInput(plain, 120);
    expect(plainParsed).toHaveLength(2);
    expect(plainParsed[0].startSec).toBe(0);
    expect(plainParsed[1].startSec).toBe(plainParsed[0].endSec);
  });

  it('ranks weakest keys and formats mm:ss timestamps', () => {
    const weak = getWeakestKeys({
      a: { hits: 20, misses: 1 },
      ' ': { hits: 30, misses: 5 },
      q: { hits: 2, misses: 3 },
    });
    expect(weak[0].key).toBe('SPACE');
    expect(weak[1].key).toBe('Q');
    expect(formatTime(125)).toBe('2:05');
  });
});
