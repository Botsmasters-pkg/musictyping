import { describe, expect, it } from 'vitest';
import { extractYouTubeId, getYouTubeThumbnail } from './youtube';

describe('youtube helpers', () => {
  it('extracts YouTube IDs from standard, short, embed, and raw formats', () => {
    expect(extractYouTubeId('JGwWNGJdvx8')).toBe('JGwWNGJdvx8');
    expect(extractYouTubeId('https://www.youtube.com/watch?v=JGwWNGJdvx8')).toBe('JGwWNGJdvx8');
    expect(extractYouTubeId('https://youtu.be/4NRXx6U8ABQ?si=123')).toBe('4NRXx6U8ABQ');
    expect(extractYouTubeId('https://www.youtube.com/embed/60ItHLz5WEA')).toBe('60ItHLz5WEA');
    expect(extractYouTubeId('https://example.com/not-youtube')).toBeNull();
  });

  it('builds valid thumbnail URLs', () => {
    expect(getYouTubeThumbnail('JGwWNGJdvx8')).toBe(
      'https://i.ytimg.com/vi/JGwWNGJdvx8/hqdefault.jpg',
    );
  });
});
