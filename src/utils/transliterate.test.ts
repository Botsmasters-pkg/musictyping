import { describe, expect, it } from 'vitest';
import { containsDevanagari, toHinglish } from './transliterate';

describe('transliterate', () => {
  it('detects Devanagari characters properly', () => {
    expect(containsDevanagari('केसरिया तेरा')).toBe(true);
    expect(containsDevanagari('Kesariya tera')).toBe(false);
  });

  it('converts Hindi Devanagari lyrics into readable ASCII Hinglish', () => {
    const out = toHinglish('केसरिया तेरा इश्क़ है पिया');
    expect(containsDevanagari(out)).toBe(false);
    expect(out.toLowerCase()).toContain('kesariya');
    expect(out.toLowerCase()).toContain('tera');
    expect(out.toLowerCase()).toContain('ishq');
    expect(out.toLowerCase()).toContain('piya');
  });

  it('normalizes danda and curly quotes', () => {
    expect(toHinglish("“तुम ही हो” ।")).toBe('"tum hi ho" .');
  });
});
